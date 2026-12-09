var express = require('express');
var router = express.Router();
var Catway = require('../models/catway');
var Reservation = require('../models/reservation');
var auth = require('../middlewares/auth');

//Routes privées
router.use(auth);

//Vérification du numéro de catway
router.param('id', function (req, res, next, id) {
  var numero = Number(id);
  if (!Number.isInteger(numero)) {
    return res.status(400).json({ message: 'Numéro de catway invalide' });
  }
  req.catwayNumber = numero;
  next();
});

//Liste des catways
router.get('/', async function (req, res) {
  var catways = await Catway.find().sort({ catwayNumber: 1 });
  res.json(catways);
});

//Détails d'un catway
router.get('/:id', async function (req, res) {
  var catway = await Catway.findOne({ catwayNumber: req.catwayNumber });
  if (!catway) {
    return res.status(404).json({ message: 'Catway introuvable' });
  }
  res.json(catway);
});

//Création d'un catway
router.post('/', async function (req, res) {
  try {
    var catway = await Catway.create({
      catwayNumber: req.body.catwayNumber,
      catwayType: req.body.catwayType,
      catwayState: req.body.catwayState
    });
    res.status(201).json(catway);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Ce numéro de catway existe déjà' });
    }
    res.status(400).json({ message: err.message });
  }
});

//Modification de l'état (le numéro et le type ne sont pas modifiables)
router.put('/:id', async function (req, res) {
  if (!req.body.catwayState) {
    return res.status(400).json({ message: "L'état du catway est obligatoire" });
  }
  var catway = await Catway.findOneAndUpdate(
    { catwayNumber: req.catwayNumber },
    { catwayState: req.body.catwayState },
    { returnDocument: 'after', runValidators: true }
  );
  if (!catway) {
    return res.status(404).json({ message: 'Catway introuvable' });
  }
  res.json(catway);
});

//Suppression d'un catway et de ses réservations
router.delete('/:id', async function (req, res) {
  var catway = await Catway.findOneAndDelete({ catwayNumber: req.catwayNumber });
  if (!catway) {
    return res.status(404).json({ message: 'Catway introuvable' });
  }
  await Reservation.deleteMany({ catwayNumber: req.catwayNumber });
  res.json({ message: 'Catway ' + req.catwayNumber + ' supprimé' });
});

//Réservations : sous-ressource d'un catway
router.use('/:id/reservations', require('./reservations'));

module.exports = router;
