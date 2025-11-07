import React from 'react';

export default function OrderHistory({ orders, onClose }) {
  return (
    <div className="modal">
      <div className="modal-card">
        <h3>Your Orders</h3>
        {(!orders || orders.length === 0) ? (
          <p className="muted">No past orders found.</p>
        ) : (
          <ul className="orders-list">
            {orders.map(o => (
              <li key={o.id} className="order-item">
                <div><strong>#{o.id}</strong></div>
                <div className="muted">{new Date(o.timestamp).toLocaleString()}</div>
                <div><strong>Total:</strong> ₹{(o.total/100).toFixed(2)}</div>
              </li>
            ))}
          </ul>
        )}
        <div className="modal-actions">
          <button className="btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
