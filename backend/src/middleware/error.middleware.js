/**
 * Centralized error handling middleware.
 * Always returns JSON { error, details? } and appropriate HTTP status.
 * If Sentry is available it will capture exceptions for observability.
 */

let Sentry = null;
try {
  // require lazily to avoid hard dependency when not configured
  // eslint-disable-next-line global-require
  Sentry = require('@sentry/node');
} catch (e) {
  Sentry = null;
}

exports.errorHandler = (err, req, res, next) => {
  // Log server-side for debugging
  // eslint-disable-next-line no-console
  console.error(err);

  // Capture to Sentry if available
  try {
    if (Sentry && err) {
      Sentry.captureException(err);
    }
  } catch (e) {
    // ignore Sentry failures
  }

  const status = err.statusCode || err.status || 500;
  // Avoid leaking stack or internal errors in production
  const response = {
    error: err.message || 'Internal Server Error',
  };
  if (process.env.NODE_ENV !== 'production' && err.stack) {
    response.stack = err.stack;
  }
  res.status(status).json(response);
};