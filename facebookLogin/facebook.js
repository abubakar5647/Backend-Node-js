const passport = require("passport");
const FacebookStrategy = require("passport-facebook").Strategy;

passport.use(
  new FacebookStrategy(
    {
      clientID: "1948289372616113",
      clientSecret: "b6b68e303ce010de85fc13c46653cee0",
      callbackURL: "http://localhost:3000/auth/facebook/callback",
      enableProof: false,
    },
    function (accessToken, refreshToken, profile, done) {
      return done(null, profile);
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});
