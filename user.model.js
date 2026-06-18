const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: [true, 'Password is required']
    },
    phone: {
        type: String,
        required: [true, 'Phone is required']
    },
    age: {
        type: Number,
        min: [18, 'Age must be at least 18'],
        max: [60, 'Age must be at most 60']
    }
    },
    {
    versionKey: false
    }
);

const User = mongoose.model('User', userSchema);

module.exports = User;
