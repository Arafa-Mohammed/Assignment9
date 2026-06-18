const express = require('express');
const router = express.Router();

const auth = require('../../middlewares/auth.middleware');
const {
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
} = require('./note.controller');

// NOTE: Order matters here. Specific string routes (e.g. /paginate-sort, /all)
// must be declared BEFORE generic param routes (e.g. /:noteId, /:id),
// otherwise Express would treat "all", "aggregate", etc. as an :id value.

// 1) Create a note
router.post('/', auth, createNote);

// 6) Paginated & sorted notes -> /notes/paginate-sort?page=2&limit=3
router.get('/paginate-sort', auth, getPaginatedSortedNotes);

// 8) Get a note by its content -> /notes/note-by-content?content=Workout Plan
router.get('/note-by-content', auth, getNoteByContent);

// 9) Get notes with user info -> /notes/note-with-user
router.get('/note-with-user', auth, getNotesWithUser);

// 10) Aggregation with user info & title search -> /notes/aggregate?title=...
router.get('/aggregate', auth, aggregateNotes);

// 4) Update the title of ALL notes for the logged-in user
router.patch('/all', auth, updateAllNotesTitle);

// 11) Delete ALL notes for the logged-in user
router.delete('/', auth, deleteAllNotes);

// 3) Replace a note entirely -> /notes/replace/:noteId
router.put('/replace/:noteId', auth, replaceNote);

// 2) Update a single note -> /notes/:noteId
router.patch('/:noteId', auth, updateNote);

// 5) Delete a single note -> /notes/:noteId
router.delete('/:noteId', auth, deleteNote);

// 7) Get a single note by id -> /notes/:id
router.get('/:id', auth, getNoteById);

module.exports = router;
