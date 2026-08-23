const mongoose = require('mongoose');
const User = require('../models/userModel');

const isDuplicateKeyError = (err) => err && err.code === 11000;

const getPagination = (query) => {
	const page = Math.max(parseInt(query.page, 10) || 1, 1);
	const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
	return { page, limit };
};

// @desc    Get all users (paginated)
// @route   GET /api/v1/users
// @access  Private
const getUsers = async (req, res, next) => {
	try {
		const { page, limit } = getPagination(req.query);
		const skip = (page - 1) * limit;

		const [users, total] = await Promise.all([
			User.find().skip(skip).limit(limit).sort({ createdAt: -1 }),
			User.countDocuments(),
		]);

		res.status(200).json({
			success: true,
			message: 'Users fetched successfully',
			count: users.length,
			total,
			page,
			pages: Math.ceil(total / limit),
			data: users,
		});
	} catch (err) {
		next(err);
	}
};

// @desc    Get single user by id
// @route   GET /api/v1/users/:id
const getUserById = async (req, res, next) => {
	try {
		if (!mongoose.isValidObjectId(req.params.id)) {
			return res.status(400).json({ success: false, message: 'Invalid user id format' });
		}

		const user = await User.findById(req.params.id);

		if (!user) {
			return res.status(404).json({ success: false, message: 'User not found' });
		}

		res.status(200).json({ success: true, message: 'User fetched successfully', data: user });
	} catch (err) {
		next(err);
	}
};

// @desc    Create a new user
// @route   POST /api/v1/users
const createUser = async (req, res, next) => {
	try {
		const { name, email, age } = req.body;

		if (!name || !email) {
			return res.status(400).json({ success: false, message: 'Name and email are required' });
		}

		const user = await User.create({ name, email, age });

		res.status(201).json({ success: true, message: 'User created successfully', data: user });
	} catch (err) {
		if (isDuplicateKeyError(err)) {
			return res.status(409).json({
				success: false,
				message: 'A user with this email already exists',
			});
		}

		if (err.name === 'ValidationError') {
			return res.status(400).json({ success: false, message: err.message });
		}

		next(err);
	}
};

// @desc    Update an existing user
// @route   PUT /api/v1/users/:id
const updateUser = async (req, res, next) => {
	try {
		if (!mongoose.isValidObjectId(req.params.id)) {
			return res.status(400).json({ success: false, message: 'Invalid user id format' });
		}

		const { name, email, age } = req.body;

		if (!name || !email) {
			return res.status(400).json({ success: false, message: 'Name and email are required' });
		}

		const user = await User.findByIdAndUpdate(
			req.params.id,
			{ name, email, age },
			{ new: true, runValidators: true }
		);

		if (!user) {
			return res.status(404).json({ success: false, message: 'User not found' });
		}

		res.status(200).json({ success: true, message: 'User updated successfully', data: user });
	} catch (err) {
		if (isDuplicateKeyError(err)) {
			return res.status(409).json({
				success: false,
				message: 'A user with this email already exists',
			});
		}

		if (err.name === 'ValidationError') {
			return res.status(400).json({ success: false, message: err.message });
		}

		next(err);
	}
};

// @desc    Delete a user
// @route   DELETE /api/v1/users/:id
const deleteUser = async (req, res, next) => {
	try {
		if (!mongoose.isValidObjectId(req.params.id)) {
			return res.status(400).json({ success: false, message: 'Invalid user id format' });
		}

		const user = await User.findByIdAndDelete(req.params.id);

		if (!user) {
			return res.status(404).json({ success: false, message: 'User not found' });
		}

		res.status(200).json({ success: true, message: 'User deleted successfully', data: user });
	} catch (err) {
		next(err);
	}
};

module.exports = {
	getUsers,
	getUserById,
	createUser,
	updateUser,
	deleteUser,
};
