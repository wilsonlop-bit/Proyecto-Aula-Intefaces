const URL_API = "http://localhost:8080/api/productos";

// ── Leer rol de la sesión activa ─────────────────────────────────────────────
const sesion = JSON.parse(localStorage.getItem("vs_sesion") || "null");
const esAdmin = sesion && sesion.rol === "Administrador";

document.addEventListener("DOMContentLoaded", function () {
    // Si no hay sesión, redirigir al login
    if (!sesion) {
        window.location.href = "inicio.html";
        return;
    }

    // Ocultar el botón "Agregar producto" si es Empleado
    if (!esAdmin) {
        const btnAgregar = document.querySelector(".btn-add");
        if (btnAgregar) btnAgregar.style.display = "none";
    }

    listarProductos();
});

// ── Listar productos ─────────────────────────────────────────────────────────
async function listarProductos() {
    try {
        const respuesta = await fetch(URL_API);
        const productos = await respuesta.json();

        let contenidoTabla = "";
        let contadorStockBajo = 0;

        productos.forEach(p => {
            let claseStock = p.cantidad < 10 ? "verylow" : "high";
            if (p.cantidad < 10) contadorStockBajo++;

            // Botones solo visibles para Administrador
            const acciones = esAdmin
                ? `<button class="edit" onclick="editarProducto(${p.id})"><i class="fas fa-pen"></i> Editar</button>
                   <button class="delete" onclick="eliminarProducto(${p.id})"><i class="fas fa-trash"></i> Eliminar</button>`
                : `<span style="color:#94a3b8; font-size:13px;"><i class="fas fa-lock"></i> Solo lectura</span>`;

            contenidoTabla += `
                <tr>
                    <td>${p.nombre}</td>
                    <td>${p.tipo}</td>
                    <td>$${p.precio.toLocaleString()}</td>
                    <td><span class="stock ${claseStock}">${p.cantidad}</span></td>
                    <td style="text-align: right;">${acciones}</td>
                </tr>`;
        });

        document.getElementById("tabla-productos-body").innerHTML = contenidoTabla;
        document.getElementById("total-productos").innerText = productos.length;
        document.getElementById("stock-bajo").innerText = contadorStockBajo;

    } catch (error) {
        console.error("Error conectando a Java:", error);
    }
}

// ── Modal ────────────────────────────────────────────────────────────────────
let idProductoEditando = null;

function abrirModal() {
    if (!esAdmin) {
        alert("No tienes permisos para agregar productos.");
        return;
    }
    idProductoEditando = null;
    document.getElementById("nombreNuevo").value = "";
    document.getElementById("tipoNuevo").value = "Balón";
    document.getElementById("precioNuevo").value = "";
    document.getElementById("cantidadNuevo").value = "";
    document.getElementById("modalProducto").style.display = "block";
}

function cerrarModal() {
    document.getElementById("modalProducto").style.display = "none";
}

// ── Editar ───────────────────────────────────────────────────────────────────
async function editarProducto(id) {
    if (!esAdmin) {
        alert("No tienes permisos para editar productos.");
        return;
    }
    try {
        const respuesta = await fetch(`${URL_API}/${id}`);
        const producto = await respuesta.json();

        document.getElementById("nombreNuevo").value = producto.nombre;
        document.getElementById("tipoNuevo").value = producto.tipo;
        document.getElementById("precioNuevo").value = producto.precio;
        document.getElementById("cantidadNuevo").value = producto.cantidad;

        idProductoEditando = id;
        document.getElementById("modalProducto").style.display = "block";
    } catch (error) {
        console.error("Error al cargar para editar:", error);
    }
}

// ── Eliminar ─────────────────────────────────────────────────────────────────
async function eliminarProducto(id) {
    if (!esAdmin) {
        alert("No tienes permisos para eliminar productos.");
        return;
    }
    if (!confirm("¿Estás seguro de que deseas eliminar este producto?")) return;

    try {
        const respuesta = await fetch(`${URL_API}/${id}`, { method: 'DELETE' });

        if (respuesta.ok) {
            alert("¡Producto eliminado!");
            listarProductos();
        } else {
            alert("Error al eliminar el producto en el servidor.");
        }
    } catch (error) {
        console.error("Error al eliminar:", error);
    }
}

// ── Guardar (crear o actualizar) ─────────────────────────────────────────────
async function guardarProducto() {
    if (!esAdmin) {
        alert("No tienes permisos para realizar esta acción.");
        return;
    }

    const nombre = document.getElementById("nombreNuevo").value;
    const tipo = document.getElementById("tipoNuevo").value;
    const precio = document.getElementById("precioNuevo").value;
    const cantidad = document.getElementById("cantidadNuevo").value;

    if (!nombre || !precio || !cantidad) {
        alert("Por favor llena todos los campos");
        return;
    }

    const productoGuardar = {
        nombre: nombre,
        tipo: tipo,
        precio: parseFloat(precio),
        cantidad: parseInt(cantidad)
    };

    try {
        const urlFinal = idProductoEditando !== null ? `${URL_API}/${idProductoEditando}` : URL_API;
        const metodo = idProductoEditando !== null ? 'PUT' : 'POST';

        const respuesta = await fetch(urlFinal, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productoGuardar)
        });

        if (respuesta.ok) {
            cerrarModal();
            listarProductos();
            alert(idProductoEditando !== null ? "¡Producto actualizado correctamente!" : "¡Producto agregado correctamente!");
        } else {
            alert("Error al guardar en el servidor");
        }
    } catch (error) {
        console.error("Error al guardar:", error);
    }
}