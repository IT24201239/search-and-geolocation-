const request = require("supertest");

async function registerAndLogin(app, role = "tourist", email) {
  const e = email || `${role}-${Date.now()}-${Math.random().toString(36).slice(2,8)}@example.com`;
  const reg = await request(app).post("/api/users/register").send({
    name: role,
    email: e,
    password: "pw12345",
    role,
    businessName: role === "vendor" ? "Test Biz" : undefined,
  });
  return { token: reg.body.token, user: reg.body.user };
}

async function makeAdmin(app) {
  const User = require("../models/User");
  const bcrypt = require("bcryptjs");
  const jwt = require("jsonwebtoken");
  const admin = await User.create({
    name: "Admin",
    email: `admin-${Date.now()}@example.com`,
    password: await bcrypt.hash("pw12345", 10),
    role: "admin",
  });
  const token = jwt.sign(
    { id: admin._id, role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );
  return { token, user: admin };
}

module.exports = { registerAndLogin, makeAdmin };
