import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode,    setMode]    = useState('login');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [fields,  setFields]  = useState({ name: '', email: '', password: '' });

  const isRegister = mode === 'register';

  const handleChange = (e) => {
    setError('');
    setFields(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      isRegister ? await register(fields) : await login(fields);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggle = () => {
    setError('');
    setFields({ name: '', email: '', password: '' });
    setMode(m => m === 'login' ? 'register' : 'login');
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
          Markdown Notes
        </div>

        <h1 className="auth-title">{isRegister ? 'Create account' : 'Welcome back'}</h1>
        <p className="auth-sub">
          {isRegister ? 'Start writing notes in Markdown.' : 'Sign in to access your notes.'}
        </p>

        {error && <div className="auth-error">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <div className="field-group">
              <label className="field-label">Name</label>
              <input className="field-input" type="text" name="name"
                placeholder="Your name" value={fields.name}
                onChange={handleChange} required autoFocus={isRegister} />
            </div>
          )}
          <div className="field-group">
            <label className="field-label">Email</label>
            <input className="field-input" type="email" name="email"
              placeholder="you@example.com" value={fields.email}
              onChange={handleChange} required autoFocus={!isRegister} />
          </div>
          <div className="field-group">
            <label className="field-label">Password</label>
            <input className="field-input" type="password" name="password"
              placeholder={isRegister ? 'At least 6 characters' : '••••••••'}
              value={fields.password} onChange={handleChange} required />
          </div>
          <button className="auth-btn" type="submit" disabled={loading}>
            {loading
              ? (isRegister ? 'Creating account…' : 'Signing in…')
              : (isRegister ? 'Create account'    : 'Sign in')}
          </button>
        </form>

        <p className="auth-toggle">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button className="auth-toggle-btn" onClick={toggle}>
            {isRegister ? 'Sign in' : 'Create one'}
          </button>
        </p>
      </div>
    </div>
  );
}
