const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const secretKey = "your_super_secret_key";

const app = express();
const port = 3000;

app.use(express.json());

mongoose
  .connect("mongodb://127.0.0.1:27017/auth")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("Error connection:", err));

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  age: Number,
});

const User = mongoose.model("User", userSchema);

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (token == null) return res.sendStatus(401);

  jwt.verify(token, secretKey, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

app.post("/users", async (req, res) => {
  console.log(req.body);
  try {
    const user = new User(req.body);

    await user.save();
    res.send(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Data
app.get("/users", async (req, res) => {
  const users = await User.find();
  res.json(users);
});

//get by id
app.get("/users/:id", async (req, res) => {
  const user = await User.findById(req.params.id);
  res.json(user);
});

//PUT
app.put("/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//Delete
app.delete("/users/:id", authenticateToken, async (req, res) => {
  const user = await User.findOneAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ message: "User deleted successfully", user });
});

app.listen(port, () =>
  console.log(`Server running on http://localhost:${port}`)
);
