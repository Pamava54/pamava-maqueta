/* =====================================================
   PAMAVA - Comportamiento de la maqueta
   Los datos son de ejemplo: aquí no se guarda nada.
   En el sistema real, Django valida y guarda en PostgreSQL.
   ===================================================== */

// 1. AYUDAS
const buscar = (id) => document.getElementById(id);
const pesos = (n) => "$\u00a0" + Math.round(n).toLocaleString("es-CO");
const numero = (texto) => Number(String(texto).replace(/\D/g, "")) || 0;

function avisar(texto, esError) {
  const aviso = buscar("aviso");
  aviso.textContent = texto;
  aviso.classList.toggle("error", Boolean(esError));
}

// Muestra u oculta el error de un campo (clases de Bootstrap)
function marcar(id, mensaje) {
  const campo = buscar(id);
  campo.classList.toggle("is-invalid", mensaje !== "");
  campo.setAttribute("aria-invalid", mensaje !== "");
  buscar(id + "-error").textContent = mensaje;
  return mensaje === "" ? 0 : 1;
}

// 2. INICIO DE SESIÓN
if (buscar("form-ingreso")) {
  let intentos = 3;
  buscar("form-ingreso").addEventListener("submit", function (evento) {
    evento.preventDefault();
    if (intentos === 0) return avisar("Usuario bloqueado por intentos fallidos. Pida al administrador que lo desbloquee.", true);
    const faltan =
      marcar("usuario", buscar("usuario").value.trim() ? "" : "Falta el usuario. Escríbalo para continuar.") +
      marcar("clave", buscar("clave").value ? "" : "Falta la contraseña. Escríbala para continuar.");
    if (faltan > 0) return avisar("Revise los campos marcados.", true);
    if (buscar("usuario").value.trim() === "admin" && buscar("clave").value === "pamava") {
      avisar("Verificando… Espere un momento.");
      setTimeout(function () { location.href = "panel.html"; }, 700);
    } else {
      intentos = intentos - 1;
      avisar(intentos > 0
        ? "El usuario o la contraseña no coinciden. Intentos restantes: " + intentos + "."
        : "Usuario bloqueado por intentos fallidos. Pida al administrador que lo desbloquee.", true);
    }
  });
}

// 3. REGISTRO DE USUARIO
if (buscar("form-registro")) {
  buscar("form-registro").addEventListener("submit", function (evento) {
    evento.preventDefault();
    const valor = (id) => buscar(id).value.trim();
    const letras = /^[\p{L} '-]{2,}$/u;
    const hoy = new Date();
    const fechaHoy = [hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
    const errores =
      marcar("nombres", letras.test(valor("nombres")) ? "" : "Escriba los nombres solo con letras.") +
      marcar("apellidos", letras.test(valor("apellidos")) ? "" : "Escriba los apellidos solo con letras.") +
      marcar("cedula", /^\d{6,10}$/.test(valor("cedula")) ? "" : "Escriba de 6 a 10 números, sin puntos.") +
      marcar("nacimiento", valor("nacimiento") && valor("nacimiento") < fechaHoy ? "" : "Elija una fecha anterior a hoy.") +
      marcar("correo", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor("correo")) ? "" : "Escriba el correo como nombre@correo.com.") +
      marcar("contrasena", buscar("contrasena").value.length >= 8 ? "" : "Use mínimo 8 caracteres.");
    if (errores > 0) {
      avisar("Campos por corregir: " + errores + ".", true);
      document.querySelector(".is-invalid").focus();
    } else {
      avisar("Datos correctos. En el sistema real aquí se guardaría el usuario.");
    }
  });
}

// 4. BOTONES QUE SOLO CONFIRMAN: el mensaje está en el HTML (data-aviso)
document.querySelectorAll("[data-aviso]").forEach(function (boton) {
  boton.addEventListener("click", function () { avisar(boton.dataset.aviso); });
});

// 5. INVENTARIO: filtra las filas mientras se escribe
if (buscar("buscar-producto")) {
  buscar("buscar-producto").addEventListener("input", function () {
    const texto = this.value.toLowerCase();
    let visibles = 0;
    document.querySelectorAll("#tabla-inventario tbody tr").forEach(function (fila) {
      fila.hidden = !fila.textContent.toLowerCase().includes(texto);
      if (!fila.hidden) visibles = visibles + 1;
    });
    avisar(visibles === 0 ? "No hay productos con ese nombre o código." : "", true);
  });
}

// 6. PRECIOS: costo + margen + IVA
if (buscar("costo")) {
  const calcular = function () {
    const base = numero(buscar("costo").value) * (1 + numero(buscar("margen").value) / 100);
    buscar("precio").textContent = pesos(base * (1 + numero(buscar("iva").value) / 100));
    buscar("sin-iva").textContent = "Antes de IVA: " + pesos(base);
  };
  ["costo", "margen", "iva"].forEach((id) => buscar(id).addEventListener("input", calcular));
  calcular();
}

// 7. CAJA: cambio en efectivo. F4 lleva al pago
if (buscar("recibe")) {
  const TOTAL = 37740;
  const calcular = function () {
    const cambio = numero(buscar("recibe").value) - TOTAL;
    buscar("cambio").textContent = cambio < 0 ? "Faltan " + pesos(-cambio) : "Cambio: " + pesos(cambio);
    return cambio;
  };
  buscar("recibe").addEventListener("input", calcular);
  buscar("pagar").addEventListener("click", function () {
    if (calcular() < 0) { avisar("El pago está incompleto. Reciba el valor que falta.", true); buscar("recibe").focus(); }
    else avisar("Venta registrada. Se generó el comprobante y se descontó el inventario.");
  });
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "F4") { evento.preventDefault(); buscar("recibe").focus(); }
  });
  calcular();
}

// 8. CIERRE: faltante o sobrante
if (buscar("contado")) {
  const ESPERADO = 542300;
  const calcular = function () {
    const diferencia = numero(buscar("contado").value) - ESPERADO;
    buscar("diferencia").textContent = diferencia === 0 ? "La caja cuadra."
      : (diferencia < 0 ? "Faltante: " : "Sobrante: ") + pesos(Math.abs(diferencia));
  };
  buscar("contado").addEventListener("input", calcular);
  calcular();
}
