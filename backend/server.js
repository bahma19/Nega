/**
 * server.js
 * Entry point: sets up Express, middleware, routes, and global error handler.
 *
 * Security, rate limiting, CORS (restricted), cookie handling, and logging are configured.
 */

const express = require('express');
const dotenv = require('dotenv');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const RedisStoreFactory = (() => {
  try {
    // require optional rate-limit-redis only when REDIS_URL present
    return require('rate-limit-redis');
  } catch (e) {
    return null;
  }
})();
const redisClient = require('./src/utils/redis');
const morgan = require('morgan');
const path = require('path');

dotenv.config();

// Validate required environment variables early
const validateEnv = require('./src/config/validateEnv');
validateEnv();

let Sentry;
if (process.env.SENTRY_DSN) {
  try {
    Sentry = require('@sentry/node');
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV || 'development',
      tracesSampleRate: 0.05, // low sample rate by default
    });
    // Attach Sentry request handler once app is created
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('Sentry not available or failed to initialize:', err.message);
    Sentry = null;
  }
}

const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/auth.routes');
const productRoutes = require('./src/routes/product.routes');
const cartRoutes = require('./src/routes/cart.routes');
const orderRoutes = require('./src/routes/order.routes');
const userRoutes = require('./src/routes/user.routes'); // added
const { errorHandler } = require('./src/middleware/error.middleware');

const app = express();

if (Sentry) {
  app.use(Sentry.Handlers.requestHandler());
}

// Connect to MongoDB
connectDB();

// Basic request logging (dev). Keep lightweight in production.
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// Use safer request logger that redacts cookies/authorization
const requestLogger = require('./src/middleware/requestLogger');
app.use(requestLogger);

// Security headers
app.use(helmet());

// Parse JSON and URL-encoded payloads with small limits
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Cookie parser to read httpOnly cookies
app.use(cookieParser());

// CORS restricted to frontend origin with credentials
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
app.use(cors({
  origin: FRONTEND_ORIGIN,
  credentials: true,
}));

// Rate limit for API routes (use Redis-backed store when available)
let apiLimiter;
if (redisClient && RedisStoreFactory) {
  const RedisStore = RedisStoreFactory;
  apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' },
    store: new RedisStore({
      // rate-limit-redis supports `client` param for ioredis
      client: redisClient,
      // optional prefix to avoid clashing with other keys
      prefix: 'rl:',
    }),
  });
} else {
  // fallback to memory store
  apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' },
  });
}
app.use('/api', apiLimiter);

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes); // admin user management

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// If Sentry initialized, attach its error handler before custom error handler
if (Sentry) {
  app.use(Sentry.Handlers.errorHandler());
}

// Global error handler (returns JSON)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 4000;
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app; // exported for testing