const jwt = require('jsonwebtoken');

// Verifies the Bearer token and attaches the decoded payload to req.user
const protect = (req, res, next) => {
	const header = req.headers.authorization;

	if (!header || !header.startsWith('Bearer ')) {
		return res.status(401).json({
			success: false,
			message: 'No token provided. Send "Authorization: Bearer <token>"',
		});
	}

	const token = header.split(' ')[1];

	try {
		req.user = jwt.verify(token, process.env.JWT_SECRET);
		next();
	} catch (err) {
		if (err.name === 'TokenExpiredError') {
			return res.status(401).json({ success: false, message: 'Token expired' });
		}
		return res.status(401).json({ success: false, message: 'Invalid token' });
	}
};

module.exports = protect;
