/**
 * User controller for admin management.
 * - listUsers: return array of users without sensitive fields
 * - deleteUser: admin deletes user by id (returns 204)
 */

const mongoose = require('mongoose');
const User = require('../models/User');

exports.listUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select('_id email username role createdAt updatedAt')
      .lean();
    return res.json(users);
  } catch (err) {
    return next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid user id' });

    // Prevent admin from deleting themselves accidentally
    if (req.user && req.user.sub === id) {
      return res.status(400).json({ error: 'Cannot delete own admin account' });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    await user.remove();

    // Return 204 No Content on success
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
};