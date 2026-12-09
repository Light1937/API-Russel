var express = require('express');
var router = express.Router();
var User = require('../models/user');
var auth = require('../middlewares/auth');

router.use(auth);

router.get('/', async function (req, res) {
  var users = await User.find().sort({ username: 1 });
  res.json(users);
});

router.get('/:email', async function (req, res) {
  var user = await User.findOne({ email: req.params.email.toLowerCase() });
  if (!user) {
    return res.status(404).json({ message: 'Utilisateur introuvable' });
  }
  res.json(user);
});

router.post('/', async function (req, res) {
  try {
    var user = await User.create({
      username: req.body.username,
      email: req.body.email,
      password: req.body.password
    });
    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Cette adresse email est déjà utilisée' });
    }
    res.status(400).json({ message: err.message });
  }
});

router.put('/:email', async function (req, res) {
  var user = await User.findOne({ email: req.params.email.toLowerCase() });
  if (!user) {
    return res.status(404).json({ message: 'Utilisateur introuvable' });
  }

  if (req.body.username) user.username = req.body.username;
  if (req.body.email) user.email = req.body.email;
  if (req.body.password) user.password = req.body.password;

  try {
    await user.save();
    res.json(user);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Cette adresse email est déjà utilisée' });
    }
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:email', async function (req, res) {
  var email = req.params.email.toLowerCase();
  if (email === req.user.email) {
    return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte' });
  }
  var user = await User.findOneAndDelete({ email: email });
  if (!user) {
    return res.status(404).json({ message: 'Utilisateur introuvable' });
  }
  res.json({ message: 'Utilisateur ' + email + ' supprimé' });
});

module.exports = router;
