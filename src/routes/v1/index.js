const express = require('express');
const {
	getUsers,
	getUserById,
	createUser,
	updateUser,
	deleteUser,
} = require('../../controllers/userController');
const { register, login, getMe } = require('../../controllers/authController');
const protect = require('../../middleware/auth');
const authorize = require('../../middleware/authorize');

const router = express.Router();

// Public auth routes
router.post('/auth/register', register);
router.post('/auth/login', login);

// Authenticated user's own profile
router.get('/auth/me', protect, getMe);

// Protected user CRUD
router.get('/users', protect, getUsers);
router.get('/users/:id', protect, getUserById);
router.post('/users', protect, createUser);
router.put('/users/:id', protect, updateUser);
router.delete('/users/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
