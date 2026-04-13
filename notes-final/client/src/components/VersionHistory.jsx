import { useState, useEffect } from 'react';
import { getVersions, restoreVersion } from '../api/notes';

const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

export default function VersionHistory({ noteId, onRestored, onClose }) {
  const [versions,  setVersions]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [restoring, setRestoring] = useState(null);
  const [error,     setError]     = useState('');

  useEffect(() => {
    setLoading(true);
    getVersions(noteId)
      .then(setVersions)
      .catch(() => setError('Could not load history.'))
      .finally(() => setLoading(false));
  }, [noteId]);

  const handleRestore = async (versionId) => {
    setRestoring(versionId);
    try {
      const restored = await restoreVersion(noteId, versionId);
      onRestored(restored);
      onClose();
    } catch {
      setError('Restore failed. Try again.');
    } finally {
      setRestoring(null);
    }
  };

  return (
    <div className="version-panel">
      <div className="version-header">
        <span className="version-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="1 4 1 10 7 10"/>
            <path d="M3.51 15a9 9 0 1 0 .49-4.5"/>
          </svg>
          Version History
        </span>
        <button className="version-close" onClick={onClose}>✕</button>
      </div>

      <div className="version-body">
        {loading && <p className="version-msg">Loading…</p>}
        {error   && <p className="version-msg error">{error}</p>}
        {!loading && !error && versions.length === 0 && (
          <p className="version-msg">No saved versions yet.<br/>Versions are created automatically as you edit.</p>
        )}
        {versions.map((v) => (
          <div key={v.id} className="version-item">
            <div className="version-meta">{formatDateTime(v.saved_at)}</div>
            <div className="version-prev">{v.preview || '(empty)'}</div>
            <button
              className="version-restore-btn"
              onClick={() => handleRestore(v.id)}
              disabled={restoring === v.id}>
              {restoring === v.id ? 'Restoring…' : 'Restore'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
