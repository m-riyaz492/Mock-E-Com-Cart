import React from 'react';

export default function Header({ user, onLogout, cartCount, onShowOrders }) {
  return (
    <header className="app-header">
      <div className="brand">
        <div className="tag">Mock E-Com — Demo</div>
      </div>

      <div className="header-actions">

        <div className="cart-summary">🛒 <strong>{cartCount}</strong></div>

        {user ? (
          <div className="user-block">
            <span className="welcome">Hi, {user.name}</span>
            <button className="btn outline small" onClick={onShowOrders}>Orders</button>
            <button className="btn outline small" onClick={onLogout}>Logout</button>
          </div>
        ) : null}
      </div>
    </header>
  );
}
