/**
 * validateEnv.js
 * Ensure required environment variables are present and warn about unsafe defaults.
 * Throws (exits) when critical vars are missing in non-development environments.
 */

module.exports = function validateEnv() {
  const required = [
    'MONGODB_URI',
    'FRONTEND_ORIGIN',
    // JWT secrets are critical
    'JWT_ACCESS_SECRET',
    'JWT_REFRESH_SECRET',
  ];

  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    const msg = `Missing required environment variables: ${missing.join(', ')}`;
    // In production, fail fast
    if (process.env.NODE_ENV === 'production') {
      // eslint-disable-next-line no-console
      console.error(msg);
      process.exit(1);
    }
    // In development warn
    // eslint-disable-next-line no-console
    console.warn(msg);
  }

  // Basic safety checks / recommendations
  if (process.env.JWT_ACCESS_SECRET && process.env.JWT_ACCESS_SECRET.length < 16) {
    // eslint-disable-next-line no-console
    console.warn('JWT_ACCESS_SECRET is weak (length < 16). Use a stronger random secret.');
  }
  if (process.env.JWT_REFRESH_SECRET && process.env.JWT_REFRESH_SECRET.length < 32) {
    // eslint-disable-next-line no-console
    console.warn('JWT_REFRESH_SECRET is weak (length < 32). Use a stronger random secret.');
  }

  // Recommend rotating any embedded credentials
  if (process.env.MONGODB_URI && process.env.MONGODB_URI.includes('@')) {
    // eslint-disable-next-line no-console
    console.log('Using MONGODB_URI with credentials in connection string — ensure this is not committed to VCS and rotate credentials if exposed.');
  }
};