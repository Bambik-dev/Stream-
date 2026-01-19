const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static('public'));
app.use(session({
  secret: 'bambik_secret_key',
  resave: false,
  saveUninitialized: true
}));

// Proste dane logowania admina
const ADMIN = { username: "admin", password: "admin123" };

// Wczytywanie danych
const dataFile = path.join(__dirname, 'data/data.json');
function readData() {
  return JSON.parse(fs.readFileSync(dataFile));
}
function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// API do pobierania danych
app.get('/api/data', (req, res) => {
  res.json(readData());
});

// API do aktualizacji (tylko dla zalogowanego admina)
app.post('/api/data', (req, res) => {
  if (!req.session.loggedIn) return res.status(401).send('Unauthorized');
  writeData(req.body);
  res.send('Updated');
});

// Logowanie
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if(username === ADMIN.username && password === ADMIN.password){
    req.session.loggedIn = true;
    res.send({ success: true });
  } else {
    res.send({ success: false });
  }
});

// Wylogowanie
app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.send({ success: true });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
