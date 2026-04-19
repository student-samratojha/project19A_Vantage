const router = require("express").Router();
const authController = require("../controllers/auth.controller");

// 👇 middleware import
const { authMiddleware, isAdmin } = require("../middleware/auth.middleware");

/* ================= PUBLIC ROUTES ================= */

// REGISTER
router.get("/register", authController.getRegister);
router.post("/register", authController.postRegister);

// LOGIN
router.get("/login", authController.getLogin);
router.post("/login", authController.postLogin);

/* ================= PROTECTED ROUTES ================= */

// REFRESH TOKEN (user must be logged in)
router.post("/refresh-token", authMiddleware, authController.refreshToken);

// LOGOUT (only logged-in users)
router.post("/logout", authMiddleware, authController.logout);

module.exports = router;
