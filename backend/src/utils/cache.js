/**
 * Hybrid cache:
 * - If Redis is available, uses Redis for get/set/del with TTL (ms).
 * - Otherwise falls back to an in-memory Map with TTL.
 *
 * Uses a 'cache:' key prefix in Redis to avoid clashing with other keys.
 * Exposes async methods: get(key), set(key, value, ttlMs), del(key), clear()
 */

const redis = require('./redis');

const CACHE_PREFIX = 'cache:';

class InMemoryCache {
  constructor() {
    this.store = new Map();
  }

  async set(key, value, ttlMs = 60000) {
    const expiresAt = Date.now() + ttlMs;
    this.store.set(key, { value, expiresAt });
    return true;
  }

  async get(key) {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async del(key) {
    return this.store.delete(key);
  }

  async clear() {
    this.store.clear();
    return true;
  }
}

class RedisCache {
  constructor(client) {
    this.client = client;
  }

  async prefixedKey(key) {
    return `${CACHE_PREFIX}${key}`;
  }

  async set(key, value, ttlMs = 60000) {
    const k = await this.prefixedKey(key);
    const str = JSON.stringify(value);
    if (typeof this.client.set === 'function') {
      if (ttlMs > 0) {
        // PX sets TTL in ms
        await this.client.set(k, str, 'PX', ttlMs);
      } else {
        await this.client.set(k, str);
      }
      return true;
    }
    return false;
  }

  async get(key) {
    const k = await this.prefixedKey(key);
    const val = await this.client.get(k);
    if (!val) return null;
    try {
      return JSON.parse(val);
    } catch (e) {
      return null;
    }
  }

  async del(key) {
    const k = await this.prefixedKey(key);
    await this.client.del(k);
    return true;
  }

  async clear() {
    // Delete all keys with our prefix using SCAN to be safe in production
    const streamScan = async () => {
      const pattern = `${CACHE_PREFIX}*`;
      let cursor = '0';
      do {
        // scan returns [cursor, keys]
        // ioredis returns array where first element is string cursor
        // eslint-disable-next-line no-await-in-loop
        const reply = await this.client.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
        cursor = reply[0];
        const keys = reply[1];
        if (keys && keys.length) {
          // eslint-disable-next-line no-await-in-loop
          await this.client.del(...keys);
        }
      } while (cursor !== '0');
    };

    try {
      await streamScan();
      return true;
    } catch (e) {
      // fallback: avoid destructive flushdb
      // eslint-disable-next-line no-console
      console.warn('Redis cache clear failed', e);
      return false;
    }
  }
}

let cacheInstance;
if (redis) {
  cacheInstance = new RedisCache(redis);
} else {
  cacheInstance = new InMemoryCache();
}

module.exports = cacheInstance;