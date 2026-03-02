const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true, // fixed
    },
    email: {
      type: String,
      required: true, // fixed
      unique: true,
    },
    password: {
      type: String,
      required: true, // fixed
    },
    refreshToken: {
      type: String,
      required: true,
    },
  },
  { timestamps: true } // fixed
);

module.exports = mongoose.model("User", userSchema);
