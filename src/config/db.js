const mongoose = require('mongoose');

const conectarDB = async () => {
    try {
        // Intentamos conectarnos usando la URL secreta del archivo .env
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ ¡Conexión con MongoDB Atlas establecida con éxito!');
    } catch (error) {
        console.error('❌ Error al conectar a la base de datos:', error.message);
        // Si falla la base de datos, apagamos el servidor para que no funcione a medias
        process.exit(1);
    }
};

module.exports = conectarDB;