import React from 'react';

export default function ProductCard({ product, onAdd, onView, formatPrice }) {
  const imgSrc = product.image && (product.image.startsWith('http') ? product.image : window.location.origin + product.image);
  return (
    <div className="card product-card">
     
      <div className="card-body">
        <h4>{product.name}</h4>
        <p className="price">{formatPrice(product.price)}</p>
        <div style={{display:'flex',gap:8}}>
          <button className="btn" onClick={() => onAdd(product.id)}>Add to Cart</button>
          {onView && <button className="btn outline" onClick={() => onView(product)}>View</button>}
        </div>
      </div>
    </div>
  );
}
