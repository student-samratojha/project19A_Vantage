const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    isDeleted: { type: Boolean, default: false },
    password: { type: String, required: true },
    bio: { type: String, default: "" },
    education: { type: String, default: "" },
    college: { type: String, default: "" },
    coverImage: { type: String, default: null },
    profilePic: { type: String, default: null },
    skills: [{ type: String }],
    refreshToken: String,
  },
  { timestamps: true },
);
module.exports = mongoose.model("User", userSchema);
