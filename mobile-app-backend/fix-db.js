const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');

    // Find users with missing coordinates
    const users = await User.find({
      $or: [
        { 'geometry.coordinates': { $exists: false } },
        { 'geometry.coordinates': { $size: 0 } },
        { 'geometry.coordinates': null }
      ]
    });

    console.log(`Found ${users.length} users with missing coordinates`);

    for (const user of users) {
      // If we want to remove it completely, we should use collection.updateOne
      // because Mongoose will keep adding the default 'Point' type.
      await User.collection.updateOne(
        { _id: user._id },
        { $unset: { geometry: 1 } }
      );
      console.log(`Unset geometry for: ${user.email}`);
    }

    console.log('Database cleanup complete');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
