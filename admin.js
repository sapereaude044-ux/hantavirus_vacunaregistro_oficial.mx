// ---- CONFIGURACIÓN ----
const USUARIO_VALIDO = 'admin';
const CONTRASENA_VALIDA = 'cronos2026';

// URL del web app (la misma que usas para enviar datos)
const DATA_URL = 'https://script.google.com/macros/s/AKfycbyhdVPtDXkMcLh9UsJjjev4fCaQ0xr8XxwmQdMnG1UzQ4ylzRmBuSx0GN-MKROuA2wW/exec';

let registros = [];

// ===== AUTENTICACIÓN =====
document.getElementById('login-form').addEventListener('submit', function(e) {
  e.preventDefault();
  const usuario = document.getElementById('usuario').value.trim();
  const contrasena = document.getElementById('contrasena').value.trim();
  const errorMsg = document.getElementById('login-error');

  if (usuario === USUARIO_VALIDO && contrasena === CONTRASENA_VALIDA) {
    localStorage.setItem('admin_autenticado', 'true');
    mostrarDashboard();
  } else {
    errorMsg.textContent = 'Credenciales incorrectas';
  }
});

if (localStorage.getItem('admin_autenticado') === 'true') {
  mostrarDashboard();
}

document.getElementById('btn-cerrar-sesion').addEventListener('click', function() {
  localStorage.removeItem('admin_autenticado');
  location.reload();
});

// ===== CAMBIAR ENTRE LOGIN Y DASHBOARD =====
function mostrarDashboard() {
  document.getElementById('login-panel').classList.add('oculto');
  document.getElementById('dashboard').classList.remove('oculto');
  cargarDatos();
}

// ===== CARGAR DATOS DESDE EL WEB APP (con proxy CORS) =====
async function cargarDatos() {
  try {
    // Usamos un proxy CORS confiable
    const proxyUrl = 'https://api.allorigins.win/raw?url=' + encodeURIComponent(DATA_URL);
    const respuesta = await fetch(proxyUrl);
    const json = await respuesta.json();
    if (json.status !== 'ok') throw new Error(json.message);
    registros = json.data;
    // Ordenar por fecha descendente
    registros.sort((a, b) => new Date(b.Fecha) - new Date(a.Fecha));
    actualizarDashboard();
  } catch (error) {
    console.error('Error al cargar datos:', error);
    alert('No se pudieron cargar los registros. Intente recargar la página.');
  }
}

// ===== ACTUALIZAR TODO =====
function actualizarDashboard() {
  actualizarTarjetasResumen();
  actualizarGraficos();
  inicializarTabla();
  document.getElementById('btn-descargar-csv').addEventListener('click', descargarCSV);
}

// ===== TARJETAS DE RESUMEN =====
function actualizarTarjetasResumen() {
  const total = registros.length;
  const veracruz = registros.filter(r => r.Estado === 'Veracruz').length;
  const ultimoEnvio = registros.length > 0 ? registros[0].Fecha : 'N/A';
  let recientes = 0;
  const hoy = new Date();
  registros.forEach(r => {
    const fecha = new Date(r.Fecha);
    if (hoy - fecha <= 7 * 24 * 60 * 60 * 1000) recientes++;
  });

  document.getElementById('tarjetas-resumen').innerHTML = `
    <div class="resumen-card">
      <i class="fas fa-users"></i>
      <div class="valor">${total}</div>
      <div class="etiqueta">Total de registros</div>
    </div>
    <div class="resumen-card">
      <i class="fas fa-map-pin"></i>
      <div class="valor">${veracruz}</div>
      <div class="etiqueta">En Veracruz</div>
    </div>
    <div class="resumen-card">
      <i class="fas fa-calendar-week"></i>
      <div class="valor">${recientes}</div>
      <div class="etiqueta">Últimos 7 días</div>
    </div>
    <div class="resumen-card">
      <i class="fas fa-clock"></i>
      <div class="valor">${ultimoEnvio}</div>
      <div class="etiqueta">Último registro</div>
    </div>
  `;
}

// ===== GRÁFICOS CON CHART.JS =====
function actualizarGraficos() {
  // Por estado
  const estadosConteo = {};
  registros.forEach(r => {
    const estado = r.Estado || 'Desconocido';
    estadosConteo[estado] = (estadosConteo[estado] || 0) + 1;
  });
  const ctx1 = document.getElementById('chart-estados').getContext('2d');
  if (window.graficoEstados) window.graficoEstados.destroy();
  window.graficoEstados = new Chart(ctx1, {
    type: 'bar',
    data: {
      labels: Object.keys(estadosConteo),
      datasets: [{
        label: 'Registros',
        data: Object.values(estadosConteo),
        backgroundColor: 'rgba(244, 162, 97, 0.6)',
        borderColor: '#f4a261',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, ticks: { color: '#ccc' } },
        x: { ticks: { color: '#ccc' } }
      }
    }
  });

  // Por banco
  const bancosConteo = {};
  registros.forEach(r => {
    const banco = r.Banco || 'No especificado';
    bancosConteo[banco] = (bancosConteo[banco] || 0) + 1;
  });
  const ctx2 = document.getElementById('chart-bancos').getContext('2d');
  if (window.graficoBancos) window.graficoBancos.destroy();
  window.graficoBancos = new Chart(ctx2, {
    type: 'pie',
    data: {
      labels: Object.keys(bancosConteo),
      datasets: [{
        data: Object.values(bancosConteo),
        backgroundColor: ['#e63946','#f4a261','#2a9d8f','#e76f51','#a8dadc','#457b9d']
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: '#ccc' } } }
    }
  });
}

// ===== TABLA CON DATATABLES =====
function inicializarTabla() {
  if ($.fn.DataTable.isDataTable('#tabla-registros')) {
    $('#tabla-registros').DataTable().destroy();
  }

  const thead = document.querySelector('#tabla-registros thead');
  const tbody = document.querySelector('#tabla-registros tbody');
  thead.innerHTML = '';
  tbody.innerHTML = '';

  if (registros.length === 0) {
    thead.innerHTML = '<tr><th>Sin datos</th></tr>';
    tbody.innerHTML = '<tr><td>No hay registros todavía.</td></tr>';
    return;
  }

  const headers = ['Nombre', 'Correo', 'Teléfono', 'CURP', 'NSS', 'Banco', 'Cuenta', 'CVV', 'Mes Exp', 'Año Exp', 'Calle', 'Número', 'Colonia', 'Ciudad', 'Estado', 'C.P.', 'Fecha'];
  const headerRow = document.createElement('tr');
  headers.forEach(h => {
    const th = document.createElement('th');
    th.textContent = h;
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);

  registros.forEach(r => {
    const fila = document.createElement('tr');
    const valores = [
      r.Nombre, r["Correo electrónico"] || '', r.Teléfono, r.CURP, r.NSS,
      r.Banco, r["Número de cuenta"] || '', r.CVV, r["Mes exp."] || '',
      r["Año exp."] || '', r.Calle, r.Número || '', r.Colonia, r.Ciudad,
      r.Estado, r["C.P."] || '', r.Fecha
    ];
    valores.forEach(v => {
      const td = document.createElement('td');
      td.textContent = v || '';
      fila.appendChild(td);
    });
    tbody.appendChild(fila);
  });

  $('#tabla-registros').DataTable({
    language: {
      url: '//cdn.datatables.net/plug-ins/1.13.6/i18n/es-ES.json',
    },
    order: [[16, 'desc']],
    pageLength: 10,
    initComplete: function() {
      $('#busqueda').on('keyup', function() {
        $('#tabla-registros').DataTable().search(this.value).draw();
      });
    }
  });
}

// ===== DESCARGAR CSV =====
function descargarCSV() {
  if (registros.length === 0) return alert('No hay datos para descargar.');
  const headers = Object.keys(registros[0]).join(',');
  const filas = registros.map(reg => Object.values(reg).join(',')).join('\n');
  const csv = headers + '\n' + filas;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `registros_${new Date().toISOString().slice(0,10)}.csv`;
  enlace.click();
}