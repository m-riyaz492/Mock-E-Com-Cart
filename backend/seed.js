const { connect, mongoose } = require('./db');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const productSchema = new mongoose.Schema({ id: String, name: String, price: Number, image: String });
const userSchema = new mongoose.Schema({ id: String, name: String, email: { type: String, unique: true }, passwordHash: String, token: String });
const cartSchema = new mongoose.Schema({ id: String, userToken: String, productId: String, qty: Number });

const Product = mongoose.model('Product', productSchema);
const User = mongoose.model('User', userSchema);
const Cart = mongoose.model('Cart', cartSchema);

async function seed() {
  await connect();
  await Product.deleteMany({});
  await User.deleteMany({});
  await Cart.deleteMany({});

  const products = [
    { id: 'p1', name: 'Vintage Tee', price: 2499, image: '/images/p1.png' },
    { id: 'p2', name: 'Sneaker Lite', price: 4999, image: '/images/p2.png' },
    { id: 'p3', name: 'Leather Wallet', price: 1999, image: '/images/p3.png' },
    { id: 'p4', name: 'Sunglasses', price: 1299, image: '/images/p4.png' },
    { id: 'p5', name: 'Denim Jacket', price: 7999, image: '/images/p5.png' }
  ];
  await Product.insertMany(products);

  const demoPassword = await bcrypt.hash('password123', 8);
  const demoUser = { id: 'u1', name: 'Demo User', email: 'demo@vibe.com', passwordHash: demoPassword, token: null };
  await User.create(demoUser);

  console.log('Seeded MongoDB with products and demo user (demo@vibe.com / password123)');
  mongoose.connection.close();
}
seed().catch(err => { console.error(err); process.exit(1); });
