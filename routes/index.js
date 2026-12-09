var express = require('express');
var router = express.Router();
var auth = require('../middlewares/auth');
var Catway = require('../models/catway');
var Reservation = require('../models/reservation');
var User = require('../models/user');

router.get('/', function (req, res) {
  res.render('index', { error: req.query.error });
});

router.get('/dashboard', auth, async function (req, res) {
  var maintenant = new Date();
  var reservations = await Reservation.find({
    startDate: { $lte: maintenant },
    endDate: { $gte: maintenant }
  }).sort({ catwayNumber: 1 });

  res.render('dashboard', {
    title: 'Tableau de bord',
    user: req.user,
    today: maintenant.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    reservations: reservations
  });
});

router.get('/dashboard/catways', auth, async function (req, res) {
  var catways = await Catway.find().sort({ catwayNumber: 1 });
  res.render('catways', { title: 'Catways', catways: catways });
});

router.get('/dashboard/reservations', auth, async function (req, res) {
  var reservations = await Reservation.find().sort({ startDate: -1 });
  var catways = await Catway.find().sort({ catwayNumber: 1 });
  res.render('reservations', {
    title: 'Réservations',
    reservations: reservations,
    catways: catways,
    maintenant: new Date()
  });
});

router.get('/dashboard/users', auth, async function (req, res) {
  var users = await User.find().sort({ username: 1 });
  res.render('users', { title: 'Utilisateurs', users: users, currentUser: req.user });
});

module.exports = router;