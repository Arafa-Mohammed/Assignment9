const express = require('express');

const userRouter = require('./modules/user/user.routes');
const noteRouter = require('./modules/note/note.routes');
// const userRouter = require('./src/modules/user/user.routes');
// const noteRouter = require('./src/modules/note/note.routes');

const app = express();

// Parse JSON request bodies
app.use(express.json());

// API routes
app.use('/users', userRouter);
app.use('/notes', noteRouter);

// 404 handler for unknown routes
app.use((req, res) => {
    return res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  // Mongoose validation errors (e.g. custom title validator, age range, required fields)
    if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
    }

  // Mongoose invalid ObjectId (e.g. malformed :noteId / :id)
    if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id format' });
    }

  // Duplicate key error (e.g. unique email)
    if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate field value, email already exists.' });
    }

    console.error(err);
    return res.status(500).json({ message: 'Something went wrong', error: err.message });
});

module.exports = app;
