const postModel = require("../db/models/post.model");
const commentModel = require("../db/models/comment.model");
const userModel = require("../db/models/user.model");
const auditModel = require("../db/models/audit.model");
async function auditLog(action, req, user) {
  try {
    await auditModel.create({
      action,
      user: user?._id || req.user._id || null,
      route: req.originalUrl,
      method: req.method,
      ip: req.ip,
      userAgent: req.get("User-Agent"),
    });
  } catch (err) {
    console.log(err);
  }
}
// ==================GET ALL POSTS ================= */
async function getAllPosts(req, res) {
  try {
    const posts = await postModel
      .find({ isDeleted: false })
      .populate("author", "name email")
      .sort({ createdAt: -1 });
    await auditLog("Accessed All Posts", req, req.user);
    res.render("allPosts", { posts, user: req.user });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
}

async function getPostById(req, res) {
  try {
    const post = await postModel
      .findById(req.params.id)
      .populate("author", "name email")
      .populate({
        path: "comments",
        populate: {
          path: "user",
          select: "name email",
        },
      });
    if (!post || post.isDeleted) {
      await auditLog("Failed Post Access - Post Not Found", req, req.user);
      return res.status(404).send("Post not found");
    }
    const user = await userModel.findById(req.user.id).select("-password");
    await auditLog("Accessed Post Details", req, req.user);
    res.render("postDetails", { post, user });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
}

/* ================= CREATE POST ================= */
async function getCreatePost(req, res) {
  try {
    const user = await userModel.findById(req.user.id).select("-password");
    await auditLog("Accessed Create Post Page", req, req.user);
    res.render("createPost", { user });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
}

async function postCreatePost(req, res) {
  try {
    const { title, content,image } = req.body;

    if (!title || !content) {
      await auditLog("Failed Post Creation - Missing Fields", req, req.user);
      return res.status(400).send("Title and content are required");
    }
    const newPost = await postModel.create({
      title,
      content,
      image,
      author: req.user.id,
    });

    await auditLog("Successful Post Creation", req);
    res.redirect("/secure/user?postCreated=true");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
}

/* ================= ADD COMMENT ================= */
async function postAddComment(req, res) {
  try {
    const { postId, comment } = req.body;
    if (!comment) {
      await auditLog(
        "Failed Comment Creation - Missing Comment",
        req,
        req.user,
      );
      return res.status(400).send("Comment cannot be empty");
    }
    const post = await postModel.findById(postId);
    if (!post) {
      await auditLog("Failed Comment Creation - Post Not Found", req, req.user);
      return res.status(404).send("Post not found");
    }
    const newComment = await commentModel.create({
      content: comment,
      user: req.user.id,
      post: postId,
    });
    post.comments.push(newComment._id);
    await post.save();
    await auditLog("Successful Comment Creation", req);
    res.redirect("/secure/user?commentAdded=true");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
}

// =========================Delete Post =========================/
async function postDeletePost(req, res) {
  try {
    const { postId } = req.body;
    const post = await postModel.findById(postId);
    if (!post) {
      await auditLog("Failed Post Deletion - Post Not Found", req, req.user);
      return res.status(404).send("Post not found");
    }
    if (post.author.toString() !== req.user.id && req.user.role !== "admin") {
      await auditLog("Failed Post Deletion - Unauthorized", req, req.user);
      return res.status(403).send("You can only delete your own posts");
    }
    post.isDeleted = true;
    await post.save();
    await auditLog("Successful Post Deletion", req);
    res.redirect(`/secure/${req.user.role}?postDeleted=true`);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
}
// =======================LIKE POST =========================
async function toggoleLikePost(req, res) {
  try {
    const { postId } = req.body;
    const post = await postModel.findById(postId);
    if (!post) {
      await auditLog("Failed Post Like - Post Not Found", req, req.user);
      return res.status(404).send("Post not found");
    }
    if (post.likes.includes(req.user.id)) {
      post.likes.pull(req.user.id);
      await post.save();
      await auditLog("Successful Post Unlike", req);
      return res.redirect(`/posts/${postId}?postUnliked=true`);
    } else {
      post.likes.push(req.user.id);
      await post.save();
      await auditLog("Successful Post Like", req);
      return res.redirect(`/posts/${postId}?postLiked=true`);
    }
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
}
module.exports = {
  getAllPosts,
  getPostById,
  getCreatePost,
  postCreatePost,
  postAddComment,
  toggoleLikePost,
  postDeletePost,
};
