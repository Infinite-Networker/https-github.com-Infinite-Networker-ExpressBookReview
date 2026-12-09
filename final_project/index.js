const express = require('express');
const session = require('express-session');
const jwt = require('jsonwebtoken');

const general = require('./router/general.js').general;
const authenticated = require('./router/auth_users.js').authenticated;

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'fingerprint_customer',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }
  })
);

// JWT protection for the customer (authenticated) routes
app.use('/customer', function auth(req, res, next) {
  const authorization = req.session.authorization;

  if (!authorization || !authorization.accessToken) {
    return res.status(401).json({ message: 'User not logged in' });
  }

  jwt.verify(authorization.accessToken, process.env.JWT_SECRET || 'access', (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'User not authenticated' });
    }
    req.user = decoded.data;
    return next();
  });
});

app.use('/', general);
app.use('/customer', authenticated);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

module.exports = app;
