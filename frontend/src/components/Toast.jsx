import React, { useEffect } from 'react';

export default function Toast({ msg, onClose, type='info' }) {
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [msg, onClose]);

  if (!msg) return null;
  return (
    <div className={`toast ${type}`}>
      {msg}
    </div>
  );
}
