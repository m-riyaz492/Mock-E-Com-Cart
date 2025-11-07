import React, { useState } from 'react';
export default function Signup({ onSignup, onBack }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  async function submit(e) {
    e.preventDefault();
    await onSignup(name, email, password);
  }
  return (
    <div className="auth-card">
      <h2>Create account</h2>
      <form onSubmit={submit}>
        <label>Name</label>
        <input required value={name} onChange={e => setName(e.target.value)} />
        <label>Email</label>
        <input required type="email" value={email} onChange={e => setEmail(e.target.value)} />
        <label>Password</label>
        <input required type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <div className="modal-actions">
          <button className="btn" type="submit">Sign up</button>
          <button className="btn outline" type="button" onClick={onBack}>Back</button>
        </div>
      </form>
    </div>
  );
}
