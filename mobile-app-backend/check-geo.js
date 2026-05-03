const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    const users = await User.find({});
    for (const user of users) {
      console.log(`User: ${user.email}, Geometry: ${JSON.stringify(user.geometry)}`);
    }
    process.exit(0);
  });
