// ======================================================
// CARGA INICIAL
// ======================================================

document.addEventListener("DOMContentLoaded", () => {
    cargarGastos();
    actualizarTotal();
    generarGrafico();
});


// ======================================================
// GUARDAR GASTO
// ======================================================

const form = document.getElementById("gasto-form");

form.addEventListener("submit", (e) => {
    e.preventDefault();

    const cantidad = document.getElementById("cantidad").value;
    const descripcion = document.getElementById("descripcion").value;
    const fecha = document.getElementById("fecha").value;
    const categoria = document.getElementById("categoria").value;

    const gasto = {
        id: Date.now(),
        cantidad: parseFloat(cantidad),
        descripcion,
        fecha,
        categoria
    };

    guardarGasto(gasto);
    form.reset();
    cargarGastos();
    actualizarTotal();
    generarGrafico();
});

function guardarGasto(gasto) {
    const gastos = JSON.parse(localStorage.getItem("gastos")) || [];
    gastos.push(gasto);
    localStorage.setItem("gastos", JSON.stringify(gastos));
}


// ======================================================
// MOSTRAR GASTOS ORDENADOS
// ======================================================

function cargarGastos() {
    const lista = document.getElementById("lista-gastos");
    lista.innerHTML = "";

    let gastos = JSON.parse(localStorage.getItem("gastos")) || [];

    // ORDENAR: categoría A-Z → fecha más reciente primero
    gastos.sort((a, b) => {
        if (a.categoria < b.categoria) return -1;
        if (a.categoria > b.categoria) return 1;
        return new Date(b.fecha) - new Date(a.fecha);
    });

    gastos.forEach(gasto => {
        const li = document.createElement("li");
        li.innerHTML = `
            <span>${gasto.descripcion} - ${gasto.cantidad}€</span>
            <span>${gasto.categoria} | ${gasto.fecha}</span>
        `;
        lista.appendChild(li);
    });
}


// ======================================================
// TOTAL DEL MES
// ======================================================

function actualizarTotal() {
    const gastos = JSON.parse(localStorage.getItem("gastos")) || [];
    const total = gastos.reduce((sum, gasto) => sum + gasto.cantidad, 0);
    document.getElementById("total-mes").textContent = total.toFixed(2);
}


// ======================================================
// IA: SUGERENCIA DE CATEGORÍA
// ======================================================

const descripcionInput = document.getElementById("descripcion");
const sugerenciaIA = document.getElementById("sugerencia-ia");

descripcionInput.addEventListener("input", async () => {
    const texto = descripcionInput.value;

    if (texto.length < 3) {
        sugerenciaIA.textContent = "";
        return;
    }

    const sugerencia = await sugerirCategoriaIA(texto);
    sugerenciaIA.textContent = sugerencia ? `Sugerencia IA: ${sugerencia}` : "";
});

async function sugerirCategoriaIA(texto) {
    texto = texto.toLowerCase();

    if (texto.includes("colegio") || texto.includes("libro")) return "educación";
    if (texto.includes("niño") || texto.includes("juguete")) return "niños";
    if (texto.includes("bus") || texto.includes("metro")) return "transporte";
    if (texto.includes("mcdonald") || texto.includes("pizza")) return "comida";
    if (texto.includes("cine") || texto.includes("netflix")) return "ocio";

    return "otros";
}


// ======================================================
// GRÁFICO 3D TIPO QUESO INCLINADO
// ======================================================

function generarGrafico() {
    const gastos = JSON.parse(localStorage.getItem("gastos")) || [];

    const categorias = {};
    gastos.forEach(g => {
        categorias[g.categoria] = (categorias[g.categoria] || 0) + g.cantidad;
    });

    const ctx = document.getElementById("grafica").getContext("2d");

    if (window.grafico) window.grafico.destroy();

    window.grafico = new Chart(ctx, {
        type: "pie",
        data: {
            labels: Object.keys(categorias),
            datasets: [{
                data: Object.values(categorias),
                backgroundColor: [
                    "#3498db", "#e74c3c", "#2ecc71", "#9b59b6",
                    "#f1c40f", "#e67e22", "#1abc9c", "#34495e"
                ],
            }]
        },
        options: {
            plugins: {
                legend: { position: "bottom" }
            },
            aspectRatio: 1.3,
            threeD: {
                enabled: true,
                tilt: 15,
                depth: 30
            }
        }
    });
}


// ======================================================
// IA: RESUMEN INTELIGENTE ORDENADO
// ======================================================

const btnResumen = document.getElementById("btn-resumen-ia");
const textoResumen = document.getElementById("texto-resumen-ia");

btnResumen.addEventListener("click", async () => {
    const gastos = JSON.parse(localStorage.getItem("gastos")) || [];
    const resumen = await generarResumenIA(gastos);
    textoResumen.textContent = resumen;
});

async function generarResumenIA(gastos) {

    // Agrupar por categoría
    const categorias = {};
    gastos.forEach(g => {
        if (!categorias[g.categoria]) categorias[g.categoria] = 0;
        categorias[g.categoria] += g.cantidad;
    });

    // Ordenar categorías alfabéticamente
    const ordenCategorias = Object.keys(categorias).sort();

    // Ordenar por total (mayor → menor)
    const resumenOrdenado = ordenCategorias
        .map(cat => ({ categoria: cat, total: categorias[cat] }))
        .sort((a, b) => b.total - a.total);

    // Crear texto final
    let texto = "Resumen por categorías:\n\n";

    resumenOrdenado.forEach(item => {
        texto += `• ${item.categoria}: ${item.total.toFixed(2)}€\n`;
    });

    return texto;
}
