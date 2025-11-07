import React, { useState } from 'react';

export default function ProductFilter({ onFilter }) {
  const [q, setQ] = useState('');
  return (
    <div className="product-filter">
      <input placeholder="Search products..." value={q} onChange={e => setQ(e.target.value)} />
      <button className="btn small" onClick={() => onFilter(q)}>Search</button>
      <button className="btn outline small" onClick={() => { setQ(''); onFilter(''); }}>Clear</button>
    </div>
  );
}
