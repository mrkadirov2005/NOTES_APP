const jwt = require('jsonwebtoken');
const noteRepository = require('../modules/repositories/noteRepository');

function setupSocket(server) {
  const { Server } = require('socket.io');
  const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const io = new Server(server, {
    cors: {
      origin: !allowedOrigins.length || allowedOrigins.includes('*') ? '*' : allowedOrigins
    }
  });

  const roomPresence = new Map();

  function emitPresence(noteId) {
    const users = Array.from(roomPresence.get(noteId)?.values() || []);
    io.to(noteId).emit('presence_update', { noteId, users });
  }

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.replace('Bearer ', '') || socket.handshake.query?.token;
    if (!token) {
      return next(new Error('Unauthorized'));
    }
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = payload;
      return next();
    } catch (error) {
      return next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('join_note', async ({ noteId }) => {
      if (!noteId) return;
      const note = await noteRepository.getNoteForUser(noteId, socket.user.userId);
      if (!note) {
        socket.emit('error', { message: 'Access denied' });
        return;
      }

      socket.join(noteId);

      if (!roomPresence.has(noteId)) {
        roomPresence.set(noteId, new Map());
      }
      roomPresence.get(noteId).set(socket.id, {
        id: socket.user.userId,
        name: socket.user.name,
        email: socket.user.email
      });

      emitPresence(noteId);
    });

    socket.on('note_update', ({ noteId, content, title }) => {
      if (!noteId) return;
      socket.to(noteId).emit('note_update', {
        noteId,
        content,
        title,
        user: { id: socket.user.userId, name: socket.user.name }
      });
    });

    socket.on('cursor_update', ({ noteId, cursor }) => {
      if (!noteId) return;
      socket.to(noteId).emit('cursor_update', {
        noteId,
        cursor,
        user: { id: socket.user.userId, name: socket.user.name }
      });
    });

    socket.on('comment_add', ({ noteId, comment }) => {
      if (!noteId) return;
      socket.to(noteId).emit('comment_add', { noteId, comment });
    });

    socket.on('disconnect', () => {
      roomPresence.forEach((users, noteId) => {
        if (users.delete(socket.id)) {
          emitPresence(noteId);
        }
        if (users.size === 0) {
          roomPresence.delete(noteId);
        }
      });
    });
  });

  return io;
}

module.exports = { setupSocket };
