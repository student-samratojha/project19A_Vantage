const express = require("express");
require("dotenv").config();
const connectDB = require("./db/db");
const authRoutes = require("./routes/auth.routes");
const secureRoutes = require("./routes/secure.routes");
const postRoutes = require("./routes/post.routes");
const app = express();
const cookieParser = require("cookie-parser");
const path = require("path");

// Connect to MongoDB
connectDB();
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");
// Routes
app.use("/auth", authRoutes);
app.use("/posts", postRoutes);
app.use("/secure", secureRoutes);
app.get("/", (req, res) => {
  res.render("index");
});

// Error handling middleware
app.use((req, res, next) => {
  res.status(404).render('404');
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('500');
});

module.exports = app;
