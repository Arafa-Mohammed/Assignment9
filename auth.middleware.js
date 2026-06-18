const jwt = require('jsonwebtoken');
const User = require('../DB/models/user.model');
// const User = require('../../DB/models/User.model');
// const User = require('../../DB/models/User.model');
const asyncHandler = require('../utils/asyncHandler');

// Reads the JWT from the request headers, verifies it,
// and attaches the logged-in userId (and user document) to req.
const auth = asyncHandler(async (req, res, next) => {
    let token = req.headers.token || req.headers.authorization;

    if (!token) {
    return res.status(401).json({ message: 'Token is required' });
    }

  // Support both "Bearer <token>" and a raw token in the headers
    if (token.startsWith('Bearer ')) {
    token = token.split(' ')[1];
    }

    let decoded;
    try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
    return res.status(404).json({ message: 'User not found' });
    }

    req.userId = user._id;
    req.user = user;
    next();
});

module.exports = auth;