

let idEditando = null;

document.addEventListener("DOMContentLoaded", () => {
    verificarSesion();
    listar();
});

// ── Verificar que hay sesión activa y que es Administrador ───────────────────
function verificarSesion() {
    const sesion = JSON.parse(localStorage.getItem("vs_sesion") || "null");
    if (!sesion) {
        window.location.href = "inicio.html";
        return;
    }
    // Si no es admin, redirigir al dashboard
    if (sesion.rol !== "Administrador") {
        alert("No tienes permisos para ver esta sección.");
        window.location.href = "index.html";
    }
}

// ── Listar usuarios ──────────────────────────────────────────────────────────
function listar() {
    const usuarios = JSON.parse(localStorage.getItem("vs_usuarios") || "[]");
    let html = "";
    let activos = 0;

    usuarios.forEach(u => {
        if (u.estado === "Activo") activos++;

        const claseRol = u.rol === "Administrador" ? "role-admin" : "role-employee";
        const claseEstado = u.estado === "Activo" ? "status-active" : "status-inactive";

        html += `
            <tr>
                <td>${u.nombreCompleto}</td>
                <td>${u.nombreUsuario}</td>
                <td><span class="badge ${claseRol}">${u.rol}</span></td>
                <td><span class="badge ${claseEstado}">${u.estado}</span></td>
                <td style="text-align: right;">
                    <button class="edit" onclick="prepararEdicion(${u.id})"><i class="fas fa-pen"></i> Editar</button>
                    <button class="delete" onclick="eliminar(${u.id})"><i class="fas fa-trash"></i> Eliminar</button>
                </td>
            </tr>`;
    });

    document.getElementById("tabla-usuarios-body").innerHTML = html;
    document.getElementById("total-usuarios").innerText = usuarios.length;
    document.getElementById("usuarios-activos").innerText = activos;
}

// ── Modal ────────────────────────────────────────────────────────────────────
function abrirModal() {
    idEditando = null;
    document.getElementById("formUsuario").reset();
    document.getElementById("modalUsuario").style.display = "block";
}

function cerrarModal() {
    document.getElementById("modalUsuario").style.display = "none";
}

// ── Guardar (crear o editar) ─────────────────────────────────────────────────
function guardar() {
    const nombre = document.getElementById("txtNombre").value.trim();
    const user = document.getElementById("txtUser").value.trim();
    const rol = document.getElementById("selRol").value;
    const estado = document.getElementById("selEstado").value;

    if (!nombre || !user) {
        alert("Por favor completa los campos de nombre y usuario.");
        return;
    }

    const usuarios = JSON.parse(localStorage.getItem("vs_usuarios") || "[]");

    if (idEditando !== null) {
        // EDITAR usuario existente
        const index = usuarios.findIndex(u => u.id === idEditando);
        if (index !== -1) {
            // Mantener la contraseña original al editar
            usuarios[index].nombreCompleto = nombre;
            usuarios[index].nombreUsuario = user;
            usuarios[index].rol = rol;
            usuarios[index].estado = estado;
        }
    } else {
        // CREAR nuevo usuario
        const existe = usuarios.find(u => u.nombreUsuario === user);
        if (existe) {
            alert("Ese nombre de usuario ya existe. Elige otro.");
            return;
        }

        const nuevoUsuario = {
            id: Date.now(),
            nombreCompleto: nombre,
            nombreUsuario: user,
            contrasena: "password1", // Contraseña temporal por defecto
            rol: rol,
            estado: estado
        };
        usuarios.push(nuevoUsuario);
        alert(`Usuario creado. Contraseña temporal: "password1"`);
    }

    localStorage.setItem("vs_usuarios", JSON.stringify(usuarios));
    cerrarModal();
    listar();
}

// ── Preparar edición ─────────────────────────────────────────────────────────
function prepararEdicion(id) {
    const usuarios = JSON.parse(localStorage.getItem("vs_usuarios") || "[]");
    const u = usuarios.find(u => u.id === id);
    if (!u) return;

    document.getElementById("txtNombre").value = u.nombreCompleto;
    document.getElementById("txtUser").value = u.nombreUsuario;
    document.getElementById("selRol").value = u.rol;
    document.getElementById("selEstado").value = u.estado;

    idEditando = id;
    document.getElementById("modalUsuario").style.display = "block";
}

// ── Eliminar ─────────────────────────────────────────────────────────────────
function eliminar(id) {
    const sesion = JSON.parse(localStorage.getItem("vs_sesion") || "null");

    // No permitir eliminar tu propia cuenta
    if (sesion && sesion.id === id) {
        alert("No puedes eliminar tu propia cuenta.");
        return;
    }

    if (!confirm("¿Seguro que deseas eliminar este usuario?")) return;

    let usuarios = JSON.parse(localStorage.getItem("vs_usuarios") || "[]");
    usuarios = usuarios.filter(u => u.id !== id);
    localStorage.setItem("vs_usuarios", JSON.stringify(usuarios));
    listar();
}