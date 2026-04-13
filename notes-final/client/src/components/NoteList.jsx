import { useState } from 'react';

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function NoteList({
  notes, activeId, onSelect, onCreate, onDelete,
  onSearch, darkMode, onToggleDark, user, onLogout,
}) {
  const [query,     setQuery]     = useState('');
  const [confirmId, setConfirmId] = useState(null);

  const handleSearch = (e) => {
    setQuery(e.target.value);
    onSearch(e.target.value);
  };

  const handleDelete = (e, id) => {
    e.stopPropagation();
    if (confirmId === id) { onDelete(id); setConfirmId(null); }
    else {
      setConfirmId(id);
      setTimeout(() => setConfirmId(null), 3000);
    }
  };

  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <span className="sidebar-brand">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
          Notes
        </span>
        <button className="btn-icon" onClick={onToggleDark} title="Toggle theme">
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>

      {/* Search */}
      <div className="search-wrap">
        <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input className="search-input" type="text" placeholder="Search notes…"
          value={query} onChange={handleSearch} />
      </div>

      {/* New Note */}
      <button className="btn-new" onClick={onCreate}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        New Note
      </button>

      {/* List */}
      <ul className="note-list">
        {notes.length === 0 && (
          <li className="note-empty">{query ? 'No results found.' : 'No notes yet — create one!'}</li>
        )}
        {notes.map((note) => (
          <li key={note.id}
            className={`note-item ${note.id === activeId ? 'active' : ''}`}
            onClick={() => onSelect(note.id)}>
            <div className="note-item-title">{note.title || 'Untitled'}</div>
            <div className="note-item-meta">{formatDate(note.updated_at)}</div>
            <button
              className={`btn-delete ${confirmId === note.id ? 'confirm' : ''}`}
              onClick={(e) => handleDelete(e, note.id)}
              title={confirmId === note.id ? 'Click again to confirm' : 'Delete'}>
              {confirmId === note.id ? '✓ Sure?' : '✕'}
            </button>
          </li>
        ))}
      </ul>

      {/* User footer */}
      {user && (
        <div className="sidebar-user">
          <span className="sidebar-user-name">👤 {user.name || user.email}</span>
          <button className="btn-logout" onClick={onLogout}>Sign out</button>
        </div>
      )}
    </aside>
  );
}
