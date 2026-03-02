const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const secretKey = process.env.JWT_SECRET || "your_super_secret_key";
const refreshSecret = process.env.REFRESH_SECRET || "your_refresh_secret_key";

const generateAccessToken = (user) => {
  return jwt.sign({ id: user._id, email: user.email }, secretKey, {
    expiresIn: "15m",
  });
};

// Generate refresh token
const generateRefreshToken = (user) => {
  return jwt.sign({ id: user._id, email: user.email }, refreshSecret, {
    expiresIn: "7d",
  });
};

const registerUser = async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 6);

    const user = new User({
      name: req.body.name,
      email: req.body.email,
      password: hashedPassword,
    });

    const savedUser = await user.save();
    res.json(savedUser);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

const loginUser = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return res.status(401).json({ message: "Invalid email" });
  }
  try {
    const match = await bcrypt.compare(req.body.password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token in DB
    user.refreshToken = refreshToken;
    await user.save();

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};

const refreshToken = async (req, res) => {
  const { token } = req.body;

  const user = await User.findOne({ token });
  if (!user) return res.status(403).json({ message: "Invalid refresh token" });

  jwt.verify(token, refreshSecret, (err, decoded) => {
    if (err)
      return res.status(403).json({ message: "Token expired or invalid" });

    const accessToken = generateAccessToken(user);
    res.json({ accessToken });
  });
};

// Logout
const logoutUser = async (req, res) => {
  const { token } = req.body;
  const user = await User.findOne({ refreshToken: token });
  if (!user) return res.status(403).json({ message: "Invalid token" });

  user.refreshToken = null;
  await user.save();

  res.json({ message: "Logged out successfully" });
};

module.exports = { registerUser, loginUser, refreshToken, logoutUser };
