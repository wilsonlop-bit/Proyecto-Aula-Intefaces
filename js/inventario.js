const URL_API = "http://localhost:8080/api/productos";

document.addEventListener("DOMContentLoaded", function () {
    listarProductos();
});


async function listarProductos() {
    try {
        const respuesta = await fetch(URL_API);
        const productos = await respuesta.json();

        let contenidoTabla = "";
        let contadorStockBajo = 0;

        productos.forEach(p => {

            let claseStock = p.cantidad < 10 ? "verylow" : "high";
            if (p.cantidad < 10) contadorStockBajo++;

            contenidoTabla += `
                <tr>
                    <td>${p.nombre}</td>
                    <td>${p.tipo}</td> 
                    <td>$${p.precio.toLocaleString()}</td>
                    <td><span class="stock ${claseStock}">${p.cantidad}</span></td>
                    <td style="text-align: right;">
                        <button class="edit" onclick="editarProducto(${p.id})"><i class="fas fa-pen"></i> Editar</button>
                        <button class="delete" onclick="eliminarProducto(${p.id})"><i class="fas fa-trash"></i> Eliminar</button>
                    </td>
                </tr>`;
        });

        document.getElementById("tabla-productos-body").innerHTML = contenidoTabla;
        document.getElementById("total-productos").innerText = productos.length;
        document.getElementById("stock-bajo").innerText = contadorStockBajo;

    } catch (error) {
        console.error("Error conectando a Java:", error);
    }
}

// MODAL 
function abrirModal() {
    document.getElementById("modalProducto").style.display = "block";
}

function cerrarModal() {
    document.getElementById("modalProducto").style.display = "none";
}

//  ENVIAR EL NUEVO PRODUCTO A JAVA
async function guardarProducto() {
    const nombre = document.getElementById("nombreNuevo").value;
    const tipo = document.getElementById("tipoNuevo").value;
    const precio = document.getElementById("precioNuevo").value;
    const cantidad = document.getElementById("cantidadNuevo").value;

    if (!nombre || !precio || !cantidad) {
        alert("Por favor llena todos los campos");
        return;
    }

    const nuevoProducto = {
        nombre: nombre,
        tipo: tipo,
        precio: parseFloat(precio),
        cantidad: parseInt(cantidad)
    };

    try {
        const respuesta = await fetch(URL_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevoProducto)
        });

        if (respuesta.ok) {
            cerrarModal();
            listarProductos();
            document.getElementById("nombreNuevo").value = "";
            document.getElementById("precioNuevo").value = "";
            document.getElementById("cantidadNuevo").value = "";
        }
    } catch (error) {
        console.error("Error al guardar:", error);
    }
}
// ELIMINAR 
async function eliminarProducto(id) {
    
    if (confirm("¿Estás seguro de que deseas eliminar este producto?")) {
        try {
            const respuesta = await fetch(`${URL_API}/${id}`, {
                method: 'DELETE'
            });

            if (respuesta.ok) {
                alert("¡Producto eliminado!");
                listarProductos(); // Recargamos la tabla para que desaparezca
            } else {
                alert("Error al eliminar el producto en el servidor.");
            }
        } catch (error) {
            console.error("Error al eliminar:", error);
        }
    }
}
// Variable global para saber si estamos editando
let idProductoEditando = null; 

// --- FUNCIONES DEL MODAL ---
function abrirModal() {
    // Como es un producto NUEVO, limpiamos los campos y la variable
    idProductoEditando = null; 
    document.getElementById("nombreNuevo").value = "";
    document.getElementById("tipoNuevo").value = "Balón"; // Valor por defecto
    document.getElementById("precioNuevo").value = "";
    document.getElementById("cantidadNuevo").value = "";
    
    document.getElementById("modalProducto").style.display = "block";
}

function cerrarModal() {
    document.getElementById("modalProducto").style.display = "none";
}

// --- FUNCIÓN PARA CARGAR DATOS AL EDITAR ---
async function editarProducto(id) {
    try {
        // 1. Buscamos los datos actuales de ese producto en Java
        const respuesta = await fetch(`${URL_API}/${id}`);
        const producto = await respuesta.json();

        // 2. Llenamos el modal con esos datos
        document.getElementById("nombreNuevo").value = producto.nombre;
        document.getElementById("tipoNuevo").value = producto.tipo;
        document.getElementById("precioNuevo").value = producto.precio;
        document.getElementById("cantidadNuevo").value = producto.cantidad;

        // 3. Guardamos el ID que estamos editando y abrimos el modal
        idProductoEditando = id;
        document.getElementById("modalProducto").style.display = "block";
    } catch (error) {
        console.error("Error al cargar para editar:", error);
    }
}

//  FUNCIÓN GUARDAR 
async function guardarProducto() {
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
        let urlFinal = URL_API;
        let metodo = 'POST';

        if (idProductoEditando !== null) {
            urlFinal = `${URL_API}/${idProductoEditando}`;
            metodo = 'PUT';
        }

        const respuesta = await fetch(urlFinal, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productoGuardar)
        });

        if (respuesta.ok) {
            cerrarModal();
            listarProductos(); 
            
            // Avisamos al usuario qué acción se hizo
            if (idProductoEditando !== null) {
                alert("¡Producto actualizado correctamente!");
            } else {
                alert("¡Producto agregado correctamente!");
            }
        } else {
            alert("Error al guardar en el servidor");
        }
    } catch (error) {
        console.error("Error al guardar:", error);
    }
}