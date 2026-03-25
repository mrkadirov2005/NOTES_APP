const noteService = require('../services/noteService');

async function listNotes(req, res, next) {
  try {
    const notes = await noteService.listNotes(req.user.userId);
    return res.json({ notes });
  } catch (error) {
    return next(error);
  }
}

async function getNote(req, res, next) {
  try {
    const note = await noteService.getNote(req.params.id, req.user.userId);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }
    return res.json({ note });
  } catch (error) {
    return next(error);
  }
}

async function createNote(req, res, next) {
  try {
    const { title, content } = req.body;
    const note = await noteService.createNote({
      ownerId: req.user.userId,
      title: title || 'Untitled',
      content: content || ''
    });
    return res.status(201).json({ note });
  } catch (error) {
    return next(error);
  }
}

async function updateNote(req, res, next) {
  try {
    const { title, content } = req.body;
    const note = await noteService.updateNote({
      noteId: req.params.id,
      userId: req.user.userId,
      title: title || 'Untitled',
      content: content || ''
    });
    return res.json({ note });
  } catch (error) {
    return next(error);
  }
}

async function deleteNote(req, res, next) {
  try {
    await noteService.deleteNote({ noteId: req.params.id, userId: req.user.userId });
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}

async function shareNote(req, res, next) {
  try {
    const { email, role } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email required' });
    }
    const user = await noteService.shareNote({
      noteId: req.params.id,
      ownerId: req.user.userId,
      email,
      role
    });
    return res.json({ user });
  } catch (error) {
    return next(error);
  }
}

async function listCollaborators(req, res, next) {
  try {
    const collaborators = await noteService.listCollaborators(req.params.id, req.user.userId);
    return res.json({ collaborators });
  } catch (error) {
    return next(error);
  }
}

async function listVersions(req, res, next) {
  try {
    const versions = await noteService.listVersions(req.params.id, req.user.userId);
    return res.json({ versions });
  } catch (error) {
    return next(error);
  }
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
