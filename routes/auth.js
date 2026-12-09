var express = require('express');
var router = express.Router();
var bcrypt = require('bcryptjs');
var jwt = require('jsonwebtoken');
var User = require('../models/user');

//Connexion
router.post('/login', async function (req, res) {
  var email = (req.body.email || '').toLowerCase().trim();
  var password = req.body.password || '';
  var depuisFormulaire = req.is('urlencoded'); 

  var user = await User.findOne({ email: email });
  var motDePasseOk = user && await bcrypt.compare(password, user.password);

  if (!motDePasseOk) {
    if (depuisFormulaire) return res.redirect('/?error=1');
    return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
  }

  var token = jwt.sign(
    { id: user._id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.cookie('token', token, {
    httpOnly: true,                                   
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',    
    maxAge: 24 * 60 * 60 * 1000                       
  });

  if (depuisFormulaire) return res.redirect('/dashboard');
  res.json({ message: 'Connexion réussie', token: token });
});

//Deconnexion
router.get('/logout', function (req, res) {
  res.clearCookie('token');
  res.redirect('/');
});

module.exports = router;