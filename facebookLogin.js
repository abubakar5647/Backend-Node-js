const express = require("express");
const passport = require("passport");
const session = require("express-session");
const dotenv = require("dotenv");
require("./facebookLogin/facebook");

const app = express();
const port = 3000;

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
  res.send('<a href="/auth/facebook">Login with Facebook</a>');
});

app.get("/auth/facebook", passport.authenticate("facebook"));

app.get(
  "/auth/facebook/callback",
  passport.authenticate("facebook", {
    failureRedirect: "/",
    successRedirect: "/profile",
  })
);

app.get("/profile", (req, res) => {
  if (!req.isAuthenticated()) return res.redirect("/");
  console.log("user====>>>>>", req.user);
  res.send(`<h1>Welcome ${req.user.displayName}</h1>
    <a href="/logout">Logout</a>`);
});

app.get("/logout", (req, res) => {
  req.logout(() => {
    res.redirect("/");
  });
});

app.listen(port, () =>
  console.log(`Server running on http://localhost:${port}`)
);
