const mongoose = require('mongoose');
const Note = require('../../DB/models/Note.model');
const asyncHandler = require('../../utils/asyncHandler');

/**
 * 1) POST /notes
 * Create a single note for the logged-in user.
 */
const createNote = asyncHandler(async (req, res) => {
    const { title, content } = req.body;

    await Note.create({
    title,
    content,
    userId: req.userId
    });

    return res.status(201).json({ message: 'Note created' });
});

/**
 * 2) PATCH /notes/:noteId
 * Update a single note by its id and return the updated note.
 * Only the owner of the note can update it.
 */
const updateNote = asyncHandler(async (req, res) => {
    const { noteId } = req.params;
    const { title, content } = req.body;

    const note = await Note.findById(noteId);
    if (!note) {
    return res.status(404).json({ message: 'Note not found' });
    }

    if (note.userId.toString() !== req.userId.toString()) {
    return res.status(403).json({ message: 'You are not the owner' });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;

    await note.save();

    return res.status(200).json({ message: 'updated', note });
});

/**
 * 3) PUT /notes/replace/:noteId
 * Replace the entire note document with the new data from the body.
 * Only the owner of the note can replace it.
 */
const replaceNote = asyncHandler(async (req, res) => {
    const { noteId } = req.params;
    const { title, content } = req.body;

    const note = await Note.findById(noteId);
    if (!note) {
    return res.status(404).json({ message: 'Note not found' });
    }

    if (note.userId.toString() !== req.userId.toString()) {
    return res.status(403).json({ message: 'You are not the owner' });
    }

    note.title = title;
    note.content = content;
    note.userId = req.userId;

    await note.save();

    return res.status(200).json(note);
});

/**
 * 4) PATCH /notes/all
 * Update the title of ALL notes created by the logged-in user.
 * The new title comes from the body.
 */
const updateAllNotesTitle = asyncHandler(async (req, res) => {
    const { title } = req.body;

    const result = await Note.updateMany(
    { userId: req.userId },
    { title }
    );

    if (result.matchedCount === 0) {
    return res.status(404).json({ message: 'No note found' });
    }

    return res.status(200).json({ message: 'All notes updated' });
});

/**
 * 5) DELETE /notes/:noteId
 * Delete a single note by its id and return the deleted note.
 * Only the owner of the note can delete it.
 */
const deleteNote = asyncHandler(async (req, res) => {
    const { noteId } = req.params;

    const note = await Note.findById(noteId);
    if (!note) {
    return res.status(404).json({ message: 'Note not found' });
    }

    if (note.userId.toString() !== req.userId.toString()) {
    return res.status(403).json({ message: 'You are not the owner' });
    }

    await Note.findByIdAndDelete(noteId);

    return res.status(200).json({ message: 'deleted', note });
});

/**
 * 6) GET /notes/paginate-sort
 * Return a paginated list of the logged-in user's notes,
 * sorted by createdAt in descending order.
 * page & limit come from query params, e.g. ?page=2&limit=3
 */
const getPaginatedSortedNotes = asyncHandler(async (req, res) => {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit) || 5, 1);
  const skip = (page - 1) * limit;

    const notes = await Note.find({ userId: req.userId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    return res.status(200).json(notes);
});

/**
 * 7) GET /notes/:id
 * Get a single note by its id. Only the owner of the note can view it.
 */
const getNoteById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const note = await Note.findById(id);
    if (!note) {
    return res.status(404).json({ message: 'Note not found' });
    }

    if (note.userId.toString() !== req.userId.toString()) {
    return res.status(403).json({ message: 'You are not the owner' });
    }

    return res.status(200).json(note);
});

/**
 * 8) GET /notes/note-by-content
 * Get a note for the logged-in user that matches the given content.
 * e.g. /notes/note-by-content?content=Workout Plan
 */
const getNoteByContent = asyncHandler(async (req, res) => {
    const { content } = req.query;

    const note = await Note.findOne({
    userId: req.userId,
    content: { $regex: content || '', $options: 'i' }
    });

    if (!note) {
    return res.status(404).json({ message: 'No note found' });
    }

    return res.status(200).json(note);
});

/**
 * 9) GET /notes/note-with-user
 * Return all notes for the logged-in user with the related user info,
 * selecting only title, userId and createdAt from the note,
 * and only email from the user.
 */
const getNotesWithUser = asyncHandler(async (req, res) => {
    const notes = await Note.find({ userId: req.userId })
    .select('title userId createdAt')
    .populate('userId', 'email -_id');

    return res.status(200).json(notes);
});

/**
 * 10) GET /notes/aggregate
 * Using aggregation, return all notes for the logged-in user
 * with user info (name & email), and allow searching notes by title.
 * e.g. /notes/aggregate?title=Code Review Notes
 */
const aggregateNotes = asyncHandler(async (req, res) => {
    const { title } = req.query;

    const matchStage = {
    userId: new mongoose.Types.ObjectId(req.userId)
    };

    if (title) {
    matchStage.title = { $regex: title, $options: 'i' };
    }

    const notes = await Note.aggregate([
    { $match: matchStage },
    {
        $lookup: {
        from: 'users',
        localField: 'userId',
        foreignField: '_id',
        as: 'user'
        }
    },
    { $unwind: '$user' },
    {
        $project: {
        title: 1,
        userId: 1,
        createdAt: 1,
        'user.name': 1,
        'user.email': 1
        }
    }
    ]);

    return res.status(200).json(notes);
});

/**
 * 11) DELETE /notes
 * Delete all notes belonging to the logged-in user.
 */
const deleteAllNotes = asyncHandler(async (req, res) => {
    const result = await Note.deleteMany({ userId: req.userId });

    if (result.deletedCount === 0) {
    return res.status(404).json({ message: 'No note found' });
    }

    return res.status(200).json({ message: 'Deleted' });
});

module.exports = {
    createNote,
    updateNote,
    replaceNote,
    updateAllNotesTitle,
    deleteNote,
    getPaginatedSortedNotes,
    getNoteById,
    getNoteByContent,
    getNotesWithUser,
    aggregateNotes,
    deleteAllNotes
};

