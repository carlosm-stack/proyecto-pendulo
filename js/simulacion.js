// ---------- Estado global ----------
let ctx;                         // context canvas péndulo
let theta = 0;
let omega = 0;
let alpha = 0;
let L = 1;
const g = 9.8;
let friccion = 0.01;

let ejecutando = false;
let pausa = false;
let idAnim = null;

let datosEnergia = [];

// ---------- GRÁFICA (Chart.js) ----------
const grafica = new Chart(document.getElementById("graficaE").getContext('2d'), {
    type: 'line',
    data: {
        labels: [],
        datasets: [
            { label: "E_p", data: [], borderColor: "#00bcd4", borderWidth: 1, fill: false },
            { label: "E_c", data: [], borderColor: "#ff6b6b", borderWidth: 1, fill: false },
            { label: "E_m", data: [], borderColor: "#9ae66e", borderWidth: 2, fill: false }
        ]
    },
    options: {
        responsive: false,
        animation: false,
        scales: {
            x: {
                title: { display: true, text: 'Frame' }
            },
            y: {
                title: { display: true, text: 'Energía (J)' }
            }
        }
    }
});

function actualizarGrafica(datos) {
    // Añade etiqueta (usamos número de puntos como "tiempo")
    grafica.data.labels.push(datos.length);

    grafica.data.datasets[0].data.push(datos[datos.length - 1].Ep);
    grafica.data.datasets[1].data.push(datos[datos.length - 1].Ec);
    grafica.data.datasets[2].data.push(datos[datos.length - 1].Em);

    // Limitar puntos para no saturar la gráfica (ej. 1000)
    const MAX_PTS = 1000;
    if (grafica.data.labels.length > MAX_PTS) {
        grafica.data.labels.shift();
        grafica.data.datasets.forEach(ds => ds.data.shift());
    }

    grafica.update();
}

function resetGrafica() {
    grafica.data.labels = [];
    grafica.data.datasets.forEach(ds => ds.data = []);
    grafica.update();
}

// ---------- ENERGÍA ----------
function actualizarEnergia(thetaLocal, omegaLocal, Llocal) {
    const m = parseFloat(document.getElementById("m").value) || 1;
    const h = Llocal * (1 - Math.cos(thetaLocal));
    const Ep = m * g * h;
    const Ec = 0.5 * m * (Llocal * omegaLocal) ** 2;
    const Em = Ep + Ec;

    datosEnergia.push({ Ep, Ec, Em });
    actualizarGrafica(datosEnergia);
}

function guardarDatosCSV() {
    if (!datosEnergia.length) {
        alert("No hay datos para guardar.");
        return;
    }

    let csv = "Ep,Ec,Em\n";
    datosEnergia.forEach(d => {
        csv += `${d.Ep},${d.Ec},${d.Em}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "datos_energia.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ---------- SIMULACIÓN ----------
function iniciar() {
    // Evitar múltiples inicios
    if (ejecutando) return;

    L = parseFloat(document.getElementById("L").value) || 1;
    const theta0 = parseFloat(document.getElementById("theta0").value) || 0;
    friccion = parseFloat(document.getElementById("friccion").value) || 0;

    theta = theta0 * Math.PI / 180;
    omega = 0;

    datosEnergia = [];
    resetGrafica();

    const canvas = document.getElementById("canvas");
    ctx = canvas.getContext("2d");

    ejecutando = true;
    pausa = false;

    // guarda idAnim y lanza loop
    idAnim = requestAnimationFrame(update);
}

function detener() {
    // Detener bucle
    pausa = true;
    ejecutando = false;

    if (idAnim !== null) {
        cancelAnimationFrame(idAnim);
        idAnim = null;
    }
}

function reanudar() {
    if (ejecutando) return; // ya corriendo
    // Si no había sido iniciado, iniciar; si estaba pausado, retomar
    ejecutando = true;
    pausa = false;
    idAnim = requestAnimationFrame(update);
}

function reiniciar() {
    // Para y resetea estado, pero no arranca automáticamente
    detener();

    const theta0 = parseFloat(document.getElementById("theta0").value) || 0;
    theta = theta0 * Math.PI / 180;
    omega = 0;

    datosEnergia = [];
    resetGrafica();

    // Limpiar canvas
    const canvas = document.getElementById("canvas");
    ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function update() {
    // Si se detuvo durante una cola de frames, aseguramos no correr
    if (!ejecutando || pausa) return;

    // tiempo fijo por frame (puedes adaptar dt según timestamps si quieres)
    const dt = 0.016; // ~60 FPS

    // Dinámica del péndulo
    alpha = -(g / L) * Math.sin(theta) - friccion * omega;
    omega += alpha * dt;

    // Límite para evitar explosión numérica
    omega = Math.max(Math.min(omega, 50), -50);

    theta += omega * dt;

    // Dibujo
    const canvas = document.getElementById("canvas");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const originX = canvas.width / 2;
    const originY = 50;

    const scale = 100; // 1m -> 100px
    const x = originX + L * scale * Math.sin(theta);
    const y = originY + L * scale * Math.cos(theta);

    // Dibujo de hilo
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#00bcd4";
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(x, y);
    ctx.stroke();

    // Masa
    ctx.beginPath();
    ctx.fillStyle = "#ff6b6b";
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();

    // Actualizar energías y gráfica
    actualizarEnergia(theta, omega, L);

    // Guardar idAnim y pedir siguiente frame
    idAnim = requestAnimationFrame(update);
}

// ---------- EVENTOS + ASIGNACIÓN DE BOTONES ----------
document.addEventListener('DOMContentLoaded', () => {
    // Botones por ID
    const btnIniciar = document.getElementById('btnIniciar');
    const btnDetener = document.getElementById('btnDetener');
    const btnReanudar = document.getElementById('btnReanudar');
    const btnReiniciar = document.getElementById('btnReiniciar');
    const btnGuardar = document.getElementById('btnGuardar');

    if (btnIniciar) btnIniciar.addEventListener('click', iniciar);
    if (btnDetener) btnDetener.addEventListener('click', detener);
    if (btnReanudar) btnReanudar.addEventListener('click', reanudar);
    if (btnReiniciar) btnReiniciar.addEventListener('click', reiniciar);
    if (btnGuardar) btnGuardar.addEventListener('click', guardarDatosCSV);

    // Previene doble ejecución si el usuario presiona Enter en inputs
    const inputs = document.querySelectorAll('.panel input');
    inputs.forEach(i => i.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') ev.preventDefault();
    }));
});