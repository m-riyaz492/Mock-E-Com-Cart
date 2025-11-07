
// frontend/src/components/Navbar.jsx
import React from 'react';

/**
 * Simple nav bar used by App.
 * props:
 *  - mode: current UI mode string ('home'|'login'|'signup'|'profile'|'admin')
 *  - setMode: function to change mode
 *  - compact (optional): if true render compact UI
 */
export default function Navbar({ mode, setMode, compact = false }) {
  return (
    <nav className="app-nav" aria-label="main navigation" style={{ padding: compact ? '6px' : '12px', display: 'flex', justifyContent: 'center', gap: 8 }}>
      <button
        className={mode === 'home' ? 'nav-item active' : 'nav-item'}
        onClick={() => setMode('home')}
        aria-current={mode === 'home' ? 'page' : undefined}
      >
        Shop
      </button>

      <button
        className={mode === 'login' ? 'nav-item active' : 'nav-item'}
        onClick={() => setMode('login')}
      >
        Login
      </button>

      <button
        className={mode === 'signup' ? 'nav-item active' : 'nav-item'}
        onClick={() => setMode('signup')}
      >
        Sign up
      </button>

      <button
        className={mode === 'profile' ? 'nav-item active' : 'nav-item'}
        onClick={() => setMode('profile')}
      >
        Profile
      </button>

      <button
        className={mode === 'admin' ? 'nav-item active' : 'nav-item'}
        onClick={() => setMode('admin')}
      >
        Admin
      </button>
    </nav>
  );
}
