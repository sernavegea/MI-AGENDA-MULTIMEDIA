const Musica = require('../models/Musica.js');

exports.obtenerMusica = async (req, res) => {
    try {
        const canciones = await Musica.find().sort({ createdAt: -1 });
        res.json(canciones);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener la música', error: error.message });
    }
};

exports.agregarMusica = async (req, res) => {
    try {
        const nuevaCancion = new Musica(req.body);
        await nuevaCancion.save();
        res.status(201).json({ mensaje: 'Canción guardada con éxito', cancion: nuevaCancion });
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al guardar la canción', error: error.message });
    }
};

// EDITAR MÚSICA
exports.editarMusica = async (req, res) => {
    try {
        const musicaActualizada = await Musica.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json({ mensaje: 'Canción/Lista actualizada', cancion: musicaActualizada });
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al editar', error: error.message });
    }
};

// ELIMINAR MÚSICA
exports.eliminarMusica = async (req, res) => {
    try {
        await Musica.findByIdAndDelete(req.params.id);
        res.json({ mensaje: 'Borrado correctamente' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al eliminar', error: error.message });
    }
};