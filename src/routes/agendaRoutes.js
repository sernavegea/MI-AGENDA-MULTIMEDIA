const express = require('express');
const router = express.Router();
const agendaController = require('../controllers/agendaController.js');

router.get('/', agendaController.obtenerCitas);
router.post('/', agendaController.crearCitas);
router.put('/:id', agendaController.editarCita);       // <-- NUEVA
router.delete('/:id', agendaController.eliminarCita);   // <-- NUEVA

module.exports = router;