const { v4: uuidv4 } = require('uuid');
const noteRepository = require('../repositories/noteRepository');
const userRepository = require('../repositories/userRepository');

function uniqueNotes(rows) {
  const map = new Map();
  rows.forEach((row) => {
    if (!map.has(row.note.id)) {
      map.set(row.note.id, row.note);
    }
  });
  return Array.from(map.values());
}

async function listNotes(userId) {
  const rows = await noteRepository.listNotesForUser(userId);
  return uniqueNotes(rows);
}

async function getNote(noteId, userId) {
  return noteRepository.getNoteForUser(noteId, userId);
}

async function createNote({ ownerId, title, content }) {
  const note = await noteRepository.createNote({
    id: uuidv4(),
    ownerId,
    title,
    content
  });
  await noteRepository.createVersion({
    id: uuidv4(),
    noteId: note.id,
    content: note.content,
    createdBy: ownerId
  });
  return note;
}

async function updateNote({ noteId, userId, title, content }) {
  const note = await noteRepository.getNoteForUser(noteId, userId);
  if (!note) {
    const error = new Error('Note not found');
    error.status = 404;
    throw error;
  }

  const updated = await noteRepository.updateNote(noteId, { title, content });
  await noteRepository.createVersion({
    id: uuidv4(),
    noteId,
    content,
    createdBy: userId
  });

  const versions = await noteRepository.listVersions(noteId, 10);
  if (versions.length > 5) {
    const toDelete = versions.slice(5).map((version) => version.id);
    await noteRepository.deleteVersions(toDelete);
  }

  return updated;
}

async function deleteNote({ noteId, userId }) {
  const note = await noteRepository.getNoteForUser(noteId, userId);
  if (!note) {
    const error = new Error('Note not found');
    error.status = 404;
    throw error;
  }
  if (note.ownerId !== userId) {
    const error = new Error('Only owner can delete');
    error.status = 403;
    throw error;
  }
  await noteRepository.deleteNote(noteId);
}

async function shareNote({ noteId, ownerId, email, role }) {
  const note = await noteRepository.getNoteForUser(noteId, ownerId);
  if (!note) {
    const error = new Error('Note not found');
    error.status = 404;
    throw error;
  }
  if (note.ownerId !== ownerId) {
    const error = new Error('Only owner can share');
    error.status = 403;
    throw error;
  }

  const user = await userRepository.findUserByEmail(email);
  if (!user) {
    const error = new Error('User not found');
    error.status = 404;
    throw error;
  }

  await noteRepository.addCollaborator({ noteId, userId: user.id, role: role || 'editor' });
  return user;
}

async function listCollaborators(noteId, userId) {
  const note = await noteRepository.getNoteForUser(noteId, userId);
  if (!note) {
    const error = new Error('Note not found');
    error.status = 404;
    throw error;
  }
  return noteRepository.listCollaborators(noteId);
}

async function listVersions(noteId, userId) {
  const note = await noteRepository.getNoteForUser(noteId, userId);
  if (!note) {
    const error = new Error('Note not found');
    error.status = 404;
    throw error;
  }
  return noteRepository.listVersions(noteId, 5);
}

module.exports = {
  listNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
  shareNote,
  listCollaborators,
  listVersions
};
