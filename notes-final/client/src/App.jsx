import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import AuthPage   from './pages/AuthPage.jsx';
import NoteList   from './components/NoteList.jsx';
import NoteEditor from './components/NoteEditor.jsx';
import { getNotes, getNote, createNote, deleteNote } from './api/notes.js';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
}

function NotesApp() {
  const { user, logout } = useAuth();
  const [notes,      setNotes]      = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [appLoading, setAppLoading] = useState(true);
  const [error,      setError]      = useState(null);
  const [darkMode,   setDarkMode]   = useState(
    () => localStorage.getItem('darkMode') === 'true'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  const fetchNotes = useCallback(async (query = '') => {
    try {
      const data = await getNotes(query);
      setNotes(data);
    } catch {
      setError('Failed to load notes. Is the server running?');
    } finally {
      setAppLoading(false);
    }
  }, []);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  const handleSelect = async (id) => {
    try { setActiveNote(await getNote(id)); }
    catch { setError('Could not load note.'); }
  };

  const handleCreate = async () => {
    try {
      const note = await createNote({ title: 'Untitled', content: '' });
      setNotes(prev => [note, ...prev]);
      setActiveNote(note);
    } catch { setError('Could not create note.'); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNote(id);
      setNotes(prev => prev.filter(n => n.id !== id));
      if (activeNote?.id === id) setActiveNote(null);
    } catch { setError('Could not delete note.'); }
  };

  const handleUpdated = (updated) => {
    setActiveNote(updated);
    setNotes(prev =>
      prev
        .map(n => n.id === updated.id
          ? { ...n, title: updated.title, updated_at: updated.updated_at }
          : n)
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    );
  };

  if (appLoading) return <div className="loading-screen">Loading notes…</div>;

  return (
    <div className="app-layout">
      {error && (
        <div className="toast-error" onClick={() => setError(null)}>
          ⚠ {error} <span>✕</span>
        </div>
      )}
      <NoteList
        notes={notes}
        activeId={activeNote?.id}
        onSelect={handleSelect}
        onCreate={handleCreate}
        onDelete={handleDelete}
        onSearch={fetchNotes}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode(d => !d)}
        user={user}
        onLogout={logout}
      />
      <main className="main-area">
        <NoteEditor note={activeNote} onUpdated={handleUpdated} />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/*" element={
            <ProtectedRoute><NotesApp /></ProtectedRoute>
          } />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
