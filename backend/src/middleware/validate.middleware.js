/**
 * Simple wrapper to validate request bodies using Joi schemas.
 * Usage: validateBody(schema)
 */
const Joi = require('joi');

exports.validateBody = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.message });
  }
  req.body = value;
  return next();
};