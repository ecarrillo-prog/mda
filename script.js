// Definición de variables globales
let currentUser = null;
let tickets = [];
let currentTicketId = null;
let chartEstado, chartSoporte1, chartSoporte2;
let inactivityTimer;

// Constantes
const INACTIVITY_LIMIT = 5 * 60 * 1000; // 5 minutos

// ======= Utilidades UI =======
const el = sel => document.querySelector(sel);
const els = sel => Array.from(document.querySelectorAll(sel));

// ======= Funciones de Renderizado =======
function priClass(p) {
    const priorityClasses = { "Baja": "pri-low", "Media": "pri-med", "Alta": "pri-high", "Urgente": "pri-urg" };
    return priorityClasses[p] || "";
}

function statusBadge(s) {
    const statusClasses = { "Pendiente": "status-open", "En proceso": "status-inp", "Resuelto": "status-sol", "Cerrado": "status-sol" };
    return `badge ${statusClasses[s] || ''}`;
}

function renderRows(list) {
    const tbody = el('#tbody');
    tbody.innerHTML = '';
    list.forEach(t => {
        const tr = document.createElement('tr');
        tr.className = 'row';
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

function updateKPIs(list) {
    el('#kAbiertos').textContent = list.filter(x => x.estado === 'Pendiente').length;
    el('#kProceso').textContent = list.filter(x => x.estado === 'En proceso').length;
    el('#kResueltos').textContent = list.filter(x => x.estado === 'Resuelto').length;
}

// ======= Carga de Datos =======
async function loadTickets() {
    try {
        const res = await fetch("getTickets.php");
        tickets = await res.json();
        applyFilters();
        refreshDashboard();
    } catch (err) {
        console.error("Error cargando tickets:", err);
    }
}

async function loadSolicitudes() {
    try {
        const res = await fetch("getSolicitudes.php");
        const data = await res.json();
        const tbody = el("#tbodySolicitudes");
        tbody.innerHTML = "";
        data.forEach(s => {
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
    } catch (err) {
        console.error("Error cargando solicitudes:", err);
    }
}

// ======= Filtros =======
function applyFilters() {
    const q = el('#q').value.toLowerCase().trim();
    const e = el('#fEstado').value;
    const p = el('#fPrioridad').value;
    const c = el('#fCategoria').value;
    const r = el('#fProfesor').value.toLowerCase().trim();

    let filtered = tickets.filter(t =>
        (!e || t.estado === e) &&
        (!p || t.prioridad === p) &&
        (!c || t.categoria === c) &&
        (!r || t.profesor.toLowerCase().includes(r)) &&
        (!q || (t.id.toLowerCase().includes(q) || t.titulo.toLowerCase().includes(q) || t.profesor.toLowerCase().includes(q)))
    );

    if (currentUser?.rol === 'profesor') {
        const key = currentUser.reporterKey || currentUser.nombre;
        filtered = filtered.filter(t => t.profesor.toLowerCase().includes((key || '').toLowerCase()));
    }

    renderRows(filtered);
}

// ======= Modales =======
function openModal(id) { el('#' + id).style.display = 'grid'; }
function closeModal(target) {
    const overlay = target.closest('.overlay');
    if (overlay) overlay.style.display = 'none';
}

function nowStr() {
    const now = new Date();
    return `${now.toLocaleDateString()} ${now.toLocaleTimeString().slice(0, 5)}`;
}

// ======= Dashboard =======
function getEstadoCounts() {
    const estados = ['Pendiente', 'En proceso', 'Resuelto', 'Cerrado'];
    const counts = estados.map(s => tickets.filter(t => t.estado === s).length);
    return { estados, counts };
}

function getSoporteData(nombre) {
    const estados = ['Pendiente', 'En proceso', 'Resuelto', 'Cerrado'];
    const counts = estados.map(s => tickets.filter(t => t.asignado === nombre && t.estado === s).length);
    return { estados, counts };
}

function refreshSoporteCharts() {
    if (currentUser?.rol !== 'admin') return;

    const soportes = ["Enrique", "Adrian"]; // Nombres de la BD
    const css = getComputedStyle(document.documentElement);
    const colors = ['--info', '--warn', '--brand', '--danger'].map(prop => css.getPropertyValue(prop).trim());
    const textColor = css.getPropertyValue('--text').trim() || '#e7eef8';

    soportes.forEach((nombre, idx) => {
        const { estados, counts } = getSoporteData(nombre);
        const chartId = idx === 0 ? 'chartSoporte1' : 'chartSoporte2';
        const ctx = document.getElementById(chartId).getContext('2d');
        let chartVar = idx === 0 ? chartSoporte1 : chartSoporte2;

        if (!chartVar) {
            chartVar = new Chart(ctx, {
                type: 'bar',
                data: { labels: estados, datasets: [{ data: counts, backgroundColor: colors }] },
                options: {
                    indexAxis: 'y',
                    plugins: { legend: { display: false }, title: { display: true, text: nombre, color: textColor } },
                    scales: { x: { ticks: { color: textColor } }, y: { ticks: { color: textColor } } }
                }
            });
            if (idx === 0) chartSoporte1 = chartVar; else chartSoporte2 = chartVar;
        } else {
            chartVar.data.datasets[0].data = counts;
            chartVar.update();
        }
    });
}

function refreshDashboard() {
    const { estados, counts } = getEstadoCounts();
    const css = getComputedStyle(document.documentElement);
    const colors = ['--info', '--warn', '--brand', '--danger'].map(prop => css.getPropertyValue(prop).trim());
    const textColor = css.getPropertyValue('--text').trim() || '#e7eef8';

    const ctx = document.getElementById('chartEstado').getContext('2d');
    if (!chartEstado) {
        chartEstado = new Chart(ctx, {
            type: 'doughnut',
            data: { labels: estados, datasets: [{ data: counts, backgroundColor: colors, borderColor: '#0b0f14', borderWidth: 2 }] },
            options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { color: textColor } }, title: { display: false } } }
        });
    } else {
        chartEstado.data.labels = estados;
        chartEstado.data.datasets[0].data = counts;
        chartEstado.update();
    }

    const list = el('#dashList');
    list.innerHTML = '';
    estados.forEach((nombre, i) => {
        const div = document.createElement('div');
        div.className = 'item';
        div.innerHTML = `<span>${nombre}</span><b>${counts[i]}</b>`;
        list.appendChild(div);
    });

    if (currentUser?.rol === 'admin') {
        refreshSoporteCharts();
    }
}

// ======= Navegación y UI Roles =======
function showPage(name) {
    els('main > section').forEach(sec => sec.style.display = 'none');
    el(`#page-${name}`).style.display = '';
    els('.nav a[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === name));
    if (name === 'dashboard') refreshDashboard();
}

function applyRoleUI() {
    const rol = currentUser?.rol || '';
    const nombre = currentUser?.nombre || '—';
    el('#pillRol').textContent = `Rol: ${rol.charAt(0).toUpperCase() + rol.slice(1)}`;
    el('#pillNombre').textContent = nombre;

    const isAdmin = rol === 'admin';
    const isSoporte = rol === 'soporte';
    const isProfesor = rol === 'profesor';

    el('#menuConfig').style.display = isAdmin ? '' : 'none';
    el('#menuDashboard').style.display = (isAdmin || isSoporte) ? '' : 'none';
    el('#menuSolicitudes').style.display = isProfesor ? 'none' : '';
    el('#fProfesor').parentElement.style.display = isProfesor ? 'none' : '';
    el('#cardSoportes').style.display = isAdmin ? '' : 'none';

    applyFilters();
    if (isAdmin || isSoporte) {
        refreshDashboard();
    }
}

function showApp() {
    el('#loginScreen').style.display = 'none';
    loadTickets();
    loadSolicitudes();
    applyRoleUI();
    resetInactivityTimer();
}

function showLogin() {
    el('#loginScreen').style.display = 'grid';
    if (inactivityTimer) clearTimeout(inactivityTimer);
}

// ======= Autenticación y Sesión =======
async function handleLogin(e) {
    e.preventDefault();
    const email = el('#u').value.trim();
    const pass = el('#p').value.trim();
    if (!email || !pass) return;

    const formData = new FormData();
    formData.append("email", email);
    formData.append("pass", pass);

    try {
        const res = await fetch("login.php", { method: "POST", body: formData });
        const result = await res.json();
        if (result.status === "ok") {
            el('#loginError').style.display = 'none';
            currentUser = result.user;
            localStorage.setItem('sessionUser', JSON.stringify(currentUser));
            showApp();
        } else {
            el('#loginError').style.display = 'block';
        }
    } catch (err) {
        console.error("Error en el login:", err);
        el('#loginError').style.display = 'block';
    }
}

function handleLogout() {
    localStorage.removeItem('sessionUser');
    currentUser = null;
    showLogin();
}

function initSession() {
    const saved = localStorage.getItem('sessionUser');
    if (saved) {
        try {
            currentUser = JSON.parse(saved);
        } catch {
            currentUser = null;
        }
    }
    if (currentUser) {
        showApp();
    } else {
        showLogin();
    }
}

// ======= Inactividad =======
function autoLogout() {
    alert("⚠️ Sesión cerrada por inactividad");
    handleLogout();
}

function resetInactivityTimer() {
    clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(autoLogout, INACTIVITY_LIMIT);
}

// ======= Event Listeners =======
function setupEventListeners() {
    // Filtros
    ['#q', '#fEstado', '#fPrioridad', '#fCategoria', '#fProfesor'].forEach(s => {
        const element = el(s);
        element.addEventListener('input', applyFilters);
        element.addEventListener('change', applyFilters);
    });

    // Modales
    els('[data-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openModal(a.dataset.open); }));
    els('[data-close]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); closeModal(e.currentTarget); }));
    els('.overlay').forEach(ov => ov.addEventListener('click', e => { if (e.target === ov) ov.style.display = 'none'; }));

    // Abrir ticket
    document.addEventListener('click', e => {
        const btn = e.target.closest('[data-open-ticket]');
        if (!btn) return;
        const id = btn.getAttribute('data-open-ticket');
        const t = tickets.find(x => x.id.toString() === id);
        if (!t) return;

        currentTicketId = t.id;
        el('#ticketId').textContent = `#${t.id}`;
        el('#ticketTitle').textContent = t.titulo;
        el('#ticketMeta').textContent = `${t.profesor} • Actualizado ${t.actualizado}`;
        el('#ticketDesc').textContent = t.desc;
        el('#sidePriority').textContent = t.prioridad;
        el('#sidePriority').className = 'badge ' + priClass(t.prioridad);
        el('#changeStatus').value = '';
        el('#changeAssignee').value = '';
        openModal('ticketModal');
    });

    // Acciones dentro del modal de ticket
    el('#btnAddComment').addEventListener('click', () => {
        const txt = el('#newComment').value.trim();
        if (!txt) return;
        const t = tickets.find(x => x.id === currentTicketId);
        if (t) {
            t.actualizado = nowStr();
            el('#ticketMeta').textContent = `${t.profesor} • Actualizado ${t.actualizado}`;
            loadTickets();
        }
        el('#newComment').value = '';
    });

    el('#changeStatus').addEventListener('change', async (ev) => {
        const val = ev.target.value;
        if (!val || !currentTicketId) return;
        const res = await fetch("updateTicket.php", { method: "POST", body: new URLSearchParams({ id: currentTicketId, estado: val }) });
        const result = await res.json();
        if (result.status === 'ok') {
            loadTickets();
        } else {
            alert("Error actualizando ticket: " + result.message);
        }
    });

    el('#changeAssignee').addEventListener('change', async (ev) => {
        const val = ev.target.value;
        if (!val || !currentTicketId) return;
        const res = await fetch("updateTicket.php", { method: "POST", body: new URLSearchParams({ id: currentTicketId, asignado: val }) });
        const result = await res.json();
        if (result.status === 'ok') {
            loadTickets();
        } else {
            alert("Error actualizando ticket: " + result.message);
        }
    });

    // Formularios
    el('#formNew').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const formData = new FormData(ev.target);
        const res = await fetch("addTicket.php", { method: "POST", body: formData });
        const result = await res.json();
        if (result.status === "ok") {
            alert("✅ Ticket creado correctamente");
            closeModal(ev.target);
            loadTickets();
        } else {
            alert("❌ Error: " + result.message);
        }
    });

    el('#formSolicitudes').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        el("#profSolicitante").value = currentUser?.nombre || "";
        const formData = new FormData(ev.target);
        const fileInput = el("#fileInput");
        if (fileInput.files.length > 0) {
            formData.append("archivo", fileInput.files[0]);
        }
        const res = await fetch("addRequest.php", { method: "POST", body: formData });
        const result = await res.json();
        if (result.status === "ok") {
            alert("✅ Solicitud creada correctamente");
            ev.target.reset();
            loadSolicitudes();
        } else {
            alert("❌ Error: " + result.message);
        }
    });

    // Navegación
    els('.nav a[data-nav]').forEach(a => {
        a.addEventListener('click', e => {
            e.preventDefault();
            showPage(a.dataset.nav);
        });
    });
    el('#refreshDash').addEventListener('click', refreshDashboard);

    // Autenticación
    el('#btnLogin').addEventListener('click', handleLogin);
    el('#btnLogout').addEventListener('click', handleLogout);

    // Inactividad
    ["click", "mousemove", "keydown", "scroll", "touchstart"].forEach(evt => {
        document.addEventListener(evt, resetInactivityTimer, false);
    });

    // Dropzone
    const dropZone = el("#dropZone");
    if (dropZone) {
        dropZone.addEventListener("dragover", e => { e.preventDefault(); dropZone.classList.add("dragover"); });
        dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
        dropZone.addEventListener("drop", e => {
            e.preventDefault();
            dropZone.classList.remove("dragover");
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                el('#fileInput').files = files;
                alert("📂 Archivo seleccionado: " + files[0].name);
            }
        });
        dropZone.addEventListener('click', () => el('#fileInput').click());
    }
}

// ======= Inicialización =======
document.addEventListener("DOMContentLoaded", () => {
    setupEventListeners();
    initSession();
});
