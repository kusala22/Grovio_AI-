const express    = require('express');
const cors       = require('cors');
const authRouter  = require('./routes/auth');
const notesRouter = require('./routes/notes');

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/auth',  authRouter);
app.use('/api/notes', notesRouter);
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use((_req, res) => res.status(404).json({ success: false, error: 'Route not found' }));

app.listen(PORT, () => console.log(`🚀 Server → http://localhost:${PORT}`));
