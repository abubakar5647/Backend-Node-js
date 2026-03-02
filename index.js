const express = require("express");
const mongoose = require("mongoose");

const app = express();
const port = 3000;

mongoose
  .connect("mongodb://127.0.0.1:27017/testing")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("Error connection:", err));

const movieSchema = new mongoose.Schema({
  name: String,
  shape: String,
});

const Movie = mongoose.model("Movie", movieSchema);

async function insertDoc() {
  const doc = new Movie({ name: "Neapolitan pizza", shape: "round" });
  const result = await doc.save();
  console.log("Document inserted:", result);
}

insertDoc();

// const userData = [
//   { name: "abubakar", age: 19, email: "abubakr@gmail.com" },
//   { name: "test", age: 79, email: "tes@gmail.com" },
//   { name: "josaf", age: 39, email: "josaf@gmail.com" },
// ];

// app.get("/getData", (req, res) => {
//   res.setHeader("Content-Type", "Application/json");
//   res.send(JSON.stringify(userData));
//   res.end;
// });

// app.post("/postData", (req, res) => {
//   res.send("req send");
// });

// app.put("/updateData", (req, res) => {
//   res.send("Got a UpdateData request at /user");
// });

// app.delete("/deleteUser", (req, res) => {
//   res.send("Got a DELETE request at /user");
// });

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
