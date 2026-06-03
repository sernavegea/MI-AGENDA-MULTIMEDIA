const mongoose = require('mongoose');

const MusicaSchema = new mongoose.Schema({
    titulo: {
        type: String,
        required: [true, 'El título de la canción es obligatorio'],
        trim: true
    },
    artista: {
        type: String,
        required: [true, 'El artista es obligatorio'],
        trim: true
    },
    spotifyUrl: {
        type: String,
        trim: true
    },
    nota: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Musica', MusicaSchema);