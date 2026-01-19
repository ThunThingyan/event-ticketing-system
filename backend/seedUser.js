

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User'); 

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  const hashedPassword = await bcrypt.hash('123456', 10);

  const user = new User({
    name: 'Test User',
    email: 'test@example.com',
    password: hashedPassword,
    role: 'user',
  });

  await User.deleteOne({ email: 'test@example.com' });
  await user.save();

  console.log('✅ Test user created: test@example.com / 123456');
  mongoose.disconnect();
};

seed();
