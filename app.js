const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const userRoutes = require("./routes/useRoutes");

dotenv.config();
const app = express();
const port = 3000;

app.use(express.json());

connectDB();

// Routes
app.use("/users", userRoutes);

app.listen(port, () =>
  console.log(`Server running on http://localhost:${port}`)
);
