const { v4: uuidv4 } = require('uuid');
const commentRepository = require('../repositories/commentRepository');
const noteRepository = require('../repositories/noteRepository');

async function listComments(noteId, userId) {
  const note = await noteRepository.getNoteForUser(noteId, userId);
  if (!note) {
    const error = new Error('Note not found');
    error.status = 404;
    throw error;
  }
  return commentRepository.listComments(noteId);
}

async function addComment({ noteId, userId, body }) {
  const note = await noteRepository.getNoteForUser(noteId, userId);
  if (!note) {
    const error = new Error('Note not found');
    error.status = 404;
    throw error;
  }
  return commentRepository.addComment({ id: uuidv4(), noteId, userId, body });
}

async function resolveComment(commentId) {
  return commentRepository.resolveComment(commentId);
}

module.exports = {
  listComments,
  addComment,
  resolveComment
};
