const router = require("express").Router();
const postController = require("../controllers/post.controller");
// 👇 middleware import
const {
  authMiddleware,
  isAdmin,
  isUser,
} = require("../middleware/auth.middleware");
/* ================= PUBLIC PROTECTED ROUTES ================= */
router.get("/", authMiddleware, postController.getAllPosts);
/* ================= PROTECTED ROUTES ================= */
router.get(
  "/create",
  authMiddleware,
  isUser,
  postController.getCreatePost,
);
router.get("/:id", authMiddleware, postController.getPostById);
router.post(
  "/create",
  authMiddleware,
  isUser,
  postController.postCreatePost,
);
router.post(
  "/comment",
  authMiddleware,
  isUser,
  postController.postAddComment,
);
router.post(
  "/like",
  authMiddleware,
  isUser,
  postController.toggoleLikePost,
);
router.post("/delete", authMiddleware, postController.postDeletePost);
module.exports = router;
