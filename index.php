<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Help Desk - Colegio | Prototipo estilo ServiceNow</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

  <!-- estilos externos -->
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <!-- ======= Parte del LOGIN (se muestra primero) ======= -->
  <div id="loginScreen" aria-label="Pantalla de inicio de sesión">
    <div class="login-card">
      <div style="display:flex; align-items:center; gap:10px;">
        <span class="dot" aria-hidden="true" style="width:14px; height:14px;"></span>
        <div>
          <div class="login-title">Mesa de Ayuda</div>
          <div class="login-sub">Inicia sesión para continuar</div>
        </div>
      </div>

      <div class="login-error" id="loginError">Usuario o contraseña incorrectos</div>                 <!-- ======= estructura del login ======= -->

      <div class="login-field">
        <label>Usuario</label>
        <input id="u" placeholder="Ej. admin@colegio.edu" autocomplete="username" />
      </div>
      <div class="login-field">
        <label>Contraseña</label>
        <input id="p" type="password" placeholder="••••••••" autocomplete="current-password" />
      </div>
      <div class="login-actions">
        <button class="login-btn" id="btnLogin">Iniciar sesión</button>
      </div>

      
    </div>
  </div>
  <!-- ======= FIN LOGIN ======= -->

  <!-- =======  caja parte derecha iran las opciones ======= -->
  <aside class="sidebar" id="sidebar">
    <div class="logo">
      <span class="dot" aria-hidden="true"></span>
      <span class="app-name">Mesa de Ayuda</span>
    </div>

    <nav class="nav">
      <div class="label">Módulos</div>
      <a href="#" class="active" data-nav="incidentes" title="Incidentes">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2l7 4v6c0 5-3 8-7 10-4-2-7-5-7-10V6l7-4z"/></svg>
        <span>Incidentes</span>
      </a>
      <a href="#" data-nav="solicitudes" title="Solicitudes" id="menuSolicitudes">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 4h16v6H4zM4 14h10v6H4z"/></svg>
        <span>Solicitudes</span>
      </a>
      <a href="#" data-open="newTicket" title="Crear ticket" id="menuCrear">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 5v14M5 12h14"/></svg>
        <span>Crear ticket</span>
      </a>
      <a href="#" data-nav="dashboard" title="Dashboard" id="menuDashboard">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 3h7v7H3zM14 3h7v4h-7zM14 10h7v11h-7zM3 13h7v8H3z"/></svg>
        <span>Dashboard</span>
      </a>

      <div class="label">Ajustes</div>
      <a href="#" title="Configuración" id="menuConfig">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V22a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H2a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06A2 2 0 1 1 6.04 3.3l.06.06c.46.46 1.12.6 1.71.39.58-.2 1-.74 1-1.36V2a2 2 0 1 1 4 0v.09c0 .62.42 1.16 1 1.36.6.21 1.25.07 1.71-.39l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06c-.46.46-.6 1.12-.39 1.71.2.58.74 1 1.36 1H22a2 2 0 1 1 0 4h-.09c-.62 0-1.16.42-1.36 1z"/></svg>
        <span>Configuración</span>
      </a>
    </nav>
  </aside>

  <header class="topbar">
    <div class="search">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
      <input id="q" placeholder="Buscar ticket por #, título, profesor…" />
    </div>
    <div class="user">
      <span class="pill" id="pillRol">Rol: —</span>
      <span class="pill" id="pillNombre">—</span>
      <button class="logout" id="btnLogout" title="Cerrar sesión">Cerrar sesión</button>
    </div>
  </header>

  <main>
    <!-- Incidentes -->
    <section id="page-incidentes">
      <div class="toolbar">
        <div class="h1">Incidentes</div>
        <div class="actions">
          <button class="btn ghost" id="exportCSV">Exportar CSV</button>
          <button class="btn primary" data-open="newTicket">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 5v14M5 12h14"/></svg>
            Nuevo ticket
          </button>
        </div>
      </div>

      <section class="filters">
        <select class="select" id="fEstado">
          <option value="">Estado: Todos</option>
          <option>Pendiente</option>
          <option>En proceso</option>
          <option>Resuelto</option>
          <option>Cerrado</option>
        </select>
        <select class="select" id="fPrioridad">
          <option value="">Prioridad: Todas</option>
          <option>Baja</option>
          <option>Media</option>
          <option>Alta</option>
          <option>Urgente</option>
        </select>
        <select class="select" id="fCategoria">
          <option value="">Categoría: Todas</option>
          <option>Hardware</option>
          <option>Software</option>
          <option>Red/Internet</option>
          <option>Impresoras</option>
          <option>Otros</option>
        </select>
        <input class="input" id="fProfesor" placeholder="Profesor / Aula" />
      </section>

      <section class="kpis">
        <div class="kpi"><div class="label">Abiertos</div><div class="value" id="kAbiertos">0</div></div>
        <div class="kpi"><div class="label">En proceso</div><div class="value" id="kProceso">0</div></div>
        <div class="kpi"><div class="label">Resueltos (7d)</div><div class="value" id="kResueltos">0</div></div>
        <div class="kpi"><div class="label">SLA %</div><div class="value" id="kSLA">98%</div></div>
      </section>

      <table class="table" aria-label="Listado de tickets">
        <thead>
          <tr>
            <th>#</th><th>Título</th><th>Profesor / Ubicación</th><th>Categoría</th><th>Prioridad</th><th>Estado</th><th>Asignado a</th><th>Actualizado</th><th></th>
          </tr>
        </thead>
        <tbody id="tbody"></tbody>
      </table>
    </section>

      
    <!-- ==========================
     Página Solicitudes
=========================== -->
<section id="page-solicitudes" style="display:none">
  <div class="toolbar">
    <div class="h1">Solicitudes</div>
  </div>

  <!-- Formulario de nuevas solicitudes -->
  <form id="formSolicitudes" class="form">
    <div class="field">
      <label>Tipo de solicitud</label>
      <select id="tipoSolicitud" name="titulo" required>
        <option value="">Seleccione...</option>
        <option value="Acceso a sistemas">Acceso a sistemas</option>
        <option value="Recursos de oficina">Recursos de oficina</option>
        <option value="Soporte de red">Soporte de red</option>
        <option value="Servicios internos">Servicios internos</option>
      </select>
    </div>

    <div class="field">
      <label>Descripción</label>
      <textarea id="descSolicitud" name="descripcion" placeholder="Describe lo que necesitas..." required></textarea>
    </div>

    <div class="field">
      <label>Prioridad</label>
      <select id="prioSolicitud" name="prioridad" required>
        <option value="Baja">Baja</option>
        <option value="Media">Media</option>
        <option value="Alta">Alta</option>
      </select>
    </div>

    <input type="hidden" name="profesor" id="profSolicitante">

    <div style="display:flex; gap:8px; justify-content:flex-end">
      <button type="reset" class="btn">Cancelar</button>
      <button type="submit" class="btn primary">Enviar Solicitud</button>
    </div>
  </form>

  <hr>
<div id="listaSolicitudes"></div>


  <hr>

  <!-- Listado de solicitudes -->
  <table class="table">
    <thead>
      <tr>
        <th>ID</th>
        <th>Título</th>
        <th>Descripción</th>
        <th>Prioridad</th>
        <th>Estado</th>
      </tr>
    </thead>
    <tbody id="tbodySolicitudes"></tbody>
  </table>
</section>




    <!-- Dashboard -->
    <section id="page-dashboard" style="display:none">
      <div class="toolbar">
        <div class="h1">Dashboard</div>
        <div class="actions"><button class="btn" id="refreshDash">Refrescar</button></div>
      </div>
      <div class="dash-grid">
        <div class="card">
          <div class="h1" style="font-size:16px; margin-bottom:10px">Tickets por estado</div>
          <canvas id="chartEstado" height="200" style="max-width: 1100px; max-height: 500px;"></canvas>
        </div>
        <div class="card">
          <div class="h1" style="font-size:16px; margin-bottom:10px">Conteo</div>
          <div class="list" id="dashList"></div>
        </div>
      </div>


       <hr>
       <hr>
      
      <!-- grafica 2 -->
         <!-- 🔥 NUEVA SECCIÓN PARA ADMIN -->
    <div class="card" id="cardSoportes" style="display:none">
      <div class="h1" style="font-size:16px; margin-bottom:10px">Tickets por soporte</div>
      <canvas id="chartSoporte1" height="120"></canvas>
      <hr>
       <hr>
      <canvas id="chartSoporte2" height="120" style="margin-top:20px"></canvas>
    </div>

    <div class="card">
      
      <div class="list" id="dashList"></div>
    </div>
  </div>
    </section>

    
    



  </main>

  <!-- opcion de Modal: Detalle de ticket -->
  <div class="overlay" id="ticketModal">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="ticketTitle">
      <header>
        <div>
          <div class="badge" id="ticketId">#T-0001</div>
          <h2 id="ticketTitle" style="margin:8px 0 0">PC del aula 302 no enciende</h2>
          <div class="event meta" id="ticketMeta">Creado por Prof. López • Aula 302 • 14/08 08:10</div>
        </div>
        <button class="close" data-close>✕</button>
      </header>
      <main>
        <div class="field">
          <label>Descripción</label>
          <div id="ticketDesc" style="background:var(--card); border:1px solid var(--border); border-radius:12px; padding:12px">Se presiona el botón y no hay respuesta. Ya se probó otro tomacorriente.</div>
        </div>
        <div class="field" style="margin-top:12px">
          <label>Comentarios</label>
          <div class="timeline" id="ticketComments">
            <div class="event"><span class="dot"></span><div><div>Asignado a <b>Soporte: Enrique</b></div><div class="meta">14/08 08:20</div></div></div>
            <div class="event"><span class="dot"></span><div><div>Revisión inicial: se sospecha fuente dañada.</div><div class="meta">14/08 09:05</div></div></div>
          </div>
        </div>
        <div class="field" style="margin-top:12px">
          <label>Añadir comentario</label>
          <textarea id="newComment" placeholder="Escribe una actualización visible para el profesor…"></textarea>
          <div style="display:flex; gap:8px; margin-top:8px">
            <button class="btn" id="btnAddComment">Comentar</button>
            <select class="select" id="changeStatus" style="min-width:180px">
              <option value="">Cambiar estado…</option>
              <option>Pendiente</option>
              <option>En proceso</option>
              <option>Resuelto</option>
              <option>Cerrado</option>
            </select>
            <select class="select" id="changeAssignee" style="min-width:180px">
              <option value="">Reasignar…</option>
              <option>Enrique</option>
              <option>Adrian</option>
              <option>Carlos</option>
            </select>
          </div>
        </div>
      </main>
      <aside>
        <div class="field"><label>Prioridad</label><div id="sidePriority" class="badge pri-high">Alta</div></div>
        <div class="field"><label>Categoría</label><div class="badge">Hardware</div></div>
        <div class="field"><label>Adjuntos</label><div class="drop">Arrastra y suelta archivos aquí (prototipo)</div></div>
        <div class="field">
          <label>Historial</label>
          <div class="timeline" id="sideHistory">
            <div class="event"><span class="dot"></span><div><div>Ticket creado</div><div class="meta">14/08 08:10</div></div></div>
          </div>
        </div>
      </aside>
    </div>
  </div>

  <!-- opcion de Modal: Nuevo ticket -->
  <div class="overlay" id="newTicket">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="newTicketTitle" style="max-width:840px; grid-template-columns:1fr">
      <header>
        <h2 id="newTicketTitle">Crear nuevo ticket</h2>
        <button class="close" data-close>✕</button>
      </header>
      <main>
        <form id="formNew" class="form">
         

          <div class="field"><label>Título</label><input name="titulo" required placeholder="Ej. La PC del aula 302 no enciende" /></div>
          <div class="field"><label>Descripción</label><textarea name="descripcion" required placeholder="Describe el problema, qué intentaste, códigos de error…"></textarea></div>
          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px">
            <div class="field"><label>Categoría</label>
              <select name="categoria" required><option>Hardware</option><option>Software</option><option>Red/Internet</option><option>Impresoras</option><option>Otros</option></select>
            </div>
            <div class="field"><label>Prioridad</label>
              <select name="prioridad" required><option>Baja</option><option>Media</option><option>Alta</option><option>Urgente</option></select>
            </div>
            <div class="field"><label>Profesor / Aula</label><input name="reporter" required placeholder="Ej. Prof. López / Aula 302" /></div>
          </div>
         <div style="margin-top:20px">
  <label>Archivos adjuntos</label>
  <div id="dropZone" class="drop-zone">
    📂 Arrastra aquí tus archivos o haz clic para seleccionar
    <input type="file" id="fileInput" hidden>
  </div>
</div>
<div style="display:flex; gap:8px; justify-content:flex-end">
            <button type="button" class="btn" data-close>Cancelar</button>
            <button class="btn primary" type="submit">Crear ticket</button>
          </div>
            
  <input type="file" id="fileTicket" name="archivo" hidden>
</div>
        </form>
      </main>
    </div>
  </div>

  <script src="script.js"></script>
</body>
</html>
