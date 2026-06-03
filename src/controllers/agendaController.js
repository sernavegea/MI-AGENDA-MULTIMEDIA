const Agenda = require('../models/Agenda.js');

exports.obtenerCitas = async (req, res) => {
    try {
        const citas = await Agenda.find().sort({ fecha: 1 });
        res.json(citas);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener las citas', error: error.message });
    }
};

exports.crearCitas = async (req, res) => {
    try {
        const nuevaCita = new Agenda(req.body);
        await nuevaCita.save();
        res.status(201).json({ mensaje: 'Cita guardada con éxito', cita: nuevaCita });
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al crear la cita', error: error.message });
    }
};

// EDITAR CITA
exports.editarCita = async (req, res) => {
    try {
        const citaActualizada = await Agenda.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json({ mensaje: 'Cita actualizada con éxito', cita: citaActualizada });
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al editar la cita', error: error.message });
    }
};

// ELIMINAR CITA
exports.eliminarCita = async (req, res) => {
    try {
        await Agenda.findByIdAndDelete(req.params.id);
        res.json({ mensaje: 'Cita eliminada correctamente' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al eliminar la cita', error: error.message });
    }
};