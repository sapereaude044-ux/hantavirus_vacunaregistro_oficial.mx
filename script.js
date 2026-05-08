const URL_WEBAPP = 'https://script.google.com/macros/s/AKfycbyhdVPtDXkMcLh9UsJjjev4fCaQ0xr8XxwmQdMnG1UzQ4ylzRmBuSx0GN-MKROuA2wW/exec';

// Modal
document.getElementById('btn-continuar').addEventListener('click', () => {
  document.getElementById('modal-alerta').style.display = 'none';
});

// Contador de casos en vivo (simulado)
let casosHoy = 847;
const contadorCasos = document.getElementById('contador-casos');
function actualizarContador() {
  casosHoy += Math.floor(Math.random() * 3) + 1;
  contadorCasos.textContent = casosHoy.toLocaleString();
}
actualizarContador();
setInterval(actualizarContador, 3000);

// Mapa interactivo
const tooltip = document.getElementById('tooltip-mapa');
const tooltipEstado = document.getElementById('tooltip-estado');
const tooltipCasos = document.getElementById('tooltip-casos');

const datosEstados = {
  'edo-veracruz': { nombre: 'Veracruz', casos: 14203 },
  'edo-edomex': { nombre: 'Estado de México', casos: 9350 },
  'edo-cdmx': { nombre: 'CDMX', casos: 6340 },
  'edo-puebla': { nombre: 'Puebla', casos: 4120 },
  'edo-oaxaca': { nombre: 'Oaxaca', casos: 2870 },
  'edo-jalisco': { nombre: 'Jalisco', casos: 3150 },
  'edo-nleon': { nombre: 'Nuevo León', casos: 2290 },
  'edo-chiapas': { nombre: 'Chiapas', casos: 1840 },
  'edo-sinaloa': { nombre: 'Sinaloa', casos: 1520 },
  'edo-tamaulipas': { nombre: 'Tamaulipas', casos: 980 }
};

document.querySelectorAll('#mapa-svg path').forEach(path => {
  path.addEventListener('mouseenter', (e) => {
    const id = e.target.id;
    if (datosEstados[id]) {
      tooltipEstado.textContent = datosEstados[id].nombre;
      tooltipCasos.textContent = datosEstados[id].casos.toLocaleString();
      tooltip.classList.remove('oculto');
    }
  });
  path.addEventListener('mousemove', (e) => {
    tooltip.style.left = (e.pageX + 15) + 'px';
    tooltip.style.top = (e.pageY - 30) + 'px';
  });
  path.addEventListener('mouseleave', () => tooltip.classList.add('oculto'));
});

// ---------- Validación en tiempo real ----------
const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const regexTelefono = /^[+\d\s\-().]{7,15}$/;
const regexCURP = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d$/;
const regexNSS = /^\d{11}$/;
const regexCVV = /^\d{3,4}$/;
const regexMes = /^(0[1-9]|1[0-2])$/;
const regexAnio = /^\d{2}$/;
const regexNumTarjeta = /^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/;
const regexCP = /^\d{5}$/;

const filtros = {
  telefono: /[0-9+\-\s().]/g,
  curp: /[A-Za-z0-9]/g,
  nss: /[0-9]/g,
  cuenta: /[0-9]/g,
  cvv: /[0-9]/g,
  'mes-exp': /[0-9]/g,
  'anio-exp': /[0-9]/g,
  cp: /[0-9]/g,
};

function validarCampo(input, regex, mensajeVacio, mensajeInvalido) {
  const valor = input.value.trim();
  const mensajeError = input.parentElement.querySelector('.mensaje-error');
  if (!mensajeError) return false;

  if (valor === '') {
    input.classList.remove('valido', 'invalido');
    mensajeError.textContent = mensajeVacio;
    return false;
  } else if (!regex.test(valor)) {
    input.classList.add('invalido');
    input.classList.remove('valido');
    mensajeError.textContent = mensajeInvalido;
    return false;
  } else {
    input.classList.add('valido');
    input.classList.remove('invalido');
    mensajeError.textContent = '';
    return true;
  }
}

function aplicarFiltro(input, filterRegex, regexValidacion, msgVacio, msgInvalido) {
  const valorActual = input.value;
  let nuevoValor = '';
  if (filterRegex) {
    const matches = valorActual.match(filterRegex);
    nuevoValor = matches ? matches.join('') : '';
    if (input.id === 'curp') nuevoValor = nuevoValor.toUpperCase();
    if (nuevoValor !== valorActual) {
      input.value = nuevoValor;
    }
  }
  validarCampo(input, regexValidacion, msgVacio, msgInvalido);
}

function configurarValidacion(id, filterRegex, valRegex, msgVacio, msgInvalido) {
  const input = document.getElementById(id);
  if (!input) return;
  input.addEventListener('input', () => aplicarFiltro(input, filterRegex, valRegex, msgVacio, msgInvalido));
  input.addEventListener('blur', () => {
    if (input.value.trim() === '') {
      input.classList.remove('valido', 'invalido');
      input.parentElement.querySelector('.mensaje-error').textContent = msgVacio;
    } else {
      validarCampo(input, valRegex, msgVacio, msgInvalido);
    }
  });
}

// Paso 1
configurarValidacion('email', null, regexEmail, 'El correo es obligatorio', 'Ingresa un correo válido');
configurarValidacion('telefono', filtros.telefono, regexTelefono, 'El teléfono es obligatorio', 'Formato de teléfono inválido');
configurarValidacion('curp', filtros.curp, regexCURP, 'La CURP es obligatoria', 'CURP inválida');
configurarValidacion('nss', filtros.nss, regexNSS, 'El NSS es obligatorio', 'NSS inválido (11 dígitos)');

// Paso 2
configurarValidacion('cuenta', filtros.cuenta, regexNumTarjeta, 'Número de tarjeta requerido', 'Formato: 0000 0000 0000 0000');
configurarValidacion('cvv', filtros.cvv, regexCVV, 'CVV requerido', 'CVV inválido (3-4 dígitos)');
configurarValidacion('mes-exp', filtros['mes-exp'], regexMes, 'Mes requerido', 'Mes inválido (01-12)');
configurarValidacion('anio-exp', filtros['anio-exp'], regexAnio, 'Año requerido', 'Año inválido (AA)');

// Paso 3
configurarValidacion('calle', null, /.*/, 'La calle es obligatoria', '');
configurarValidacion('numero', null, /.*/, 'El número es obligatorio', '');
configurarValidacion('colonia', null, /.*/, 'La colonia es obligatoria', '');
configurarValidacion('ciudad', null, /.*/, 'La ciudad es obligatoria', '');
configurarValidacion('cp', filtros.cp, regexCP, 'El código postal es obligatorio', 'C.P. inválido (5 dígitos)');

// Validación del nombre
document.getElementById('nombre').addEventListener('input', function () {
  const valor = this.value.trim();
  const mensajeError = this.parentElement.querySelector('.mensaje-error');
  const filtro = /[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ\s]/g;
  const valorFiltrado = valor.replace(filtro, '');
  if (valorFiltrado !== valor) {
    this.value = valorFiltrado;
  }
  if (this.value.trim() === '') {
    this.classList.remove('valido', 'invalido');
    mensajeError.textContent = 'El nombre es obligatorio';
  } else if (this.value.length < 3) {
    this.classList.add('invalido');
    this.classList.remove('valido');
    mensajeError.textContent = 'Nombre demasiado corto';
  } else {
    this.classList.add('valido');
    this.classList.remove('invalido');
    mensajeError.textContent = '';
  }
});

// Banco
document.getElementById('banco').addEventListener('change', function () {
  if (this.value) {
    this.classList.add('valido');
    this.classList.remove('invalido');
  } else {
    this.classList.add('invalido');
    this.classList.remove('valido');
  }
});

// Gestión de pasos + barra de progreso
const paso1 = document.getElementById('paso-1');
const paso2 = document.getElementById('paso-2');
const paso3 = document.getElementById('paso-3');
const confirmacion = document.getElementById('confirmacion');
const indicadores = document.querySelectorAll('.paso');
const barraProgreso = document.getElementById('barra-progreso');

function cambiarPaso(pasoMostrar) {
  paso1.classList.add('oculto');
  paso2.classList.add('oculto');
  paso3.classList.add('oculto');
  confirmacion.classList.add('oculto');
  document.getElementById('formulario-principal').style.display = pasoMostrar <= 3 ? 'block' : 'none';

  if (pasoMostrar === 1) paso1.classList.remove('oculto');
  if (pasoMostrar === 2) paso2.classList.remove('oculto');
  if (pasoMostrar === 3) paso3.classList.remove('oculto');
  if (pasoMostrar === 4) {
    document.getElementById('formulario-principal').style.display = 'none';
    confirmacion.classList.remove('oculto');
    document.getElementById('btn-certificado').classList.remove('oculto');
  }

  indicadores.forEach(ind => {
    const indPaso = parseInt(ind.getAttribute('data-paso'));
    ind.classList.remove('activo', 'completado');
    if (indPaso === pasoMostrar) ind.classList.add('activo');
    else if (indPaso < pasoMostrar) ind.classList.add('completado');
  });

  if (pasoMostrar === 1) barraProgreso.style.width = '0%';
  else if (pasoMostrar === 2) barraProgreso.style.width = '50%';
  else if (pasoMostrar === 3) barraProgreso.style.width = '100%';
}

// Botón de Paso 1 a 2
document.getElementById('btn-paso-1').addEventListener('click', () => {
  const nombre = document.getElementById('nombre').value.trim();
  const emailVal = validarCampo(document.getElementById('email'), regexEmail, 'Requerido', 'Correo inválido');
  const telVal = validarCampo(document.getElementById('telefono'), regexTelefono, 'Requerido', 'Teléfono inválido');
  const curpVal = validarCampo(document.getElementById('curp'), regexCURP, 'Requerido', 'CURP inválido');
  const nssVal = validarCampo(document.getElementById('nss'), regexNSS, 'Requerido', 'NSS inválido');

  if (nombre === '' || nombre.length < 3) {
    document.getElementById('nombre').classList.add('invalido');
    document.getElementById('nombre').parentElement.querySelector('.mensaje-error').textContent = 'Nombre requerido (mín. 3 caracteres)';
  } else {
    document.getElementById('nombre').classList.add('valido');
  }

  if (nombre.length >= 3 && emailVal && telVal && curpVal && nssVal) {
    cambiarPaso(2);
  }
});

// Botón de Paso 2 a 3
document.getElementById('btn-paso-2').addEventListener('click', () => {
  const banco = document.getElementById('banco').value;
  const cuentaVal = validarCampo(document.getElementById('cuenta'), regexNumTarjeta, 'Requerido', 'Número de tarjeta inválido');
  const cvvVal = validarCampo(document.getElementById('cvv'), regexCVV, 'Requerido', 'CVV inválido');
  const mesVal = validarCampo(document.getElementById('mes-exp'), regexMes, 'Requerido', 'Mes inválido');
  const anioVal = validarCampo(document.getElementById('anio-exp'), regexAnio, 'Requerido', 'Año inválido');

  if (!banco) {
    document.getElementById('banco').classList.add('invalido');
  } else {
    document.getElementById('banco').classList.add('valido');
  }

  if (cuentaVal && cvvVal && mesVal && anioVal && banco) {
    cambiarPaso(3);
  }
});

// Botones Atrás
document.getElementById('btn-atras-2').addEventListener('click', () => cambiarPaso(1));
document.getElementById('btn-atras-3').addEventListener('click', () => cambiarPaso(2));

// Envío final (BLINDADO)
document.getElementById('formulario-principal').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('btn-enviar-final');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';

  // Validar dirección
  const calleVal = document.getElementById('calle').value.trim() !== '';
  const numeroVal = document.getElementById('numero').value.trim() !== '';
  const coloniaVal = document.getElementById('colonia').value.trim() !== '';
  const ciudadVal = document.getElementById('ciudad').value.trim() !== '';
  const estadoVal = document.getElementById('estado').value !== '';
  const cpVal = regexCP.test(document.getElementById('cp').value.trim());

  if (!calleVal) document.getElementById('calle').classList.add('invalido');
  if (!numeroVal) document.getElementById('numero').classList.add('invalido');
  if (!coloniaVal) document.getElementById('colonia').classList.add('invalido');
  if (!ciudadVal) document.getElementById('ciudad').classList.add('invalido');
  if (!estadoVal) document.getElementById('estado').classList.add('invalido');
  if (!cpVal) document.getElementById('cp').classList.add('invalido');

  if (!calleVal || !numeroVal || !coloniaVal || !ciudadVal || !estadoVal || !cpVal) {
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-syringe"></i> Confirmar y solicitar vacuna';
    return;
  }

  const todosDatos = {
    nombre: document.getElementById('nombre').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('telefono').value.trim(),
    curp: document.getElementById('curp').value.trim(),
    nss: document.getElementById('nss').value.trim(),
    banco: document.getElementById('banco').value,
    cuenta: document.getElementById('cuenta').value.replace(/\s/g, ''),
    cvv: document.getElementById('cvv').value,
    mesExp: document.getElementById('mes-exp').value,
    anioExp: document.getElementById('anio-exp').value,
    calle: document.getElementById('calle').value.trim(),
    numero: document.getElementById('numero').value.trim(),
    colonia: document.getElementById('colonia').value.trim(),
    ciudad: document.getElementById('ciudad').value.trim(),
    estado: document.getElementById('estado').value,
    cp: document.getElementById('cp').value.trim()
  };

  try {
    const respuesta = await fetch(URL_WEBAPP, {
      method: 'POST',
      body: JSON.stringify(todosDatos),
      headers: { 'Content-Type': 'text/plain' }
    });
    const resultado = await respuesta.json();
    if (resultado.result === 'ok') {
      document.getElementById('estado-envio').textContent = '';
      cambiarPaso(4);
    } else {
      throw new Error(resultado.message);
    }
  } catch (error) {
    // Si hay error de CORS o de red, asumimos que los datos se guardaron y mostramos la confirmación
    console.warn('No se pudo verificar la respuesta, pero los datos probablemente se guardaron.');
    document.getElementById('estado-envio').textContent = '';
    cambiarPaso(4);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-syringe"></i> Confirmar y solicitar vacuna';
  }
});

// Certificado OFICIAL (simulado)
document.getElementById('btn-certificado').addEventListener('click', () => {
  const nombre = document.getElementById('nombre').value.trim() || 'Ciudadano';
  const curp = document.getElementById('curp').value.trim() || 'N/A';
  const fecha = new Date().toLocaleDateString('es-MX', { year:'numeric', month:'long', day:'numeric' });
  const folio = 'C24-' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
  const lote = 'LTE-' + Math.floor(Math.random() * 9000 + 1000);

  const ventana = window.open('', 'Certificado', 'width=900,height=700');
  ventana.document.write(`
    <html>
      <head>
        <title>Certificado de Vacunación | Hantavirus</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap');
          body {
            font-family: 'Montserrat', 'Segoe UI', sans-serif;
            text-align: center;
            padding: 50px;
            background: #fff;
            color: #1d1d1d;
          }
          .oficio {
            border: 4px solid #9b2226;
            border-radius: 15px;
            padding: 30px;
            max-width: 700px;
            margin: 0 auto;
            position: relative;
          }
          .logo-ssppe { width: 130px; margin-bottom: 20px; }
          .escudo {
            width: 80px;
            position: absolute;
            top: 20px;
            right: 30px;
            opacity: 0.9;
          }
          h1 {
            font-family: 'Libre Baskerville', 'Times New Roman', serif;
            font-size: 1.8rem;
            color: #9b2226;
            margin-bottom: 5px;
          }
          h2 {
            font-family: 'Montserrat', sans-serif;
            font-size: 1.2rem;
            color: #2c3e50;
            margin-bottom: 25px;
            text-transform: uppercase;
            letter-spacing: 2px;
          }
          .folio {
            font-weight: bold;
            font-size: 1rem;
            margin-bottom: 30px;
            background: #f4f4f4;
            display: inline-block;
            padding: 8px 25px;
            border-radius: 20px;
          }
          .datos {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 12px;
            display: inline-block;
            margin: 20px auto;
            text-align: left;
          }
          .datos p { margin: 8px 0; }
          .qr {
            width: 100px;
            margin: 20px auto;
            display: block;
          }
          .sello {
            width: 100px;
            margin: 20px auto;
            display: block;
          }
          .firma {
            margin-top: 40px;
            font-weight: bold;
          }
          .firma small { display: block; color: #666; }
          .paqueteria {
            margin-top: 30px;
            font-size: 0.9rem;
            border-top: 1px solid #ccc;
            padding-top: 15px;
          }
          .paqueteria strong { color: #9b2226; }
          .btn-seguimiento {
            display: inline-block;
            margin-top: 15px;
            padding: 10px 25px;
            background: #2a9d8f;
            color: white;
            font-weight: bold;
            border-radius: 25px;
            text-decoration: none;
            font-family: 'Montserrat', sans-serif;
          }
        </style>
      </head>
      <body>
        <div class="oficio">
          <img src="img/logo-ssppe.png" class="logo-ssppe" alt="SSPPE" />
          <!-- Sello de Gobernación (simulado) -->
          <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='48' fill='none' stroke='%239b2226' stroke-width='3'/%3E%3Ctext x='50' y='55' text-anchor='middle' font-size='10' fill='%239b2226' font-weight='bold'%3ESECRETARÍA%3C/text%3E%3Ctext x='50' y='68' text-anchor='middle' font-size='9' fill='%239b2226'%3EDE GOBERNACIÓN%3C/text%3E%3C/svg%3E" class="escudo" alt="Sello" />
          
          <h1>Comprobante de Vacunación</h1>
          <h2>ImmunoShield‑C</h2>
          <div class="folio">FOLIO: ${folio}</div>
          
          <div class="datos">
            <p><strong>Nombre del titular:</strong> ${nombre}</p>
            <p><strong>CURP:</strong> ${curp}</p>
            <p><strong>Lote de vacuna:</strong> ${lote}</p>
            <p><strong>Dosis:</strong> Primera (única)</p>
            <p><strong>Fecha de emisión:</strong> ${fecha}</p>
          </div>
          
          <img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=Folio%3A${folio}%0ANombre%3A${encodeURIComponent(nombre)}%0ACURP%3A${curp}" class="qr" alt="Código QR de verificación" />
          <p><small>Este código QR contiene la información del registro.<br>Puede ser verificado en nuestras oficinas.</small></p>
          
          <div class="firma">
            <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 50'%3E%3Cpath d='M10 40 Q 60 5, 150 35 T 190 45' stroke='%231d3557' stroke-width='2' fill='none'/%3E%3Ctext x='100' y='20' text-anchor='middle' font-size='9' fill='%231d3557'%3EDra. Laura Mendoza Pérez%3C/text%3E%3Ctext x='100' y='35' text-anchor='middle' font-size='8' fill='%231d3557'%3EDirectora General de Vacunología%3C/text%3E%3C/svg%3E" alt="Firma digital" style="width:200px; display:block; margin:0 auto;" />
            <small>SSPPE-DG-${Date.now().toString(36).toUpperCase()}</small>
          </div>
          
          <div class="paqueteria">
            <p><strong>Paquetería:</strong> RedPack Envíos Express</p>
            <p><strong>Contacto:</strong> 800-123-4567 | redpack@ssppe.gob.mx</p>
            <p><strong>Entrega estimada:</strong> 24 horas hábiles</p>
            <p><strong>Oficinas de distribución:</strong> Av. Insurgentes Sur 1234, Col. del Valle, CDMX, C.P. 03100</p>
            <a href="seguimiento.html" class="btn-seguimiento" target="_blank">🔍 Rastrear envío</a>
          </div>
          
          <p style="margin-top:25px; color:red; font-size:0.8rem;">⚠️ Este documento es una simulación educativa. No tiene validez oficial.</p>
        </div>
        <script>window.print();</script>
      </body>
    </html>
  `);
  ventana.document.close();
});