const express = require('express');
const router = express.Router();
const musicaController = require('../controllers/musicaController.js');

router.get('/', musicaController.obtenerMusica);
router.post('/', musicaController.agregarMusica);
router.put('/:id', musicaController.editarMusica);       // <-- NUEVA
router.delete('/:id', musicaController.eliminarMusica);   // <-- NUEVA

module.exports = router;