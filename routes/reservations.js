var express = require('express');
var router = express.Router({ mergeParams: true });
var mongoose = require('mongoose');
var Catway = require('../models/catway');
var Reservation = require('../models/reservation');

//Règles de contrôle d'une réservation
async function verifierReservation(data, idExclu) {
  var numero = Number(data.catwayNumber);
  var catway = await Catway.findOne({ catwayNumber: numero });
  if (!catway) return 'Catway introuvable';

  var debut = new Date(data.startDate);
  var fin = new Date(data.endDate);
  if (isNaN(debut) || isNaN(fin)) return 'Dates invalides';
  if (fin <= debut) return 'La date de fin doit être après la date de début';

  //Pas de chevauchement avec une autre réservation du même catway
  var recherche = { catwayNumber: numero, startDate: { $lt: fin }, endDate: { $gt: debut } };
  if (idExclu) recherche._id = { $ne: idExclu };
  var conflit = await Reservation.findOne(recherche);
  if (conflit) return 'Ce catway est déjà réservé sur cette période';

  return null;
}

//Le catway de l'URL doit exister
router.use(async function (req, res, next) {
  var existe = await Catway.exists({ catwayNumber: req.catwayNumber });
  if (!existe) {
    return res.status(404).json({ message: 'Catway introuvable' });
  }
  next();
});

//Liste des réservations d'un catway
router.get('/', async function (req, res) {
  var reservations = await Reservation.find({ catwayNumber: req.catwayNumber }).sort({ startDate: 1 });
  res.json(reservations);
});

//Détails d'une réservation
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

//Création d'une réservation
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

//Modification d'une réservation
//L'identifiant peut être dans l'URL (/:idReservation) ou dans le body (idReservation)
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

//Suppression d'une réservation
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
