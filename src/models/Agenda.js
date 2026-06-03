const mongoose = require('mongoose');

// Definimos el molde para nuestras citas de la agenda
const AgendaSchema = new mongoose.Schema({
    titulo: {
        type: String,
        required: [true, 'El título de la cita es obligatorio'],
        trim: true
    },
    fecha: {
        type: String, // Lo guardamos como texto (ej: "2026-06-15") para que sea fácil de leer por el móvil
        required: [true, 'La fecha es obligatoria']
    },
    color: {
        type: String,
        default: '#3498db' // Si el usuario no elige color, le ponemos un azul por defecto
    },
    notas: {
        type: String,
        trim: true
    }
}, {
    timestamps: true // Esto añade automáticamente la fecha de creación y de actualización
});

// Exportamos el modelo para usarlo en el controlador
module.exports = mongoose.model('Agenda', AgendaSchema);