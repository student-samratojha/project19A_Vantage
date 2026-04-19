const userModel = require("../db/models/user.model");
const auditModel = require("../db/models/audit.model");

// TEMP audit helper (better to move to utils file)
async function auditLog(action, req, user) {
  try {
    await auditModel.create({
      action,
      user: user?._id ||req.user._id|| null,
      route: req.originalUrl,
      method: req.method,
      ip: req.ip,
      userAgent: req.get("User-Agent"),
    });
  } catch (err) {
    console.log(err);
  }
}

/* ================= ADMIN DASHBOARD ================= */
async function getAdminDashboard(req, res) {
  try {
    const admin = await userModel.findById(req.user.id).select("-password");
    const users = await userModel
      .find({ isDeleted: false })
      .select("-password");
const audits = await auditModel.find().populate("user", "email name").sort({ createdAt: -1 }).limit(20);
    await auditLog("Accessed Admin Dashboard", req);
    res.render("adminDashboard", { users, audits,admin });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
}

/* ================= DELETE USER (SOFT DELETE) ================= */
async function deleteUser(req, res) {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).send("User ID required");
    }

    const user = await userModel.findById(userId);

    if (!user || user.isDeleted) {
      await auditLog("Failed User Deletion - Not Found", req, req.user);
      return res.status(404).send("User not found");
    }

    user.isDeleted = true;
    await user.save();

    await auditLog("Successful User Deletion", req, req.user);

    res.redirect("/secure/admin");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
}

/* ================= USER DASHBOARD ================= */
async function getUserDashboard(req, res) {
  try {
    const user = await userModel.findById(req.user.id).select("-password");
    await auditLog("Accessed User Dashboard", req, req.user);

    res.render("userDashboard", { 
      user, 
      postCreated: req.query.postCreated === 'true',
      userEdited: req.query.userEdited === 'true'
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
}

/* ================= RESTORE USER ================= */
async function restoreUser(req, res) {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).send("User ID required");
    }

    const user = await userModel.findById(userId);

    if (!user || !user.isDeleted) {
      await auditLog("Failed User Restoration - Not Found", req, req.user);
      return res.status(404).send("User not found");
    }

    user.isDeleted = false;
    await user.save();

    await auditLog("Successful User Restoration", req, req.user);

    res.redirect("/secure/admin");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
}

// ==================EDIT USER================= */

async function editUser(req, res) {
  try {
    const user = await userModel.findById(req.user.id).select("-password");
    res.render("editUser",{user});
    }
    catch (err) {
      console.error(err);
      res.status(500).send("Server error");
    }
    }
async function postEditUser(req, res) {
  try {
    const { name, id,bio,profilePic,skills,coverImage,education,college } = req.body;
    const user = await userModel.findById(id);
    if (!user) {
      return res.status(404).send("User not found");
    }
    user.name = name || user.name;
    user.bio = bio || user.bio;
    user.skills = skills ? skills.split(",").map(s => s.trim()) : user.skills;
    user.profilePic = profilePic || user.profilePic;
    user.coverImage = coverImage || user.coverImage;
    user.education = education || user.education;
    user.college = college || user.college;
    await user.save();
    await auditLog("Successful User Edit", req, req.user);
    res.redirect(`/secure/${req.user.role}?userEdited=true`);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
}
module.exports = {
  getAdminDashboard,
  deleteUser,
  restoreUser,
  getUserDashboard,
  editUser,
  postEditUser,
};