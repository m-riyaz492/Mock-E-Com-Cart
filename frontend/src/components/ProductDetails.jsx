import React from 'react';

export default function ProductDetails({ product, onClose, onAdd, formatPrice }) {
  if (!product) return null;
  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="modal-card product-details">
        <div className="pd-grid">
          <div className="pd-image">
          </div>
          <div className="pd-info">
            <h3>{product.name}</h3>
            <p className="muted">Price: {formatPrice(product.price)}</p>
            <p className="muted">This is a demo product description — add real descriptions if you wish.</p>
            <div className="modal-actions">
              <button className="btn" onClick={() => onAdd(product.id)}>Add to Cart</button>
              <button className="btn outline" onClick={onClose}>Close</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
