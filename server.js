const express = require('express');
const app = express();
const port = 8000;

app.use(express.static('public'));

app.get('/', (req, res) => {
  res.type('text/plain');
  res.send('Server Expresso Bienvenue sur mon appli express');
});

app.get('/about', (req, res) => {
  res.type('text/plain');
  res.send('Je suis une app express basique');
});

app.use((req, res) => {
  res.status(404);
  res.send('404 page non trouvée');
});

app.use(function (err, req, res, next) {
  console.error(err.stack);
  res.status(500).send('Une erreur s\'est produite !');
});

app.listen(port, () => {
  console.log(`L'application écoute sur le port ${port} !`);
});