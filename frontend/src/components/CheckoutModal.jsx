import React, { useState } from 'react';
export default function CheckoutModal({ onClose, onSubmit, cartTotal }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [processing, setProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  function validCard() { return cardNumber.replace(/\s+/g,'').length >= 12 && expiry.length >= 3 && cvc.length >= 3; }
  async function handleSubmit(e) {
    e.preventDefault();
    if (!name || !email) return alert('Name and email required for receipt');
    if (!validCard()) return alert('Enter mock card details');
    setProcessing(true);
    setTimeout(async () => {
      await onSubmit({ name, email, payment: { method: 'card', last4: cardNumber.replace(/\s+/g,'').slice(-4) } });
      setProcessing(false);
    }, 1200);
  }
  return (
    <div className="modal">
      <div className="modal-card">
        <h3>Checkout</h3>
        <form onSubmit={handleSubmit}>
          <label>Name</label>
          <input required value={name} onChange={e => setName(e.target.value)} />
          <label>Email</label>
          <input required type="email" value={email} onChange={e => setEmail(e.target.value)} />
          <h4 style={{marginTop:12}}>Payment (mock)</h4>
          <label>Card number</label>
          <input required value={cardNumber} onChange={e => setCardNumber(e.target.value)} placeholder="4242 4242 4242 4242" />
          <div style={{display:'flex',gap:8}}>
            <div style={{flex:1}}>
              <label>Expiry</label>
              <input required value={expiry} onChange={e => setExpiry(e.target.value)} placeholder="MM/YY" />
            </div>
            <div style={{width:100}}>
              <label>CVC</label>
              <input required value={cvc} onChange={e => setCvc(e.target.value)} placeholder="123" />
            </div>
          </div>
          <div className="modal-actions">
            <button className="btn" type="submit" disabled={processing}>{processing ? 'Processing…' : `Pay ${ (cartTotal/100).toFixed(2) }`}</button>
            <button className="btn outline" type="button" onClick={onClose} disabled={processing}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
