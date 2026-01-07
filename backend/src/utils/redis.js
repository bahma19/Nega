/**
 * Optional Redis client factory.
 * - Uses IORedis when REDIS_URL is set.
 * - Exports null when no Redis configured or ioredis not installed.
 *
 * Keeps code optional so tests/dev without Redis still work.
 */

let client = null;

const REDIS_URL = process.env.REDIS_URL;
if (REDIS_URL) {
  try {
    const IORedis = require('ioredis');
    client = new IORedis(REDIS_URL, {
      // basic defaults; tune for production
      maxRetriesPerRequest: 3,
      connectTimeout: 5000,
    });
    client.on('error', (err) => {
      // eslint-disable-next-line no-console
      console.error('Redis error:', err);
    });
    // eslint-disable-next-line no-console
    console.log('Redis client initialized');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('ioredis not installed or failed to initialize; skipping Redis client');
    client = null;
  }
}

module.exports = client;