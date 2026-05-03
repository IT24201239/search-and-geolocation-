// Like authMiddleware but never blocks. If a valid Bearer token is present,
// req.userId/req.userRole are set; otherwise they're undefined.
const jwt = require("jsonwebtoken");

module.exports = (req, _res, next) => {
  const auth = req.headers.authorization || req.headers.Authorization;
  if (auth && auth.startsWith("Bearer ")) {
    try {
      const decoded = jwt.verify(auth.split(" ")[1], process.env.JWT_SECRET);
      req.userId = decoded.id;
      req.userRole = decoded.role;
    } catch (_e) { /* ignore — leave anonymous */ }
  }
  next();
};
