const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
    {
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        validate: {
        // Custom validator: title must NOT be entirely uppercase
        // "FIRST NOTE" -> invalid
        // "First Note" -> valid
        // Strings with no alphabetic characters (e.g. "123") are considered valid,
        // since there is no case to violate.
        validator: function (value) {
            const hasLetters = /[a-zA-Z]/.test(value);
            if (!hasLetters) return true;

            const isAllUpperCase = value === value.toUpperCase();
            return !isAllUpperCase;
        },
        message: (props) =>
            `"${props.value}" is invalid. Title must not be entirely uppercase.`
        }
    },
    content: {
        type: String,
        required: [true, 'Content is required'],
        trim: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'userId is required']
    }
    },
    {
    timestamps: true, // adds createdAt & updatedAt automatically
    versionKey: false
    }
);

const Note = mongoose.model('Note', noteSchema);

module.exports = Note;
