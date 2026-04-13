import { useState, useEffect, useCallback, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { updateNote } from '../api/notes';
import VersionHistory from './VersionHistory';

function useDebounce(fn, delay) {
  const timer = useRef(null);
  return useCallback((...args) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => fn(...args), delay);
  }, [fn, delay]);
}

export default function NoteEditor({ note, onUpdated }) {
  const [title,        setTitle]        = useState('');
  const [content,      setContent]      = useState('');
  const [saveStatus,   setSaveStatus]   = useState('saved');
  const [showVersions, setShowVersions] = useState(false);

  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      setContent(note.content || '');
      setSaveStatus('saved');
      setShowVersions(false);
    }
  }, [note?.id]);

  const save = useCallback(async (t, c) => {
    if (!note) return;
    setSaveStatus('saving');
    try {
      const updated = await updateNote(note.id, { title: t, content: c });
      onUpdated(updated);
      setSaveStatus('saved');
    } catch {
      setSaveStatus('unsaved');
    }
  }, [note?.id, onUpdated]);

  const debouncedSave = useDebounce(save, 1200);

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
    setSaveStatus('unsaved');
    debouncedSave(e.target.value, content);
  };

  const handleContentChange = (e) => {
    setContent(e.target.value);
    setSaveStatus('unsaved');
    debouncedSave(title, e.target.value);
  };

  // Ctrl/Cmd + S → manual save
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        save(title, content);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [title, content, save]);

  if (!note) {
    return (
      <div className="editor-empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.25">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
        <p>Select a note or create a new one</p>
      </div>
    );
  }

  const statusLabel = { saved: '✓ Saved', saving: '↑ Saving…', unsaved: '● Unsaved' };

  return (
    <div className="editor-container">
      {/* Toolbar */}
      <div className="editor-toolbar">
        <input className="title-input" type="text" placeholder="Note title…"
          value={title} onChange={handleTitleChange} />

        <span className={`save-status ${saveStatus}`}>{statusLabel[saveStatus]}</span>

        <button
          className={`btn-versions ${showVersions ? 'active' : ''}`}
          onClick={() => setShowVersions(v => !v)}
          title="Version history">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="1 4 1 10 7 10"/>
            <path d="M3.51 15a9 9 0 1 0 .49-4.5"/>
          </svg>
          History
        </button>
      </div>

      {/* Main area */}
      <div className="editor-body">
        <div className="split-screen">
          {/* LEFT — raw markdown */}
          <div className="panel panel-editor">
            <div className="panel-label">MARKDOWN</div>
            <textarea className="md-textarea" value={content} onChange={handleContentChange}
              placeholder={`# Heading\n**bold** *italic*\n- list item\n\`inline code\``}
              spellCheck={false} />
          </div>

          {/* RIGHT — rendered preview */}
          <div className="panel panel-preview">
            <div className="panel-label">PREVIEW</div>
            <div className="md-preview">
              {content.trim()
                ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
                : <span className="preview-placeholder">Preview appears here as you type…</span>}
            </div>
          </div>
        </div>

        {/* Version history slide-in */}
        {showVersions && (
          <VersionHistory
            noteId={note.id}
            onRestored={(updated) => { onUpdated(updated); setTitle(updated.title); setContent(updated.content); }}
            onClose={() => setShowVersions(false)}
          />
        )}
      </div>
    </div>
  );
}
