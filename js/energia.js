// ==========================
//   CÁLCULO DE ENERGÍAS
// ==========================

let datosEnergia = [];

function actualizarEnergia(theta, omega, L) {
    let m = parseFloat(document.getElementById("m").value);
    let g = 9.8;

    // Altura relativa
    let h = L * (1 - Math.cos(theta));

    // Energías
    let Ep = m * g * h;
    let Ec = 0.5 * m * (L * omega) ** 2;
    let Em = Ep + Ec;

    datosEnergia.push({ Ep, Ec, Em });

    actualizarGrafica(datosEnergia);
}

// GUARDAR DATOS COMO ARCHIVO
function guardarDatos() {
    let texto = "E_Potencial,E_Cinetica,E_Mecanica\n";
    datosEnergia.forEach(d => {
        texto += `${d.Ep},${d.Ec},${d.Em}\n`;
    });

    let blob = new Blob([texto], { type: "text/plain" });
    let enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = "datos_energia.txt";
    enlace.click();
}