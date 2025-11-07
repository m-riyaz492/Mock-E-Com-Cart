// frontend/src/App.jsx
import React, { useEffect, useState } from 'react';
import {
  getProducts,
  getCart,
  addToCart,
  removeCartItem,
  checkout,
  updateCartItem,
  login,
  signup,
} from './api.jsx';

import ProductsGrid from './components/ProductsGrid.jsx';
import CartView from './components/CartView.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import Login from './components/Login.jsx';
import Signup from './components/Signup.jsx';
import Header from './components/Header.jsx';
import Navbar from './components/Navbar.jsx';
import Toast from './components/Toast.jsx';
import ProductFilter from './components/ProductFilter.jsx';
import ProductDetails from './components/ProductDetails.jsx';
import OrderHistory from './components/OrderHistory.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import Profile from './components/Profile.jsx';

function formatPrice(cents) {
  return '₹' + (cents / 100).toFixed(2);
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [showCheckout, setShowCheckout] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState('home'); // 'home' | 'login' | 'signup' | 'profile' | 'admin'
  const [toast, setToast] = useState('');
  const [showOrders, setShowOrders] = useState(false);
  const [orders, setOrders] = useState([]);
  const [filterQuery, setFilterQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  

  // load products and cart (if logged in)
  async function load() {
    try {
      const ps = await getProducts();
      setProducts(ps || []);
    } catch (e) {
      console.error('Failed loading products', e);
      setProducts([]);
    }

    const token = localStorage.getItem('token');
    if (token) {
      try {
        const c = await getCart();
        setCart(c || { items: [], total: 0 });
      } catch (e) {
        console.log('Cart load failed', e);
        setCart({ items: [], total: 0 });
      }
      const storedUser = JSON.parse(localStorage.getItem('user'));
      setUser(storedUser);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function showToast(msg) {
    setToast(msg);
  }

  // Add to cart (with proper error handling)
  async function handleAdd(productId) {
    if (!localStorage.getItem('token')) {
      showToast('Please login/signup to add items to cart.');
      setMode('login');
      return;
    }

    try {
      await addToCart(productId, 1);
      const updated = await getCart();
      setCart(updated);
      showToast('Added to cart');
    } catch (err) {
      if (err && err.code === 401) {
        alert('Session expired or not logged in. Please login again.');
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setMode('login');
        return;
      }
      console.error('Add to cart failed', err);
      const msg = err?.message || (err?.response?.data?.error) || 'Failed to add to cart';
      alert(msg);
    }
  }

  async function handleRemove(cartId) {
    try {
      await removeCartItem(cartId);
      const updated = await getCart();
      setCart(updated);
      showToast('Removed item from cart');
    } catch (err) {
      if (err && err.code === 401) {
        alert('Session expired. Please login again.');
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setMode('login');
        return;
      }
      console.error('Remove failed', err);
      alert(err?.message || 'Failed to remove item');
    }
  }

  async function handleUpdateQty(cartId, qty) {
    try {
      await updateCartItem(cartId, qty);
      const updated = await getCart();
      setCart(updated);
    } catch (err) {
      if (err && err.code === 401) {
        alert('Session expired. Please login again.');
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setMode('login');
        return;
      }
      console.error('Update qty failed', err);
      alert(err?.message || 'Failed to update quantity');
    }
  }

  async function handleCheckout(details) {
    try {
      const payload = {
        cartItems: cart.items.map((i) => ({ id: i.id, productId: i.productId, qty: i.qty })),
        ...details,
      };
      const res = await checkout(payload);
      if (res && res.receipt) {
        setReceipt(res.receipt);
        setShowCheckout(false);
        setCart({ items: [], total: 0 });
        showToast('Checkout successful — receipt created');
      }
    } catch (err) {
      if (err && err.code === 401) {
        alert('Session expired. Please login again.');
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setMode('login');
        return;
      }
      console.error('Checkout failed', err);
      alert(err?.message || 'Checkout failed');
    }
  }

  async function handleLogin(email, password) {
    try {
      const res = await login(email, password);
      if (res && res.token) {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        setUser(res.user);
        setMode('home');
        try {
          setCart(await getCart());
        } catch (e) {
          setCart({ items: [], total: 0 });
        }
        showToast('Logged in');
        return { success: true };
      } else {
        return { success: false, error: res && res.error ? res.error : 'Wrong email or password' };
      }
    } catch (err) {
      console.error('Login failed:', err);
      return { success: false, error: 'Unable to login right now. Try again later.' };
    }
  }

  async function handleSignup(name, email, password) {
    try {
      const res = await signup(name, email, password);
      if (res && res.token) {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        setUser(res.user);
        setMode('home');
        try {
          setCart(await getCart());
        } catch (e) {
          setCart({ items: [], total: 0 });
        }
        showToast('Account created');
      } else {
        alert(res.error || 'Signup failed');
      }
    } catch (err) {
      console.error('Signup failed', err);
      alert('Signup failed: ' + (err?.message || 'unknown error'));
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCart({ items: [], total: 0 });
    showToast('Logged out');
    setMode('home');
  }

  // view a single product (opens modal)
  function handleViewProduct(prod) {
    setSelectedProduct(prod);
  }

  // open profile page
  function openProfile() {
    setMode('profile');
  }

  // open admin (stub)
  function openAdmin() {
    setMode('admin');
  }

  return (
    <div className="app">

      <Navbar mode={mode} setMode={setMode} />  

      {/* Header component (shows user & cart summary) */}
      <Header
        user={user}
        onLogout={handleLogout}
        onShowOrders={() => setShowOrders(true)}
        cartCount={cart.items.reduce((s, i) => s + i.qty, 0)}
      />

      {/* top action bar: ensures Login/Signup are visible when not logged in */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '10px 24px' }}>
        {user ? (
          <>
            <button className="btn" onClick={openProfile}>
              Profile
            </button>
            <button className="btn outline" onClick={openAdmin}>
              Admin
            </button>
            <button className="btn outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
          </>
        )}
      </div>

      <main className="container">
        {mode === 'home' && (
          <>
            <div style={{ flex: 2 }}>
              <ProductFilter onFilter={(q) => setFilterQuery(q)} />
              <ProductsGrid
                products={products.filter(
                  (p) => !filterQuery || p.name.toLowerCase().includes(filterQuery.toLowerCase())
                )}
                onAdd={handleAdd}
                onView={handleViewProduct}
                formatPrice={formatPrice}
              />
            </div>

            <CartView
              cart={cart}
              onRemove={handleRemove}
              onUpdateQty={handleUpdateQty}
              onOpenCheckout={() => setShowCheckout(true)}
              formatPrice={formatPrice}
            />
          </>
        )}

        {mode === 'login' && <Login onLogin={handleLogin} onBack={() => setMode('home')} />}
        {mode === 'signup' && <Signup onSignup={handleSignup} onBack={() => setMode('home')} />}
        {mode === 'profile' && <Profile user={user} />}
        {mode === 'admin' && <AdminPanel />}
      </main>

      {/* checkout modal */}
      {showCheckout && (
        <CheckoutModal onClose={() => setShowCheckout(false)} onSubmit={handleCheckout} cartTotal={cart.total} />
      )}

      {/* receipt modal */}
      {receipt && (
        <div className="receipt-modal">
          <div className="receipt-card">
            <h3>Receipt</h3>
            <p>
              <strong>ID:</strong> {receipt.id}
            </p>
            <p>
              <strong>Total:</strong> {formatPrice(receipt.total)}
            </p>
            <p>
              <strong>Time:</strong> {new Date(receipt.timestamp).toLocaleString()}
            </p>
            <button
              className="btn"
              onClick={() => {
                setReceipt(null);
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* product details modal */}
      {selectedProduct && (
        <ProductDetails
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAdd={(id) => {
            handleAdd(id);
            setSelectedProduct(null);
          }}
          formatPrice={formatPrice}
        />
      )}

      {/* orders modal */}
      {showOrders && <OrderHistory orders={orders} onClose={() => setShowOrders(false)} />}

      {/* toast notifications */}
      <Toast msg={toast} onClose={() => setToast('')} />

    </div>
  );
}
