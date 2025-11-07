import React, { useState } from 'react';
export default function Login({ onLogin, onBack }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please enter both email and password.'); return; }
    setBusy(true);
    try { const res = await onLogin(email, password); if (res && res.success) { } else { setError(res.error || 'Wrong email or password.'); } } catch (err) { console.error(err); setError('Something went wrong. Try again.'); } finally { setBusy(false); }
  }
  return (
    <div className="auth-card">
      <h2>Login</h2>
      {error && <div style={{ color: '#ffb4b4', marginBottom: 12 }}>{error}</div>}
      <form onSubmit={submit}>
        <label>Email</label>
        <input required type="email" value={email} onChange={e => setEmail(e.target.value)} disabled={busy} />
        <label style={{ marginTop: 10 }}>Password</label>
        <input required type="password" value={password} onChange={e => setPassword(e.target.value)} disabled={busy} />
        <div className="modal-actions" style={{ marginTop: 14 }}>
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
          <button className="btn outline" type="button" onClick={onBack} disabled={busy}>Back</button>
        </div>
      </form>
    </div>
  );
}
