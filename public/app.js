const API_URL = 'http://localhost:3000/api';

let fechaActual = new Date(2026, 5, 3); // Junio 2026
let citasGlobales = [];
let idEdicionActual = null;
let tipoEdicionActual = null;
let vistaActual = 'semana'; // Puede ser 'semana' o 'mes'

// --- CÁLCULOS DE FECHAS ---
function obtenerDiasSemana(fecha) {
    const copia = new Date(fecha);
    const diaSemana = copia.getDay();
    const diferencia = copia.getDate() - diaSemana + (diaSemana === 0 ? -6 : 1);
    const lunes = new Date(copia.setDate(diferencia));
    const dias = [];
    for (let i = 0; i < 7; i++) {
        dias.push(new Date(lunes));
        lunes.setDate(lunes.getDate() + 1);
    }
    return dias;
}

// --- RENDERIZADO DEL CALENDARIO (UNIVERSAL) ---
function renderizarCalendario() {
    const matriz = document.getElementById('calendar-matrix');
    matriz.innerHTML = '';
    
    const año = fechaActual.getFullYear();
    const mes = fechaActual.getMonth();
    const meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

    if (vistaActual === 'semana') {
        // --- VISTA SEMANAL ---
        const dias = obtenerDiasSemana(fechaActual);
        const opciones = { month: 'short', day: 'numeric' };
        document.getElementById('calendar-month-year').innerText = 
            `${dias[0].toLocaleDateString('es-ES', opciones)} - ${dias[6].toLocaleDateString('es-ES', { month: 'short', day: 'numeric', year: 'numeric' })}`;
        
        matriz.style.gridAutoRows = "minmax(180px, auto)";

        dias.forEach(fechaDia => {
            inyectarDia(fechaDia, matriz);
        });
    } else {
        // --- VISTA MENSUAL ---
        document.getElementById('calendar-month-year').innerText = `${meses[mes]} ${año}`;
        matriz.style.gridAutoRows = "minmax(100px, auto)";

        const primerDiaMes = new Date(año, mes, 1).getDay();
        const diasBlanco = primerDiaMes === 0 ? 6 : primerDiaMes - 1;
        const totalDias = new Date(año, mes + 1, 0).getDate();

        // Huecos vacíos del mes
        for (let i = 0; i < diasBlanco; i++) {
            matriz.innerHTML += `<div class="calendar-day empty"></div>`;
        }
        // Días reales del mes
        for (let dia = 1; dia <= totalDias; dia++) {
            const fechaDia = new Date(año, mes, dia);
            inyectarDia(fechaDia, matriz);
        }
    }
}

// Función auxiliar para pintar el cuadro del día
function inyectarDia(fechaDia, contenedor) {
    const año = fechaDia.getFullYear();
    const mesFormateado = String(fechaDia.getMonth() + 1).padStart(2, '0');
    const diaFormateado = String(fechaDia.getDate()).padStart(2, '0');
    const fechaString = `${año}-${mesFormateado}-${diaFormateado}`;

    const citasDelDia = citasGlobales.filter(c => c.fecha === fechaString);

    const citasHtml = citasDelDia.map(c => `
        <div class="event-badge-wrapper" style="background-color: ${c.color || '#6366f1'}">
            <span onclick="event.stopPropagation(); abrirModalEditarCita('${c._id}')" style="cursor:pointer;">${c.titulo}</span>
            <button class="event-mini-btn" onclick="event.stopPropagation(); eliminarCita('${c._id}')">✕</button>
        </div>
    `).join('');

    contenedor.innerHTML += `
        <div class="calendar-day" onclick="abrirModalCrearCita('${fechaString}')">
            <div class="day-number">${fechaDia.getDate()}</div>
            <div class="events-container">${citasHtml}</div>
        </div>
    `;
}

// --- MODALES ---
function abrirModalCrearCita(fecha) {
    idEdicionActual = null;
    document.getElementById('form-agenda').reset();
    document.getElementById('agenda-fecha').value = fecha;
    document.getElementById('fecha-seleccionada-texto').innerText = fecha;
    document.querySelector('#form-agenda button[type="submit"]').innerText = "Guardar Cita";
    document.getElementById('modal-agenda').style.display = 'flex';
}

function abrirModalEditarCita(id) {
    idEdicionActual = id;
    const cita = citasGlobales.find(c => c._id === id);
    if (!cita) return;

    document.getElementById('agenda-fecha').value = cita.fecha;
    document.getElementById('agenda-titulo').value = cita.titulo;
    document.getElementById('agenda-color').value = cita.color || '#6366f1';
    document.getElementById('agenda-notas').value = cita.notas || '';
    
    document.getElementById('fecha-seleccionada-texto').innerText = `${cita.fecha} (Editando)`;
    document.querySelector('#form-agenda button[type="submit"]').innerText = "Actualizar Cambios";
    document.getElementById('modal-agenda').style.display = 'flex';
}

async function eliminarCita(id) {
    if (confirm('¿Seguro que quieres borrar esta cita?')) {
        await fetch(`${API_URL}/agenda/${id}`, { method: 'DELETE' });
        cargarDatos();
    }
}

async function eliminarMusica(id) {
    if (confirm('¿Seguro que quieres quitar este temazo?')) {
        await fetch(`${API_URL}/musica/${id}`, { method: 'DELETE' });
        cargarDatos();
    }
}

function activarEditarMusica(id, titulo, artista, url, nota) {
    idEdicionActual = id;
    tipoEdicionActual = 'musica';
    document.getElementById('musica-titulo').value = titulo;
    document.getElementById('musica-artista').value = artista;
    document.getElementById('musica-url').value = url === 'undefined' ? '' : url;
    document.getElementById('musica-nota').value = nota === 'undefined' ? '' : nota;
    
    const btnSubmit = document.querySelector('#form-musica button[type="submit"]');
    btnSubmit.innerText = "Actualizar Música";
    btnSubmit.style.backgroundColor = "#eab308";
}

// --- CARGAR DATOS ---
async function cargarDatos() {
    try {
        const resAgenda = await fetch(`${API_URL}/agenda`);
        citasGlobales = await resAgenda.json();
        renderizarCalendario();

        const resMusica = await fetch(`${API_URL}/musica`);
        const canciones = await resMusica.json();
        const listaMusica = document.getElementById('lista-musica');
        
        listaMusica.innerHTML = canciones.map(m => {
            let reproductorHtml = '';
            if (m.spotifyUrl && m.spotifyUrl.includes('spotify.com')) {
                let urlEmbed = m.spotifyUrl.replace('spotify.com', 'spotify.com/embed');
                urlEmbed = urlEmbed.replace('/embed/embed', '/embed'); 
                if (urlEmbed.includes('?')) urlEmbed = urlEmbed.split('?')[0];
                const esLista = urlEmbed.includes('/playlist/') || urlEmbed.includes('/album/');
                reproductorHtml = `<iframe src="${urlEmbed}" width="100%" height="${esLista ? "352" : "80"}" frameborder="0" allowtransparency="true" allow="encrypted-media" style="border-radius: 8px; margin-top: 10px; border: none;"></iframe>`;
            }

            const t = m.titulo.replace(/'/g, "\\'");
            const a = m.artista.replace(/'/g, "\\'");
            const u = m.spotifyUrl ? m.spotifyUrl.replace(/'/g, "\\'") : '';
            const n = m.nota ? m.nota.replace(/'/g, "\\'") : '';

            return `
                <div class="item-card" style="border-left: 5px solid #1DB954; padding: 12px; margin-bottom: 10px;">
                    <strong>${m.titulo}</strong> <span style="color: var(--text-secondary); font-size:13px;">de ${m.artista}</span>
                    ${m.nota ? `<p style="margin: 5px 0 0; font-size: 13px; color: #4a5568;">"${m.nota}"</p>` : ''}
                    ${reproductorHtml}
                    <div class="actions-wrapper">
                        <button class="btn-action btn-edit" onclick="activarEditarMusica('${m._id}', '${t}', '${a}', '${u}', '${n}')">✏️ Editar</button>
                        <button class="btn-action btn-delete" onclick="eliminarMusica('${m._id}')">🗑️ Quitar</button>
                    </div>
                </div>
            `;
        }).join('');
    } catch (err) {
        console.error("Error cargando datos:", err);
    }
}

// --- CONTROLES DE NAVEGACIÓN Y VISTAS ---
document.getElementById('btn-prev').addEventListener('click', () => {
    if (vistaActual === 'semana') {
        fechaActual.setDate(fechaActual.getDate() - 7);
    } else {
        fechaActual.setMonth(fechaActual.getMonth() - 1);
    }
    renderizarCalendario();
});

document.getElementById('btn-next').addEventListener('click', () => {
    if (vistaActual === 'semana') {
        fechaActual.setDate(fechaActual.getDate() + 7);
    } else {
        fechaActual.setMonth(fechaActual.getMonth() + 1);
    }
    renderizarCalendario();
});

// Cambiar a vista semanal
document.getElementById('btn-vista-semana').addEventListener('click', (e) => {
    vistaActual = 'semana';
    document.getElementById('btn-vista-semana').classList.add('active');
    document.getElementById('btn-vista-mes').classList.remove('active');
    renderizarCalendario();
});

// Cambiar a vista mensual
document.getElementById('btn-vista-mes').addEventListener('click', (e) => {
    vistaActual = 'mes';
    document.getElementById('btn-vista-mes').classList.add('active');
    document.getElementById('btn-vista-semana').classList.remove('active');
    renderizarCalendario();
});

// --- SUBMITS DE FORMULARIOS ---
document.getElementById('form-agenda').addEventListener('submit', async (e) => {
    e.preventDefault();
    const datos = {
        titulo: document.getElementById('agenda-titulo').value,
        fecha: document.getElementById('agenda-fecha').value,
        color: document.getElementById('agenda-color').value,
        notas: document.getElementById('agenda-notes').value
    };
    const url = idEdicionActual ? `${API_URL}/agenda/${idEdicionActual}` : `${API_URL}/agenda`;
    const metodo = idEdicionActual ? 'PUT' : 'POST';
    await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
    });
    document.getElementById('modal-agenda').style.display = 'none';
    document.getElementById('form-agenda').reset();
    idEdicionActual = null;
    cargarDatos();
});

document.getElementById('form-musica').addEventListener('submit', async (e) => {
    e.preventDefault();
    const datos = {
        titulo: document.getElementById('musica-titulo').value,
        artista: document.getElementById('musica-artista').value,
        spotifyUrl: document.getElementById('musica-url').value,
        nota: document.getElementById('musica-nota').value
    };
    const url = (idEdicionActual && tipoEdicionActual === 'musica') ? `${API_URL}/musica/${idEdicionActual}` : `${API_URL}/musica`;
    const metodo = (idEdicionActual && tipoEdicionActual === 'musica') ? 'PUT' : 'POST';
    await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
    });
    document.getElementById('form-musica').reset();
    idEdicionActual = null;
    tipoEdicionActual = null;
    cargarDatos();
});

document.querySelector('.close-modal').addEventListener('click', () => {
    document.getElementById('modal-agenda').style.display = 'none';
});

// Inicialización inicial
cargarDatos();