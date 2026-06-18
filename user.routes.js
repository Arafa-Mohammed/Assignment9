const express = require('express');
const router = express.Router();

const auth = require('../../middlewares/auth.middleware');
const {
    signup,
    login,
    updateUser,
    deleteUser,
    getUser
} = require('./user.controller');

// POST /users/signup
router.post('/signup', signup);

// POST /users/login
router.post('/login', login);

// PATCH /users  (protected)
router.patch('/', auth, updateUser);

// DELETE /users (protected)
router.delete('/', auth, deleteUser);

// GET /users (protected)
router.get('/', auth, getUser);

module.exports = router;