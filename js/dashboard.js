const URL_PRODUCTOS = "http://localhost:8080/api/productos";
const URL_USUARIOS = "http://localhost:8080/api/usuarios";

document.addEventListener("DOMContentLoaded", () => {
    cargarUsuarios();
    cargarProductos();
});

// Función independiente para Usuarios
async function cargarUsuarios() {
    try {
        const res = await fetch(URL_USUARIOS);
        if (!res.ok) throw new Error("Fallo al conectar con usuarios");
        const usuarios = await res.json();
        document.getElementById("total-usuarios").innerText = usuarios.length;
    } catch (error) {
        console.error("Error cargando usuarios:", error);
    }
}

// Función independiente para Productos
async function cargarProductos() {
    try {
        const res = await fetch(URL_PRODUCTOS);
        if (!res.ok) throw new Error("Fallo al conectar con productos");
        const productos = await res.json();
        
        // Tarjetas superiores
        document.getElementById("total-productos").innerText = productos.length;
        const stockBajo = productos.filter(p => p.cantidad < 10).length;
        document.getElementById("stock-bajo").innerText = stockBajo;

        // Productos Recientes
        const ulRecientes = document.getElementById("lista-productos-recientes");
        ulRecientes.innerHTML = ""; 
        const recientes = productos.slice(-4).reverse(); 
        recientes.forEach(p => {
            ulRecientes.innerHTML += `<li>${p.nombre} <span>Stock: ${p.cantidad}</span></li>`;
        });

        // Categorías
        const ulCategorias = document.getElementById("lista-categorias");
        ulCategorias.innerHTML = "";
        const categoriasCount = {};
        productos.forEach(p => {
            const tipo = p.tipo || "Sin Categoría"; 
            if (!categoriasCount[tipo]) categoriasCount[tipo] = 0;
            categoriasCount[tipo] += p.cantidad;
        });

        const colores = ["blue", "green", "purple", "orange", "pink", "yellow"];
        let colorIndex = 0;
        for (const [categoria, total] of Object.entries(categoriasCount)) {
            const colorClass = colores[colorIndex % colores.length];
            ulCategorias.innerHTML += `<li><span class="dot ${colorClass}"></span> ${categoria} <span>${total}</span></li>`;
            colorIndex++;
        }

    } catch (error) {
        console.error("Error cargando productos:", error);
    }
}