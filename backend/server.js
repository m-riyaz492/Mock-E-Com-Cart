const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { connect, mongoose } = require('./db');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const productSchema = new mongoose.Schema({ id: String, name: String, price: Number, image: String });
const userSchema = new mongoose.Schema({ id: String, name: String, email: { type: String, unique: true }, passwordHash: String, token: String });
const cartSchema = new mongoose.Schema({ id: String, userToken: String, productId: String, qty: Number });

const Product = mongoose.model('Product', productSchema);
const User = mongoose.model('User', userSchema);
const Cart = mongoose.model('Cart', cartSchema);

connect().catch(err => { console.error('DB connect error', err); process.exit(1); });

app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find({}, { _id:0, __v:0 }).lean();
    res.json(products);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'name, email, password required' });
    const hash = await bcrypt.hash(password, 8);
    const id = uuidv4();
    const token = uuidv4();
    const user = new User({ id, name, email, passwordHash: hash, token });
    await user.save();
    res.json({ token, user: { id, name, email } });
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ error: 'email already exists' });
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });
    const user = await User.findOne({ email }).lean();
    if (!user) return res.status(400).json({ error: 'invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ error: 'invalid credentials' });
    const token = uuidv4();
    await User.updateOne({ id: user.id }, { $set: { token } });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

async function authMiddleware(req, res, next) {
  const auth = req.headers['authorization'];
  if (!auth) return res.status(401).json({ error: 'Authorization required' });
  const parts = auth.split(' ');
  if (parts.length !== 2) return res.status(401).json({ error: 'Bad auth header' });
  const token = parts[1];
  try {
    const user = await User.findOne({ token }).lean();
    if (!user) return res.status(401).json({ error: 'Invalid token' });
    req.user = user; req.userToken = token; next();
  } catch (e) { res.status(500).json({ error: e.message }); }
}

app.post('/api/cart', authMiddleware, async (req, res) => {
  try {
    const { productId, qty } = req.body;
    if (!productId || typeof qty !== 'number') return res.status(400).json({ error: 'productId and qty required' });
    const id = uuidv4();
    const item = new Cart({ id, userToken: req.userToken, productId, qty });
    await item.save();
    res.status(201).json({ id, productId, qty });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/cart/:id', authMiddleware, async (req, res) => {
  try {
    const id = req.params.id; const { qty } = req.body;
    if (typeof qty !== 'number') return res.status(400).json({ error: 'qty required' });
    const result = await Cart.updateOne({ id, userToken: req.userToken }, { $set: { qty } });
    if (result.matchedCount === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ id, qty });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/cart/:id', authMiddleware, async (req, res) => {
  try {
    const id = req.params.id;
    const result = await Cart.deleteOne({ id, userToken: req.userToken });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ deleted: id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/cart', authMiddleware, async (req, res) => {
  try {
    const items = await Cart.find({ userToken: req.userToken }).lean();
    const productIds = items.map(i => i.productId);
    const products = await Product.find({ id: { $in: productIds } }).lean();
    const productMap = {}; for (const p of products) productMap[p.id] = p;
    const detailed = items.map(i => ({ id: i.id, productId: i.productId, qty: i.qty, name: productMap[i.productId] ? productMap[i.productId].name : 'Unknown', price: productMap[i.productId] ? productMap[i.productId].price : 0, image: productMap[i.productId] ? productMap[i.productId].image : null }));
    const total = detailed.reduce((s, it) => s + it.price * it.qty, 0);
    res.json({ items: detailed, total });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/checkout', authMiddleware, async (req, res) => {
  try {
    const { cartItems, name, email, payment } = req.body;
    if (!cartItems || !Array.isArray(cartItems)) return res.status(400).json({ error: 'cartItems required' });
    const productIds = cartItems.map(i => i.productId);
    if (productIds.length === 0) return res.status(400).json({ error: 'cartItems cannot be empty' });
    const products = await Product.find({ id: { $in: productIds } }).lean();
    const priceMap = {}; for (const p of products) priceMap[p.id] = p.price;
    let total = 0; for (const ci of cartItems) { const p = priceMap[ci.productId] || 0; total += p * (ci.qty || 0); }
    const receipt = { id: uuidv4(), total, timestamp: new Date().toISOString(), name: name || null, email: email || null, payment: payment || null, userId: req.user.id };
    await Cart.deleteMany({ userToken: req.userToken });
    res.json({ receipt });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Backend listening on', PORT));
