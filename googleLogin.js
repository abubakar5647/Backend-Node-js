const express = require("express");
const passport = require("passport");
const session = require("express-session");
const dotenv = require("dotenv");
require("./auth/google");

dotenv.config();
const app = express();
const port = 3000;

app.use(express.json());

app.use(
  session({
    secret: "your_secret_key",
    resave: false,
    saveUninitialized: false,
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.get("/", (req, res) => {
  res.send('<a href="/auth/google">Login with google</a>');
});

app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/",
    successRedirect: "/profile",
  })
);

app.get("/profile", (req, res) => {
  if (!req.isAuthenticated()) return res.redirect("/");
  console.log("res=======>>>>", req.user);
  res.send(`<h1>Welcome ${req.user.displayName}</h1> 
    <a href="/logout">Logout</a>
    `);
});

app.get("/logout", (req, res) => {
  req.logOut(() => {
    res.redirect("/");
  });
});

app.listen(port, () =>
  console.log(`Server running on http://localhost:${port}`)
);
