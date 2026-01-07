/**
 * Request logger wrapper around morgan.
 * - Redacts cookies and authorization headers from logs.
 * - Keeps logs lightweight for production.
 */

const morgan = require('morgan');

// Define a token that returns a redacted cookie string
morgan.token('cookies', (req) => {
  if (!req.headers || !req.headers.cookie) return '-';
  return '[REDACTED]';
});

// Minimal log format: remote-addr | method path | status | response-time ms | cookies(redacted)
const format = ':remote-addr - :method :url :status :response-time ms - cookies=:cookies';

// Create middleware with immediate = false for streaming
const logger = morgan(format, {
  skip: (req, res) => process.env.NODE_ENV === 'test', // silence logs in tests
});

module.exports = logger;