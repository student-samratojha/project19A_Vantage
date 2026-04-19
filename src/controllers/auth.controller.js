const User = require("../db/models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const auditModel = require("../db/models/audit.model");

/* ================= AUDIT LOG ================= */
async function auditLog(action, req, user = null) {
  try {
    await auditModel.create({
      action,
      user: user?._id || null,
      route: req.originalUrl,
      method: req.method,
      ip: req.ip,
      userAgent: req.get("User-Agent"),
    });
  } catch (err) {
    console.log("Audit Error:", err);
  }
}

/* ================= TOKEN HELPERS ================= */

function generateAccessToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "15m" },
  );
}

function generateRefreshToken(user) {
  return jwt.sign({ id: user._id }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: "7d",
  });
}

/* ================= REGISTER ================= */

exports.getRegister = (req, res) => {
  res.render("register");
};

exports.postRegister = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      await auditLog("Failed Registration - User Exists", req, userExists);
      return res.status(400).send("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      email,
      password: hashedPassword,
      name,
      refreshToken: null,
    });

    await auditLog("Successful Registration", req, { email });

    res.redirect("/auth/login?register=true");
  } catch (err) {
    console.log(err);
    res.status(500).send("Register error");
  }
};

/* ================= LOGIN ================= */

exports.getLogin = (req, res) => {
  res.render("login");
};

exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      await auditLog("Login Failed - User Not Found", req, { email });
      return res.status(400).send("User not found");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      await auditLog("Login Failed - Wrong Password", req, user);
      return res.status(400).send("Wrong password");
    }

    // 🔥 Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // 🔥 Save refresh token in DB
    user.refreshToken = refreshToken;
    await user.save();

    // 🔥 Cookies
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    await auditLog("Successful Login", req, user);

    res.redirect(`/secure/${user.role}?welcome=${user.role}`);
  } catch (err) {
    console.log(err);
    res.status(500).send("Login error");
  }
};

/* ================= REFRESH TOKEN ================= */

exports.refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (!token) {
      return res.status(401).send("No refresh token");
    }

    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);

    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== token) {
      return res.status(403).send("Invalid refresh token");
    }

    // 🔥 new access token
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    user.refreshToken = newRefreshToken;
    await user.save();

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 60 * 60 * 1000,
    });

    return res.json({ message: "Token refreshed" });
  } catch (err) {
    console.log(err);
    return res.status(403).send("Refresh token error");
  }
};

/* ================= LOGOUT ================= */

exports.logout = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (token) {
      const user = await User.findOne({ refreshToken: token });
      if (user) {
        user.refreshToken = null;
        await user.save();
      }
    }

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    await auditLog("Logout", req, req.user || null);

    res.redirect("/auth/login");
  } catch (err) {
    console.log(err);
    res.status(500).send("Logout error");
  }
};
