const mongoose = require('mongoose');
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mock-ecom';
mongoose.set('strictQuery', false);
async function connect() {
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB:', uri);
}
module.exports = { connect, mongoose };
