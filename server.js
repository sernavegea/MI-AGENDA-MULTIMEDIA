const express = require('express');
const path = require('path'); // <-- NUEVO: Necesario para gestionar rutas en el servidor de internet
require('dotenv').config();

// Importamos la conexión de la base de datos
const conectarDB = require('./src/config/db.js');

const app = express();
const PORT = process.env.PORT || 3000;

// Conectamos con MongoDB Atlas
conectarDB();

// Middleware para entender archivos JSON
app.use(express.json());

// Servir los archivos estáticos de la interfaz web (HTML, CSS, JS del Front)
// Lo mejoramos con path.join para evitar fallos de rutas en la nube
app.use(express.static(path.join(__dirname, 'public')));

// --- CAPA DE RUTAS ---
const agendaRoutes = require('./src/routes/agendaRoutes.js');
const musicaRoutes = require('./src/routes/musicaRoutes.js');

app.use('/api/agenda', agendaRoutes); 
app.use('/api/musica', musicaRoutes); 
// ---------------------

// NUEVO: Ruta comodín para que cualquier petición que no sea de la API
// devuelva siempre el index.html principal (evita errores 404 en el móvil)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Ponemos el servidor a escuchar
app.listen(PORT, () => {
    console.log(`============= SERVIDOR ARRANCADO =============`);
    console.log(`Tu cocina está lista en el puerto: ${PORT}`);
    console.log(`==============================================`);
});