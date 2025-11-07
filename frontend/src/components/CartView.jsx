import React from 'react';
export default function CartView({ cart, onRemove, onUpdateQty, onOpenCheckout, formatPrice }) {
  const totalItems = cart.items.reduce((s, it) => s + it.qty, 0);
  return (
    <aside className="cart">
      <h2>Cart <span className="muted">({totalItems} items)</span></h2>
      {cart.items.length === 0 ? <p className="muted">Your cart is empty</p> : (
        <div>
          <ul className="cart-list">
            {cart.items.map(item => (
              <li key={item.id} className="cart-item">
                <div className="cart-left">
                  <div style={{display:'inline-block',verticalAlign:'top'}}>
                    <strong>{item.name}</strong>
                    <div className="muted">Unit: {formatPrice(item.price)}</div>
                  </div>
                </div>
                <div className="cart-right">
                  <div className="qty-control">
                    <button className="btn small" onClick={() => onUpdateQty(item.id, Math.max(1, item.qty - 1))}>-</button>
                    <input className="qty-input" value={item.qty} onChange={(e) => { const v = parseInt(e.target.value||'0'); if (!isNaN(v) && v>0) onUpdateQty(item.id, v); }} />
                    <button className="btn small" onClick={() => onUpdateQty(item.id, item.qty + 1)}>+</button>
                  </div>
                  <div className="line-price">{formatPrice(item.price * item.qty)}</div>
                  <button className="btn outline small" onClick={() => onRemove(item.id)}>Remove</button>
                </div>
              </li>
            ))}
          </ul>
          <div className="cart-total">
            <strong>Total: {formatPrice(cart.total)}</strong>
          </div>
          <button className="btn" onClick={onOpenCheckout}>Checkout</button>
        </div>
      )}
    </aside>
  );
}
