const URL_API = "http://localhost:8080/api/usuarios";
let idEditando = null;

document.addEventListener("DOMContentLoaded", () => {
    listar();
});

async function listar() {
    try {
        const res = await fetch(URL_API);
        const data = await res.json();
        let html = "";
        let activos = 0;

        data.forEach(u => {
            if (u.estado === "Activo") activos++;
            
            // Lógica para poner las clases exactas de tu CSS
            let claseRol = u.rol === "Administrador" ? "role-admin" : "role-employee";
            let claseEstado = u.estado === "Activo" ? "status-active" : "status-inactive";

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
        document.getElementById("total-usuarios").innerText = data.length;
        document.getElementById("usuarios-activos").innerText = activos;
    } catch (e) {
        console.error(e);
    }
}

function abrirModal() {
    idEditando = null;
    document.getElementById("formUsuario").reset();
    document.getElementById("modalUsuario").style.display = "block";
}

function cerrarModal() {
    document.getElementById("modalUsuario").style.display = "none";
}

async function guardar() {
    const nombre = document.getElementById("txtNombre").value;
    const user = document.getElementById("txtUser").value;
    const rol = document.getElementById("selRol").value;
    const estado = document.getElementById("selEstado").value;

    if(!nombre || !user) return alert("Completa los campos");

    const obj = {
        nombreCompleto: nombre,
        nombreUsuario: user,
        rol: rol,
        estado: estado
    };

    const config = {
        method: idEditando ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(obj)
    };

    const url = idEditando ? `${URL_API}/${idEditando}` : URL_API;

    try {
        const res = await fetch(url, config);
        if (res.ok) {
            cerrarModal();
            listar();
        }
    } catch (e) {
        console.error(e);
    }
}

async function prepararEdicion(id) {
    const res = await fetch(`${URL_API}/${id}`);
    const u = await res.json();
    document.getElementById("txtNombre").value = u.nombreCompleto;
    document.getElementById("txtUser").value = u.nombreUsuario;
    document.getElementById("selRol").value = u.rol;
    document.getElementById("selEstado").value = u.estado;
    idEditando = id;
    document.getElementById("modalUsuario").style.display = "block";
}

async function eliminar(id) {
    if (!confirm("¿Seguro que deseas eliminar este usuario?")) return;
    await fetch(`${URL_API}/${id}`, { method: "DELETE" });
    listar();
}