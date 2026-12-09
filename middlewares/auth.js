var jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  var token = req.cookies.token || (req.headers.authorization || '').replace('Bearer ', '');

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); 
    next();
  } catch (err) {
  
    if (req.originalUrl.startsWith('/dashboard')) {
      return res.redirect('/');
    }
    res.status(401).json({ message: 'Authentification requise' });
  }
};