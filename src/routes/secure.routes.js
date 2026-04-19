const router = require("express").Router();
const secureController = require("../controllers/secure.controller");
// 👇 middleware import
const {
  authMiddleware,
  isAdmin,
  isUser,
} = require("../middleware/auth.middleware");

/* ================= PROTECTED ROUTES ================= */
router.get("/admin", authMiddleware, isAdmin, secureController.getAdminDashboard);
router.post("/delete", authMiddleware, isAdmin, secureController.deleteUser);
router.get("/user", authMiddleware, isUser, secureController.getUserDashboard);
router.post("/restore", authMiddleware, isAdmin, secureController.restoreUser);
router.get("/edit", authMiddleware, isUser, secureController.editUser);
router.post("/edit", authMiddleware, isUser, secureController.postEditUser);

module.exports = router;
