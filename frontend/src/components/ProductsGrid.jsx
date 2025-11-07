import React from 'react';
import ProductCard from './ProductCard.jsx';

export default function ProductsGrid({ products, onAdd, onView, formatPrice }) {
  return (
    <section className="products">
      <div className="products-header">
        <h2>Products</h2>
        <p className="muted">Browse and add items to your cart</p>
      </div>
      <div className="grid">
        {products.map(p =>
          <ProductCard
            key={p.id}
            product={p}
            onAdd={onAdd}
            onView={() => onView && onView(p)}
            formatPrice={formatPrice}
          />
        )}
      </div>
    </section>
  );
}
