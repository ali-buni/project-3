const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

const isDuplicateKeyError = (err) => err && err.code === 11000;

const signToken = (user) =>
	jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
		expiresIn: process.env.JWT_EXPIRES_IN || '1h',
	});

// @desc    Register a new user
// @route   POST /api/v1/auth/register
const register = async (req, res, next) => {
	try {
		const { name, email, password, role, age } = req.body;

		if (!name || !email || !password) {
			return res.status(400).json({
				success: false,
				message: 'Name, email and password are required',
			});
		}

		if (password.length < 8) {
			return res.status(400).json({
				success: false,
				message: 'Password must be at least 8 characters',
			});
		}

		const user = await User.create({
			name,
			email,
			password,
			age,
			role: role === 'admin' ? 'admin' : 'user',
		});

		res.status(201).json({
			success: true,
			message: 'User registered successfully',
			data: { user, token: signToken(user) },
		});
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

// @desc    Authenticate a user and issue a JWT
// @route   POST /api/v1/auth/login
const login = async (req, res, next) => {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({
				success: false,
				message: 'Email and password are required',
			});
		}

		const user = await User.findOne({ email }).select('+password');
		const valid = user && (await user.comparePassword(password));

		if (!valid) {
			return res.status(401).json({ success: false, message: 'Invalid credentials' });
		}

		res.status(200).json({
			success: true,
			message: 'Logged in successfully',
			data: { user, token: signToken(user) },
		});
	} catch (err) {
		next(err);
	}
};

// @desc    Get the authenticated user's own profile
// @route   GET /api/v1/auth/me
const getMe = async (req, res, next) => {
	try {
		const user = await User.findById(req.user.id);

		if (!user) {
			return res.status(404).json({ success: false, message: 'User not found' });
		}

		res.status(200).json({ success: true, message: 'Profile fetched', data: user });
	} catch (err) {
		next(err);
	}
};

module.exports = { register, login, getMe };
