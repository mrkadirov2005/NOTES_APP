require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { authMiddleware } = require('./middleware/auth');
const authController = require('./modules/controllers/authController');
const noteController = require('./modules/controllers/noteController');
const commentController = require('./modules/controllers/commentController');
const { setupSocket } = require('./socket');

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  credentials: true,
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }
    if (!allowedOrigins.length || allowedOrigins.includes('*')) {
      return callback(null, true);
    }
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);
app.get('/api/me', authMiddleware, authController.me);

app.get('/api/notes', authMiddleware, noteController.listNotes);
app.post('/api/notes', authMiddleware, noteController.createNote);
app.get('/api/notes/:id', authMiddleware, noteController.getNote);
app.put('/api/notes/:id', authMiddleware, noteController.updateNote);
app.delete('/api/notes/:id', authMiddleware, noteController.deleteNote);
app.post('/api/notes/:id/share', authMiddleware, noteController.shareNote);
app.get('/api/notes/:id/collaborators', authMiddleware, noteController.listCollaborators);
app.get('/api/notes/:id/versions', authMiddleware, noteController.listVersions);

app.get('/api/notes/:noteId/comments', authMiddleware, commentController.listComments);
app.post('/api/notes/:noteId/comments', authMiddleware, commentController.addComment);
app.post('/api/comments/:commentId/resolve', authMiddleware, commentController.resolveComment);

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Server error' });
});

const server = http.createServer(app);
setupSocket(server);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`API listening on ${PORT}`);
});
