var express = require('express');
var router = express.Router();
var auth = require('../middlewares/auth');
var Reservation = require('../models/reservation');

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

module.exports = router;