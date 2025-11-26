"use strict";

const express= require("express");
const path = require("path");
const router = express.Router(); // Inizializza il router

// root for the homepage
router.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public', 'index.html'));
  });

//root for the other pages
/*router.get('/camere',(req, res) => {
  res.sendFile(path.join(__dirname, '../public', 'lecamere.html'));
});*/
router.get('/chisiamo',(req, res) => {
  res.sendFile(path.join(__dirname, '../public', 'chisiamo.html'));
});
/*router.get('/camere',(req, res) => {
  res.sendFile(path.join(__dirname, '../public', 'lecamere.html'));
});*/
/*router.get('/servizi', (req, res) => {
  res.sendFile(path.join(__dirname, '../public', 'servizi.html'));
});*/
router.get('/contatti', (req, res) => {
  res.sendFile(path.join(__dirname, '../public', 'contattaci.html'));
});
router.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '../public', 'login.html'));
});
router.get('/registrati', (req, res) => {
  res.sendFile(path.join(__dirname, '../public', 'registrati.html'));
});

module.exports=router;