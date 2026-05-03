// Express app factory — used by server.js (production) and tests (no listen).
const express = require("express");
const cors = require("cors");

function buildApp() {
  const app = express();

  app.use(express.json({ limit: "20mb" }));
  app.use(cors());

  if (process.env.NODE_ENV !== "test") {
    app.use((req, _res, next) => {
      console.log(`${req.method} ${req.url}`);
      next();
    });
  }

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  app.use("/api/users",         require("./routes/userRoutes"));
  app.use("/api/reviews",       require("./routes/reviewRoutes"));
  app.use("/api/location",      require("./routes/locationRoutes"));
  app.use("/api/feedback",      require("./routes/feedbackRoutes"));
  app.use("/api/services",      require("./routes/serviceRoutes"));
  app.use("/api/bookings",      require("./routes/bookingRoutes"));
  app.use("/api/notifications", require("./routes/notificationRoutes"));
  app.use("/api/payments",      require("./routes/paymentRoutes"));

  return app;
}

module.exports = buildApp;
