var express = require('express');
var router = express.Router({ mergeParams: true });
var mongoose = require('mongoose');
var Catway = require('../models/catway');
var Reservation = require('../models/reservation');

async function verifierReservation(data, idExclu) {
  var numero = Number(data.catwayNumber);
  var catway = await Catway.findOne({ catwayNumber: numero });
  if (!catway) return 'Catway introuvable';

  var debut = new Date(data.startDate);
  var fin = new Date(data.endDate);
  if (isNaN(debut) || isNaN(fin)) return 'Dates invalides';
  if (fin <= debut) return 'La date de fin doit être après la date de début';

  var recherche = { catwayNumber: numero, startDate: { $lt: fin }, endDate: { $gt: debut } };
  if (idExclu) recherche._id = { $ne: idExclu };
  var conflit = await Reservation.findOne(recherche);
  if (conflit) return 'Ce catway est déjà réservé sur cette période';

  return null;
}

router.use(async function (req, res, next) {
  var existe = await Catway.exists({ catwayNumber: req.catwayNumber });
  if (!existe) {
    return res.status(404).json({ message: 'Catway introuvable' });
  }
  next();
});

router.get('/', async function (req, res) {
  var reservations = await Reservation.find({ catwayNumber: req.catwayNumber }).sort({ startDate: 1 });
  res.json(reservations);
});

router.get('/:idReservation', async function (req, res) {
  var id = req.params.idReservation;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Identifiant de réservation invalide' });
  }
  var reservation = await Reservation.findOne({ _id: id, catwayNumber: req.catwayNumber });
  if (!reservation) {
    return res.status(404).json({ message: 'Réservation introuvable' });
  }
  res.json(reservation);
});

router.post('/', async function (req, res) {
  var data = {
    catwayNumber: req.catwayNumber,
    clientName: req.body.clientName,
    boatName: req.body.boatName,
    startDate: req.body.startDate,
    endDate: req.body.endDate
  };

  var erreur = await verifierReservation(data);
  if (erreur) return res.status(400).json({ message: erreur });

  try {
    var reservation = await Reservation.create(data);
    res.status(201).json(reservation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put(['/', '/:idReservation'], async function (req, res) {
  var id = req.params.idReservation || req.body.idReservation;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Identifiant de réservation invalide' });
  }
  var reservation = await Reservation.findOne({ _id: id, catwayNumber: req.catwayNumber });
  if (!reservation) {
    return res.status(404).json({ message: 'Réservation introuvable' });
  }

  var data = {
    catwayNumber: req.body.catwayNumber || reservation.catwayNumber,
    clientName: req.body.clientName || reservation.clientName,
    boatName: req.body.boatName || reservation.boatName,
    startDate: req.body.startDate || reservation.startDate,
    endDate: req.body.endDate || reservation.endDate
  };

  var erreur = await verifierReservation(data, id);
  if (erreur) return res.status(400).json({ message: erreur });

  try {
    reservation.set(data);
    await reservation.save();
    res.json(reservation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:idReservation', async function (req, res) {
  var id = req.params.idReservation;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Identifiant de réservation invalide' });
  }
  var reservation = await Reservation.findOneAndDelete({ _id: id, catwayNumber: req.catwayNumber });
  if (!reservation) {
    return res.status(404).json({ message: 'Réservation introuvable' });
  }
  res.json({ message: 'Réservation supprimée' });
});

module.exports = router;
