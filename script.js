// ======= Usuarios demo (frontend) =======
const USERS = [
  { email:'admin@casuarinas.edu',   pass:'1234', nombre:'Adrian', rol:'admin'    },
  { email:'soporte@casuarinas.edu', pass:'1234', nombre:'Enrique', rol:'soporte'  },
  { email:'prof@casuarinas.edu',    pass:'1234', nombre:'Prof. López', rol:'profesor', reporterKey:'Prof. López' },
];
let currentUser = null;

// ======= Datos simulados (tu array original) =======
let tickets = [];

async function loadTickets(){
  const res = await fetch("getTickets.php");
  tickets = await res.json();
  applyFilters();
  refreshDashboard();
}

// Cada 5 segundos actualiza la lista de tickets automáticamente
setInterval(() => {
  loadTickets();
}, 1000);

// ======= Utilidades UI (tuyas - requeridas) =======
const el = sel => document.querySelector(sel);
const els = sel => Array.from(document.querySelectorAll(sel));
const tbody = el('#tbody');
let currentTicketId = null;

function priClass(p){ return p==="Baja"?"pri-low": p==="Media"?"pri-med": p==="Alta"?"pri-high":"pri-urg"; }
function statusBadge(s){
  const base = 'badge ';
  if(s==="Pendiente") return base+"status-open";
  if(s==="En proceso") return base+"status-inp";
  if(s==="Resuelto"||s==="Cerrado") return base+"status-sol";
  return 'badge';
}

// ======= Render tabla (sin cambios visuales) =======
function renderRows(list){
  tbody.innerHTML = '';
  list.forEach(t=>{
    const tr = document.createElement('tr');
    tr.className='row';
    tr.innerHTML = `
      <td><div class="badge">#${t.id}</div></td>
      <td><b>${t.titulo}</b></td>
      <td>${t.profesor}</td>
      <td><span class="badge">${t.categoria}</span></td>
      <td><span class="badge ${priClass(t.prioridad)}">${t.prioridad}</span></td>
      <td><span class="${statusBadge(t.estado)}">${t.estado}</span></td>
      <td>${t.asignado}</td>
      <td>${t.actualizado}</td>
      <td><button class="btn" data-open-ticket="${t.id}">Abrir</button></td>
    `;
    tbody.appendChild(tr);
  });
  updateKPIs(list);
}

function updateKPIs(list){
  el('#kAbiertos').textContent = list.filter(x=>x.estado==='Pendiente').length;
  el('#kProceso').textContent = list.filter(x=>x.estado==='En proceso').length;
  el('#kResueltos').textContent = list.filter(x=>x.estado==='Resuelto').length;
}

// ======= Filtros (añadimos alcance por rol profesor) =======
function applyFilters(){
  const q = el('#q').value.toLowerCase().trim();
  const e = el('#fEstado').value;
  const p = el('#fPrioridad').value;
  const c = el('#fCategoria').value;
  const r = el('#fProfesor').value.toLowerCase().trim();

  let filtered = tickets.filter(t=>
    (!e || t.estado===e) &&
    (!p || t.prioridad===p) &&
    (!c || t.categoria===c) &&
    (!r || t.profesor.toLowerCase().includes(r)) &&
    (!q || (t.id.toLowerCase().includes(q) || t.titulo.toLowerCase().includes(q) || t.profesor.toLowerCase().includes(q)))
  );

  // Si es profesor, solo ve los suyos
  if(currentUser?.rol === 'profesor'){
    const key = currentUser.reporterKey || currentUser.nombre;
    filtered = filtered.filter(t => t.profesor.toLowerCase().includes((key||'').toLowerCase()));
  }

  renderRows(filtered);
}

['#q','#fEstado','#fPrioridad','#fCategoria','#fProfesor'].forEach(s=>{
  el(s).addEventListener('input', applyFilters);
  el(s).addEventListener('change', applyFilters);
});

// ======= Modal handlers =======
function openModal(id){ el('#'+id).style.display='grid'; }
function closeModal(target){ const overlay = target.closest('.overlay'); if(overlay) overlay.style.display='none'; }

els('[data-open]').forEach(a=> a.addEventListener('click', e=>{ e.preventDefault(); openModal(a.dataset.open); }));
els('[data-close]').forEach(b=> b.addEventListener('click', e=>{ e.preventDefault(); closeModal(e.currentTarget); }));

// Abrir ticket desde la tabla
document.addEventListener('click', (e)=>{
  const btn = e.target.closest('[data-open-ticket]');
  if(!btn) return;
  const id = btn.getAttribute('data-open-ticket');
  const t = tickets.find(x=>x.id===id);
  if(!t) return;

  currentTicketId = parseInt(t.id.replace("T-", ""), 10);

  el('#ticketId').textContent = '#'+t.id;
  el('#ticketTitle').textContent = t.titulo;
  el('#ticketMeta').textContent = `${t.profesor} • Actualizado ${t.actualizado}`;
  el('#ticketDesc').textContent = t.desc;
  el('#sidePriority').textContent = t.prioridad;
  el('#sidePriority').className = 'badge '+priClass(t.prioridad);
  el('#changeStatus').value = '';
  el('#changeAssignee').value = '';
  openModal('ticketModal');
});

function nowStr(){
  const now = new Date();
  const d = now.toLocaleDateString();
  const hm = now.toLocaleTimeString().slice(0,5);
  return `${d} ${hm}`;
}

// Añadir comentario
el('#btnAddComment').addEventListener('click', ()=>{
  const txt = el('#newComment').value.trim();
  if(!txt) return;
  const div = document.createElement('div');
  div.className='event';
  const now = new Date();
  const hh = String(now.getHours()).padStart(2,'0');
  const mm = String(now.getMinutes()).padStart(2,'0');
  div.innerHTML = `<span class="dot"></span><div><div>${txt}</div><div class="meta">${now.toLocaleDateString()} ${hh}:${mm}</div></div>`;
  el('#ticketComments').prepend(div);
  el('#newComment').value='';

  if(currentTicketId){
    const t = tickets.find(x=>x.id===currentTicketId);
    if(t){
      t.actualizado = nowStr();
      el('#ticketMeta').textContent = `${t.profesor} • Actualizado ${t.actualizado}`;
      applyFilters();
      refreshDashboard(); // si señor 
    }
  }
});


// Cambiar estado
el('#changeStatus').addEventListener('change', async (ev)=>{
  const val = ev.target.value; if(!val) return;
  if(!currentTicketId) return;

  const res = await fetch("updateTicket.php", {
    method: "POST",
    body: new URLSearchParams({id: currentTicketId, estado: val})
  });
  const result = await res.json();

  if(result.status === 'ok'){
    const t = tickets.find(x=>x.id===currentTicketId);
    if(t){ t.estado = val; t.actualizado = nowStr(); }

    el('#ticketMeta').textContent = `${t.profesor} • Actualizado ${t.actualizado}`;
    applyFilters();
    refreshDashboard();
  } else {
    alert("Error actualizando ticket: "+result.message);
  }
});

// Cambiar estado
el('#changeStatus').addEventListener('change', async (ev)=>{
  const val = ev.target.value; 
  if(!val) return;
  if(!currentTicketId) return;

  const res = await fetch("updateTicket.php", {
    method: "POST",
    body: new URLSearchParams({id: currentTicketId, estado: val})
  });
  const result = await res.json();

  if(result.status === 'ok'){
    const t = tickets.find(x=>x.id===currentTicketId);
    if(t){ 
      t.estado = val; 
      t.actualizado = nowStr(); 
    }

    el('#ticketMeta').textContent = `${t.profesor} • Actualizado ${t.actualizado}`;
    applyFilters();
    refreshDashboard();

    // 🔥 refrescar barra del soporte asignado (si tiene asignado)
    if(t.asignado && t.asignado !== "-"){
      renderBarChart(t.asignado);
    }

  } else {
    alert("Error actualizando ticket: "+result.message);
  }
});


// Cambiar asignado
el('#changeAssignee').addEventListener('change', async (ev)=>{
  const val = ev.target.value; 
  if(!val) return;
  if(!currentTicketId) return;

  const res = await fetch("updateTicket.php", {
    method: "POST",
    body: new URLSearchParams({id: currentTicketId, asignado: val})
  });
  const result = await res.json();

  if(result.status === 'ok'){
    const t = tickets.find(x=>x.id===currentTicketId);
    if(t){ 
      t.asignado = val; 
      t.actualizado = nowStr(); 
    }

    el('#ticketMeta').textContent = `${t.profesor} • Actualizado ${t.actualizado}`;
    applyFilters();
    refreshDashboard();

    // 🔥 refrescar la barra de ese soporte
    renderBarChart(val);

  } else {
    alert("Error actualizando ticket: "+result.message);
  }
});


// Crear ticket

el('#formNew').addEventListener('submit', async (ev)=>{
  ev.preventDefault();
  const formData = new FormData(ev.target);

  const res = await fetch("addTicket.php", {
    method: "POST",
    body: formData
  });

  const result = await res.json();

  if(result.status === "ok"){
    alert("✅ Ticket creado correctamente");
    closeModal(ev.target);
    loadTickets(); // recargar lista desde la BD
  } else {
    alert("❌ Error: " + result.message);
  }
});

// ==========================
// Crear Solicitud
// ==========================
el('#formSolicitudes').addEventListener('submit', async (ev) => {
  ev.preventDefault();

  // Antes de enviar, setea el hidden con el nombre del usuario actual
  el("#profSolicitante").value = currentUser?.nombre || "";

  // Tomamos todos los valores del formulario (usa los name="")
  const formData = new FormData(ev.target);

  const fileInput = document.getElementById("archivoTicket");
if (fileInput.files.length > 0) {
  formData.append("archivo", fileInput.files[0]);
}


  const res = await fetch("addRequest.php", {                     
    method: "POST",
    body: formData
  });

  const result = await res.json();

  if (result.status === "ok") {
    alert("✅ Solicitud creada correctamente");
    ev.target.reset();
    loadSolicitudes(); // recargar lista desde la BD
  } else {
    alert("❌ Error: " + result.message);
  }
});



// Exportar CSV
el('#exportCSV').addEventListener('click', ()=>{
  const rows = [
    ['id','titulo','profesor','categoria','prioridad','estado','asignado','actualizado']
  ].concat(tickets.map(t=>[t.id,t.titulo,t.profesor,t.categoria,t.prioridad,t.estado,t.asignado,t.actualizado,t.apertura,t.cierre]));
  const csv = rows.map(r=>r.map(x=>`"${String(x).replaceAll('"','\\"')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'tickets.csv'; a.click();
  URL.revokeObjectURL(url);
});

// Cerrar modales al hacer click fuera
els('.overlay').forEach(ov=>{
  ov.addEventListener('click', (e)=>{ if(e.target===ov) ov.style.display='none'; });
});

// ---------- DASHBOARD ----------
let chartEstado;// ---------- siseñor ----------
let chartSoporte1, chartSoporte2;

function getEstadoCounts(){
  const estados = ['Pendiente','En proceso','Resuelto','Cerrado'];
  const counts = estados.map(s => tickets.filter(t=>t.estado===s).length);
  return { estados, counts };
}

// ---------- siseñor ----------

function getSoporteData(nombre) {
  const estados = ['Pendiente','En proceso','Resuelto','Cerrado'];
  const counts = estados.map(s => tickets.filter(t => t.asignado === nombre && t.estado === s).length);
  return { estados, counts };
}

function refreshSoporteCharts() {
  const soportes = ["Enrique", "Adrian"]; // 👈 cámbialos por los nombres de tu BD
  const css = getComputedStyle(document.documentElement);
  const colors = [
    css.getPropertyValue('--info').trim() || '#3b82f6',
    css.getPropertyValue('--warn').trim() || '#f59e0b',
    css.getPropertyValue('--brand').trim() || '#22c55e',
    css.getPropertyValue('--danger').trim() || '#ef4444',
  ];
  const textColor = css.getPropertyValue('--text').trim() || '#e7eef8';

  soportes.forEach((nombre, idx) => {
    const { estados, counts } = getSoporteData(nombre);
    const ctx = document.getElementById(idx === 0 ? 'chartSoporte1' : 'chartSoporte2').getContext('2d');

    if ((idx === 0 && !chartSoporte1) || (idx === 1 && !chartSoporte2)) {
      const newChart = new Chart(ctx, {
        type: 'bar',
        data: { labels: estados, datasets: [{ data: counts, backgroundColor: colors }] },
        options: {
          indexAxis: 'y',
          plugins: { legend: { display: false }, title: { display: true, text: nombre, color: textColor } },
          scales: { x: { ticks: { color: textColor } }, y: { ticks: { color: textColor } } }
        }
      });
      if(idx === 0) chartSoporte1 = newChart; else chartSoporte2 = newChart;
    } else {
      const chart = idx === 0 ? chartSoporte1 : chartSoporte2;
      chart.data.datasets[0].data = counts;
      chart.update();
    }
  });
}

// ---------- siseñor ----------










function refreshDashboard(){
  const { estados, counts } = getEstadoCounts();
  const css = getComputedStyle(document.documentElement);
  const colors = [
    css.getPropertyValue('--info').trim() || '#3b82f6',
    css.getPropertyValue('--warn').trim() || '#f59e0b',
    css.getPropertyValue('--brand').trim() || '#22c55e',
    css.getPropertyValue('--danger').trim() || '#ef4444',
  ];
  const textColor = css.getPropertyValue('--text').trim() || '#e7eef8';

  const ctx = document.getElementById('chartEstado').getContext('2d');
  if(!chartEstado){
    chartEstado = new Chart(ctx, {
      type: 'doughnut',
      data: { labels: estados, datasets: [{ data: counts, backgroundColor: colors, borderColor: '#0b0f14', borderWidth: 2 }] },
      options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { color: textColor } }, title: { display: false } } }
    });
  }else{
    chartEstado.data.labels = estados;
    chartEstado.data.datasets[0].data = counts;
    chartEstado.update();
  }

  const list = el('#dashList'); list.innerHTML = '';
  estados.forEach((nombre, i)=>{
    const div = document.createElement('div');
    div.className = 'item';
    div.innerHTML = `<span>${nombre}</span><b>${counts[i]}</b>`;
    list.appendChild(div);
  });
}

// Navegación
function showPage(name){
  el('#page-incidentes').style.display = (name==='incidentes') ? '' : 'none';
  el('#page-dashboard').style.display = (name==='dashboard') ? '' : 'none';
  els('.nav a[data-nav]').forEach(a=>{ a.classList.toggle('active', a.dataset.nav === name); });
  if(name==='dashboard'){ refreshDashboard(); }
}
els('.nav a[data-nav]').forEach(a=>{
  a.addEventListener('click', (e)=>{ e.preventDefault(); const name = a.dataset.nav; if(name==='dashboard' || name==='incidentes'){ showPage(name); } });
});
el('#refreshDash').addEventListener('click', refreshDashboard);

// ======= Login / Logout / Rol UI =======
function applyRoleUI(){
  // Pills
  el('#pillRol').textContent = 'Rol: ' + (currentUser?.rol ? (currentUser.rol[0].toUpperCase()+currentUser.rol.slice(1)) : '—');
  el('#pillNombre').textContent = currentUser?.nombre || '—';

  // Visibilidad por rol
  const isAdmin = currentUser?.rol === 'admin';
  const isSoporte = currentUser?.rol === 'soporte';
  const isProfesor = currentUser?.rol === 'profesor';

  // Config solo Admin
  el('#menuConfig').style.display = isAdmin ? '' : 'none';
  // Dashboard solo Admin y Soporte
  el('#menuDashboard').style.display = (isAdmin || isSoporte) ? '' : 'none';
  // Solicitudes (placeholder) oculto para profesor
  el('#menuSolicitudes').style.display = isProfesor ? 'none' : '';
  // Crear ticket visible para todos
  el('#menuCrear').style.display = '';

  // Si es profesor, arrancar en Incidentes pero filtrado a sus tickets
  // y ocultar el input de Profesor para que no confunda
  el('#fProfesor').parentElement.style.display = isProfesor ? 'none' : '';

   el('#cardSoportes').style.display = isAdmin ? '' : 'none';

   

  // Recalcular la tabla con el alcance del rol
  applyFilters();
  refreshDashboard();
  refreshSoporteCharts();

}

function showApp(){
  el('#loginScreen').style.display = 'none';
  loadTickets();   // 🔥 aquí se cargan desde la BD
  applyRoleUI();
}



function showLogin(){
  el('#loginScreen').style.display = 'grid';
}

// Eventos Login

el('#btnLogin').addEventListener('click', async ()=>{
  const email = el('#u').value.trim();
  const pass  = el('#p').value.trim();

  const formData = new FormData();
  formData.append("email", email);
  formData.append("pass", pass);

  const res = await fetch("login.php", {
    method: "POST",
    body: formData
  });

  const result = await res.json();

  if(result.status === "ok"){
    el('#loginError').style.display = 'none';
    currentUser = result.user;
    localStorage.setItem('sessionUser', JSON.stringify(currentUser));
    showApp();
  } else {
    el('#loginError').style.display = 'block';
  }
});



// Logout
el('#btnLogout').addEventListener('click', ()=>{
  localStorage.removeItem('sessionUser');
  currentUser = null;
  showLogin();
});

// Restaurar sesión si existe
(function init(){
  const saved = localStorage.getItem('sessionUser');
  if(saved){
    try{ currentUser = JSON.parse(saved); }catch{}
  }
  if(currentUser){ showApp(); } else { showLogin(); }
})();



// Selecciona todas las secciones del main
const sections = document.querySelectorAll("main > section");

// Selecciona todos los enlaces del menú que tengan data-nav
const navLinks = document.querySelectorAll(".nav a[data-nav]");

// Función para mostrar solo la sección activa
function showSection(sectionId) {
  sections.forEach(sec => {
    if (sec.id === "page-" + sectionId) {
      sec.style.display = "block";
    } else {
      sec.style.display = "none";
    }
  });

  // marcar activo en el menú
  navLinks.forEach(link => {
    if (link.dataset.nav === sectionId) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
}

// Escucha los clics en el menú
navLinks.forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const target = link.dataset.nav;
    showSection(target);
  });
});

// ==========================
// Cargar tickets en la tabla
// ==========================
// Solo usamos loadTickets() para actualizar la tabla y dashboard
async function loadTickets(){
  try {
    const res = await fetch("getTickets.php");
    tickets = await res.json();
    applyFilters();   // aplica filtros según rol y búsqueda
    refreshDashboard(); // actualiza KPIs y gráfico
  } catch(err){
    console.error("Error cargando tickets:", err);
  }
}




// Al inicio mostramos incidentes
document.addEventListener("DOMContentLoaded", () => {
  loadTickets(); // carga inicial
  loadSolicitudes();
});

// ==========================
// FORMULARIO DE SOLICITUDES
// ==========================
const formSolicitudes = document.querySelector('#formSolicitudes');
const tbodySolicitudes = document.querySelector('#tbodySolicitudes');

// Función para cargar solicitudes desde la BD
async function loadSolicitudes(){
  const res = await fetch("getSolicitudes.php");
  const data = await res.json();

  const tbody = document.querySelector("#tbodySolicitudes");
  tbody.innerHTML = "";

  data.forEach((s) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${s.id}</td>
      <td>${s.titulo}</td>
      <td>${s.descripcion}</td>
      <td>${s.prioridad}</td>
      <td>${s.profesor}</td>
      <td>${s.estado || 'Pendiente'}</td>
    `;
    tbody.appendChild(tr);
  });
}


// Inicializamos la tabla de solicitudes
loadSolicitudes();

// Evento submit para crear nueva solicitud
formSolicitudes.addEventListener('submit', async (ev)=>{
  ev.preventDefault();

  const tipo = document.querySelector('#tipoSolicitud').value.trim();
  const desc = document.querySelector('#descSolicitud').value.trim();
  const prio = document.querySelector('#prioSolicitud').value.trim();

  if(!tipo || !desc || !prio){
    alert('Completa todos los campos');
    return;
  }

  const formData = new FormData();
  formData.append('titulo', tipo);
  formData.append('descripcion', desc);
  formData.append('prioridad', prio);

  try {
    const res = await fetch('addRequest.php', {
      method: 'POST',
      body: formData
    });
    const result = await res.json();

    if(result.status === 'ok'){
      alert('✅ Solicitud creada correctamente');
      formSolicitudes.reset();
      loadSolicitudes(); // recargar tabla automáticamente
    } else {
      alert('❌ Error al crear solicitud: ' + result.message);
    }
  } catch(err){
    console.error('Error enviando solicitud:', err);
  }
});

// Cargar solicitudes apenas se abra la página
loadSolicitudes();


document.addEventListener("DOMContentLoaded", ()=>{
  loadSolicitudes();
});

// ====== AUTO LOGOUT POR INACTIVIDAD ======
const INACTIVITY_LIMIT = 5 * 60 * 1000; // 8 minutos
let inactivityTimer;

function autoLogout() {
  alert("⚠️ Sesión cerrada por inactividad");
  // Reutiliza tu logout existente
  localStorage.removeItem('sessionUser');
  currentUser = null;
  showLogin();
}

function resetInactivityTimer() {
  clearTimeout(inactivityTimer);
  inactivityTimer = setTimeout(autoLogout, INACTIVITY_LIMIT);
}

// Detectar actividad del usuario
["click", "mousemove", "keydown", "scroll", "touchstart"].forEach(evt => {
  document.addEventListener(evt, resetInactivityTimer, false);
});

// Arrancar el temporizador al cargar
resetInactivityTimer();


// Arrancar el temporizador al cargar
resetInactivityTimer();


// ==========================
// DROPZONE (Arrastrar archivo)
// ==========================
const dropZone = document.getElementById("dropZone");

if (dropZone) {
  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
  });

  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragover");
  });

  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      alert("📂 Has soltado: " + files[0].name);
      // Aquí luego puedes hacer el envío al servidor con fetch
    }
  });
}







