const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../DB/models/user.model'); 
const asyncHandler = require('../../utils/asyncHandler'); 
const { encryptPhone } = require('../../utils/encryption');
// const User = require('../../../DB/models/User.model');
// const asyncHandler = require('../../utils/asyncHandler');
// const { encryptPhone } = require('../../utils/encryption');

/**
 * 1) POST /users/signup
 * Create a new user account.
 * - Checks that the email does not already exist.
 * - Hashes the password before saving.
 * - Encrypts the phone number before saving.
 */
const signup = asyncHandler(async (req, res) => {
    const { name, email, password, phone, age } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
    return res.status(409).json({ message: 'Email already exists.' });
    }

    const hashedPassword = bcrypt.hashSync(
    password,
    Number(process.env.SALT_ROUNDS) || 8
    );
    const encryptedPhone = encryptPhone(phone);

    await User.create({
    name,
    email,
    password: hashedPassword,
    phone: encryptedPhone,
    age
    });

    return res.status(201).json({ message: 'User added successfully.' });
});

/**
 * 2) POST /users/login
 * Authenticate a user and return a JWT containing the userId.
 * The token expires after 1 hour.
 */
const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
    return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: '1h'
    });

    return res.status(200).json({ message: 'Login successful', token });
});

/**
 * 3) PATCH /users
 * Update the logged-in user's information (everything except password).
 * - userId comes from the token (req.userId), not the body.
 * - If updating the email, make sure the new email isn't already used.
 */
const updateUser = asyncHandler(async (req, res) => {
    const { name, email, phone, age } = req.body;

    const user = await User.findById(req.userId);
    if (!user) {
    return res.status(404).json({ message: 'User not found' });
    }

    if (email && email !== user.email) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(409).json({ message: 'Email already exists.' });
    }
    user.email = email;
    }

    if (name !== undefined) user.name = name;
    if (age !== undefined) user.age = age;
    if (phone !== undefined) user.phone = encryptPhone(phone);

    await user.save();

    return res.status(200).json({ message: 'User updated' });
});

/**
 * 4) DELETE /users
 * Delete the logged-in user.
 * - userId comes from the token, not the body.
 */
const deleteUser = asyncHandler(async (req, res) => {
    const user = await User.findByIdAndDelete(req.userId);

    if (!user) {
    return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ message: 'User deleted' });
});

/**
 * 5) GET /users
 * Return the logged-in user's data.
 * - userId comes from the token, not the body.
 */
const getUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.userId);

    if (!user) {
    return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json(user);
});

module.exports = {
    signup,
    login,
    updateUser,
    deleteUser,
    getUser
};
