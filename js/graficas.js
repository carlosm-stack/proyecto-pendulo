// Fondo degradado para cada línea
function crearDegradado(color1, color2, ctx, area) {
    let grad = ctx.createLinearGradient(0, 0, 0, area.bottom);
    grad.addColorStop(0, color1);
    grad.addColorStop(1, color2);
    return grad;
}

let ctxG = document.getElementById("graficaE").getContext("2d");

let grafica = new Chart(ctxG, {
    type: 'line',
    data: {
        labels: [],
        datasets: [
            {
                label: "E_p",
                data: [],
                fill: true,
                borderColor: "#4a90e2",
                backgroundColor: (ctx) => crearDegradado("rgba(74,144,226,0.4)", "rgba(74,144,226,0.05)", ctx.chart.ctx, ctx.chart.chartArea),
                borderWidth: 2,
                tension: 0.3,
                pointRadius: 0
            },
            {
                label: "E_c",
                data: [],
                fill: true,
                borderColor: "#f54291",
                backgroundColor: (ctx) => crearDegradado("rgba(245,66,145,0.4)", "rgba(245,66,145,0.05)", ctx.chart.ctx, ctx.chart.chartArea),
                borderWidth: 2,
                tension: 0.3,
                pointRadius: 0
            },
            {
                label: "E_m",
                data: [],
                fill: true,
                borderColor: "#3adb76",
                backgroundColor: (ctx) => crearDegradado("rgba(58,219,118,0.4)", "rgba(58,219,118,0.05)", ctx.chart.ctx, ctx.chart.chartArea),
                borderWidth: 3,
                tension: 0.3,
                pointRadius: 0
            }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                labels: {
                    color: "#ffffff",
                    font: { size: 14 }
                }
            }
        },

        scales: {
            x: {
                ticks: { color: "#ffffff" },
                grid: { color: "rgba(255,255,255,0.1)" }
            },
            y: {
                ticks: { color: "#ffffff" },
                grid: { color: "rgba(255,255,255,0.1)" }
            }
        }
    }
});

// Actualizar los datos
function actualizarGrafica(datos) {
    grafica.data.labels.push(datos.length);

    grafica.data.datasets[0].data.push(datos[datos.length - 1].Ep);
    grafica.data.datasets[1].data.push(datos[datos.length - 1].Ec);
    grafica.data.datasets[2].data.push(datos[datos.length - 1].Em);

    grafica.update();
}

// Reset total
function resetGrafica() {
    grafica.data.labels = [];
    grafica.data.datasets.forEach(ds => ds.data = []);
    grafica.update();
}