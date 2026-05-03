// Backend server entry point
const mongoose = require("mongoose");
const dotenv   = require("dotenv");
const buildApp = require("./app");

dotenv.config();

if (process.env.NODE_ENV !== "production") {
  mongoose.set("debug", true);
}

if (!process.env.MONGO_URI) {
  console.error("MONGO_URI is not set. Create .env from .env.example and add your MongoDB URI.");
  process.exit(1);
}

const app = buildApp();

mongoose.connect(process.env.MONGO_URI, { retryWrites: true, w: "majority" })
  .then(async () => {
    console.log("MongoDB Connected Successfully");
    const User     = require("./models/User");
    const Location = require("./models/Location");
    await User.createIndexes().then(() => console.log("User Indexes Synced")).catch(err => console.error("User Index Error:", err));
    await Location.createIndexes().then(() => console.log("Location Indexes Synced")).catch(err => console.error("Location Index Error:", err));
  })
  .catch(err => {
    console.error("MongoDB Connection Error:", err.message);
  });

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
