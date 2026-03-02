const mongoos = require("mongoose");

const connectDB = async () => {
  try {
    mongoos.connect("mongodb://127.0.0.1:27017/auth", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB Connection Error:", err);
  }
};

module.exports = connectDB;
