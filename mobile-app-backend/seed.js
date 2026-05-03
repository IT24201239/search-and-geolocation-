const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Location = require('./models/Location');
const User = require('./models/User');
const Review = require('./models/Review');
const bcrypt = require('bcryptjs');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding...');

    // Clear existing data
    await Location.deleteMany({});
    await Review.deleteMany({});
    // await User.deleteMany({ role: 'vendor' });

    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // 1. Ensure Admin exists with location
    let admin = await User.findOne({ email: 'admin@example.com' });
    if (!admin) {
      admin = await User.create({
        name: 'App Admin',
        email: 'admin@example.com',
        password: hashedPassword,
        role: 'admin',
        geometry: { type: 'Point', coordinates: [54.3773, 24.4539] }
      });
    } else {
      admin.role = 'admin';
      admin.geometry = { type: 'Point', coordinates: [54.3773, 24.4539] };
      await admin.save();
    }

    // 2. Create more Vendors
    const vendors = [
      {
        name: 'Desert Safari Tours',
        email: 'safari@example.com',
        password: hashedPassword,
        role: 'vendor',
        geometry: { type: 'Point', coordinates: [54.4000, 24.4000] },
        bio: 'The best desert experience in Abu Dhabi.',
        languages: ['English', 'Arabic']
      },
      {
        name: 'City Guide Services',
        email: 'guide@example.com',
        password: hashedPassword,
        role: 'vendor',
        geometry: { type: 'Point', coordinates: [54.3500, 24.5000] },
        bio: 'Professional city tours and historical insights.',
        languages: ['English', 'French']
      }
    ];

    for (const v of vendors) {
      await User.findOneAndUpdate({ email: v.email }, v, { upsert: true, new: true });
    }

    // 3. Create Locations
    const locations = [
      {
        name: 'Grand Mosque',
        description: 'A stunning architectural masterpiece and a place of spiritual tranquility. Known for its intricate tile work and massive domes.',
        latitude: 24.4128,
        longitude: 54.4750,
        address: 'Sheikh Rashid Bin Saeed St, Abu Dhabi',
        geometry: { type: 'Point', coordinates: [54.4750, 24.4128] },
        userId: admin._id,
        photos: ['https://images.unsplash.com/photo-1548013146-72479768bbaa'],
        tags: ['landmark', 'culture', 'religion']
      },
      {
        name: 'Heritage Village',
        description: 'Experience the traditional desert way of life. This reconstructed village features workshops, a mosque, and a traditional souq.',
        latitude: 24.4756,
        longitude: 54.3228,
        address: 'Near Marina Mall, Abu Dhabi',
        geometry: { type: 'Point', coordinates: [54.3228, 24.4756] },
        userId: admin._id,
        photos: ['https://images.unsplash.com/photo-1512453979798-5ea266f8880c'],
        tags: ['museum', 'history', 'family']
      },
      {
        name: 'Lulu Island',
        description: 'A beautiful man-made island offering pristine beaches and scenic views of the city skyline.',
        latitude: 24.5021,
        longitude: 54.3541,
        address: 'Abu Dhabi Corniche',
        geometry: { type: 'Point', coordinates: [54.3541, 24.5021] },
        userId: admin._id,
        photos: ['https://images.unsplash.com/photo-1528127269322-539801943592'],
        tags: ['beach', 'nature', 'scenic']
      }
    ];

    await Location.insertMany(locations);
    console.log('Successfully seeded real locations and vendors!');

    process.exit();
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedData();
