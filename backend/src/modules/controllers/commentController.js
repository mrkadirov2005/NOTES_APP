const commentService = require('../services/commentService');

async function listComments(req, res, next) {
  try {
    const comments = await commentService.listComments(req.params.noteId, req.user.userId);
    return res.json({ comments });
  } catch (error) {
    return next(error);
  }
}

async function addComment(req, res, next) {
  try {
    const { body } = req.body;
    if (!body) {
      return res.status(400).json({ message: 'Body required' });
    }
    const comment = await commentService.addComment({
      noteId: req.params.noteId,
      userId: req.user.userId,
      body
    });
    return res.status(201).json({ comment });
  } catch (error) {
    return next(error);
  }
}

async function resolveComment(req, res, next) {
  try {
    const comment = await commentService.resolveComment(req.params.commentId);
    return res.json({ comment });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listComments,
  addComment,
  resolveComment
};
