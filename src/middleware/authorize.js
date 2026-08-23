// Restricts a route to specific roles, e.g. authorize('admin')
const authorize =
	(...roles) =>
	(req, res, next) => {
		if (!req.user || !roles.includes(req.user.role)) {
			return res.status(403).json({
				success: false,
				message: `Access denied. Required role: ${roles.join(' or ')}`,
			});
		}
		next();
	};

module.exports = authorize;
