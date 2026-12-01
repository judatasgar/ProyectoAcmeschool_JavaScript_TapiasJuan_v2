// estudiantes.js → CRUD de estudiantes (página privada)
import { leer, guardar } from "./storage.js";
import { protegerPagina } from "./auth.js";
import "./componentes/app-nav.js";

protegerPagina();

let estudiantes = leer("estudiantes");
// null → creando | "1001" → editando el estudiante con esa identificación
let identificacion_editando = null;

const tabla_estudiantes = document.getElementById("tabla-estudiantes");
const seccion_form = document.getElementById("seccion-form-estudiante");
const titulo_form = document.getElementById("titulo-form-estudiante");
const formulario = document.getElementById("form-estudiante");
const input_identificacion = document.getElementById("estudiante-identificacion");
const input_nombre = document.getElementById("estudiante-nombre");
const input_email = document.getElementById("estudiante-email");
const select_genero = document.getElementById("estudiante-genero");
const input_nacimiento = document.getElementById("estudiante-nacimiento");
const caja_errores = document.getElementById("estudiante-errores");

// ----- READ -----
function crearCelda(texto) {
  const celda = document.createElement("td");
  celda.textContent = texto;
  return celda;
}

function pintarTabla() {
  tabla_estudiantes.innerHTML = "";

  estudiantes.forEach(function (estudiante) {
    const fila = document.createElement("tr");
    fila.appendChild(crearCelda(estudiante.identificacion));
    fila.appendChild(crearCelda(estudiante.nombre));
    fila.appendChild(crearCelda(estudiante.email));
    fila.appendChild(crearCelda(estudiante.genero || "-")); // género opcional
    fila.appendChild(crearCelda(estudiante.fechaNacimiento));

    const boton_editar = document.createElement("button");
    boton_editar.type = "button";
    boton_editar.className = "boton-secundario";
    boton_editar.textContent = "Editar";
    boton_editar.addEventListener("click", function () {
      abrirFormulario(estudiante);
    });

    const boton_eliminar = document.createElement("button");
    boton_eliminar.type = "button";
    boton_eliminar.className = "boton-peligro";
    boton_eliminar.textContent = "Eliminar";
    boton_eliminar.addEventListener("click", function () {
      eliminarEstudiante(estudiante);
    });

    const celda_acciones = document.createElement("td");
    celda_acciones.className = "celda-acciones";
    celda_acciones.appendChild(boton_editar);
    celda_acciones.appendChild(boton_eliminar);
    fila.appendChild(celda_acciones);
    tabla_estudiantes.appendChild(fila);
  });
}

// ----- Formulario (sirve para crear y para editar) -----
function abrirFormulario(estudiante) {
  formulario.reset();
  caja_errores.hidden = true;

  identificacion_editando = estudiante === null ? null : estudiante.identificacion;
  titulo_form.textContent = estudiante === null ? "Nuevo estudiante" : "Editar estudiante";
  // La identificación es la llave: no se cambia al editar
  input_identificacion.disabled = estudiante !== null;

  if (estudiante !== null) {
    input_identificacion.value = estudiante.identificacion;
    input_nombre.value = estudiante.nombre;
    input_email.value = estudiante.email;
    select_genero.value = estudiante.genero;
    input_nacimiento.value = estudiante.fechaNacimiento;
  }
  seccion_form.hidden = false;
}

function cerrarFormulario() {
  seccion_form.hidden = true;
  identificacion_editando = null;
}

document.getElementById("btn-nuevo-estudiante").addEventListener("click", function () {
  abrirFormulario(null);
});
document.getElementById("btn-cancelar-estudiante").addEventListener("click", cerrarFormulario);

// true si ya hay un estudiante con esa identificación
function existeIdentificacion(identificacion) {
  return estudiantes.some(function (e) {
    return e.identificacion === identificacion;
  });
}

// ----- CREATE y UPDATE -----
formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const datos = {
    identificacion: identificacion_editando || input_identificacion.value.trim(),
    nombre: input_nombre.value.trim(),
    email: input_email.value.trim().toLowerCase(),
    genero: select_genero.value,
    fechaNacimiento: input_nacimiento.value
  };

  // Validaciones (el género es opcional)
  let error = "";
  if (datos.identificacion === "" || datos.nombre === "" || datos.email === "" || datos.fechaNacimiento === "") {
    error = "Complete identificación, nombre, email y fecha de nacimiento.";
  } else if (!datos.email.includes("@")) {
    error = "Escriba un email válido.";
  } else if (identificacion_editando === null && existeIdentificacion(datos.identificacion)) {
    error = "Ya existe un estudiante con esa identificación.";
  }

  if (error !== "") {
    caja_errores.textContent = error;
    caja_errores.hidden = false;
    return;
  }

  if (identificacion_editando === null) {
    estudiantes.push(datos);
  } else {
    const posicion = estudiantes.findIndex(function (e) {
      return e.identificacion === identificacion_editando;
    });
    estudiantes[posicion] = datos;
  }

  guardar("estudiantes", estudiantes);
  pintarTabla();
  cerrarFormulario();
});

// ----- DELETE -----
function eliminarEstudiante(estudiante) {
  if (!confirm(`¿Eliminar al estudiante "${estudiante.nombre}"?`)) {
    return;
  }
  estudiantes = estudiantes.filter(function (e) {
    return e.identificacion !== estudiante.identificacion;
  });
  guardar("estudiantes", estudiantes);
  pintarTabla();
}

pintarTabla();
