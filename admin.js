const CLAVE_PIN = 'ahorcado.admin.pin';
const PIN_INICIAL = '1234';
let adminEl = null;
let adminDesbloqueado = false;
let adminSeccion = 'panel';
let adminFiltro = '';
let adminFicha = null;

function adminAbierto()
{
  return !!adminEl && !adminEl.hidden;
}

function pinActual()
{
  try
  {
    return localStorage.getItem(CLAVE_PIN) || PIN_INICIAL;
  }
  catch (e)
  {
    return PIN_INICIAL;
  }
}

function escaparHTML(t)
{
  return String(t).replace(/[&<>"']/g, c => (
  {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  } [c]));
}

const ICONOS_ADMIN = {
  panel: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',
  jugadores: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.6c2.6.2 4.4 1.9 5 4.9"/>',
  actividad: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  palabras: '<path d="M4 19V5l8 7 8-7v14"/>',
  datos: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
  ajustes: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  salir: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  candado: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'
};

function icono(n)
{
  return `<svg class="adm-ico" viewBox="0 0 24 24" aria-hidden="true">${ICONOS_ADMIN[n]}</svg>`;
}

const SECCIONES_ADMIN = [
  ['panel', 'Panel', 'Resumen general del juego'],
  ['jugadores', 'Jugadores', 'Gestiona cuentas, bloqueos y progreso'],
  ['actividad', 'Actividad', 'Todas las partidas terminadas'],
  ['palabras', 'Palabras', 'Agrega, cambia o borra las palabras de cada categoría'],
  ['ajustes', 'Datos', 'Copia de seguridad, PIN y borrado de datos']
];

function statsDe(u)
{
  const h = Array.isArray(u.historial) ? u.historial : [];
  const e = {
    total: h.length,
    victorias: 0,
    perfectas: 0,
    derrotas: 0,
    mejorRacha: 0,
    ultima: 0,
    rondas: 0
  };
  h.forEach(x =>
  {
    if (x.resultado === 'perdio') e.derrotas++;
    else e.victorias++;
    if (x.resultado === 'perfecto') e.perfectas++;
    e.mejorRacha = Math.max(e.mejorRacha, x.racha || 0);
    e.ultima = Math.max(e.ultima, x.fecha || 0);
    e.rondas += x.ganadas || 0;
  });
  e.pct = e.total ? Math.round(e.victorias / e.total * 100) : 0;
  e.puntos = e.rondas * 10 + e.victorias * 25 + e.perfectas * 50;
  return e;
}

function jugadores()
{
  return Object.entries(datosGuardados.usuarios).map(([nombre, u]) => (
  {
    nombre,
    u,
    e: statsDe(u)
  }));
}

function todasLasPartidas()
{
  const lista = [];
  Object.entries(datosGuardados.usuarios).forEach(([nombre, u]) =>
    (u.historial || []).forEach(x => lista.push(
    {
      nombre,
      ...x
    })));
  return lista.sort((a, b) => (b.fecha || 0) - (a.fecha || 0));
}

function haceCuanto(ms)
{
  if (!ms || ms < 1e6) return '—';
  const s = (Date.now() - ms) / 1000;
  if (s < 60) return 'hace un momento';
  if (s < 3600) return `hace ${Math.floor(s / 60)} min`;
  if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
  if (s < 86400 * 30) return `hace ${Math.floor(s / 86400)} d`;
  return fechaCorta(ms).split(' ')[0];
}

function iniciales(n)
{
  return escaparHTML(n.trim().split(/\s+/).map(p => p[0]).join('').slice(0, 2).toUpperCase());
}
const COLORES_AVATAR = ['#2c5d9e', '#3d7a4a', '#b9822c', '#b3372f', '#6b4a8e', '#2b8a8a'];

function avatar(n, grande = false)
{
  let h = 0;
  for (const c of n) h = (h * 31 + c.charCodeAt(0)) | 0;
  const col = COLORES_AVATAR[Math.abs(h) % COLORES_AVATAR.length];
  return `<span class="adm-avatar${grande ? ' grande' : ''}" style="background:${col}">${iniciales(n)}</span>`;
}

const ETIQUETA_RES = {
  perfecto: ['Perfecta', 'oro'],
  paso: ['Superada', 'ok'],
  perdio: ['Perdida', 'mal']
};

function etiquetaResultado(r)
{
  const [t, c] = ETIQUETA_RES[r] || [r, ''];
  return `<span class="adm-tag ${c}">${escaparHTML(t)}</span>`;
}

function crearAdmin()
{
  adminEl = document.createElement('div');
  adminEl.className = 'adm-fondo';
  adminEl.hidden = true;
  adminEl.innerHTML = `
    <div class="adm-ventana" role="dialog" aria-modal="true" aria-label="Panel de administración">
      <form class="adm-login">
        <div class="adm-login-caja">
          <div class="adm-login-ico">${icono('candado')}</div>
          <h2>Panel de administración</h2>
          <p>Acceso restringido. Escribe el PIN.</p>
          <input type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="• • • •" aria-label="PIN">
          <p class="adm-error" aria-live="polite"></p>
          <button type="submit" class="adm-btn primario">Entrar</button>
          <button type="button" class="adm-btn fantasma" data-cerrar>Volver al modo jugador</button>
          <small>PIN inicial: <b>${PIN_INICIAL}</b> (cámbialo en Ajustes)</small>
        </div>
      </form>
      <div class="adm-app" hidden>
        <aside class="adm-lateral">
          <div class="adm-marca"><span class="adm-logo">A</span><div><b>El Ahorcado</b><small>Modo administrador</small></div></div>
          <nav class="adm-nav"></nav>
          <button type="button" class="adm-nav-btn adm-salir" data-cerrar>${icono('salir')}<span>Salir del modo administrador</span></button>
        </aside>
        <main class="adm-principal">
          <header class="adm-cabecera">
            <div><h2 class="adm-titulo"></h2><p class="adm-sub"></p></div>
            <span class="adm-estado"><i></i>Datos locales · ${escaparHTML(new Date().toLocaleDateString('es'))}</span>
          </header>
          <div class="adm-aviso" aria-live="polite"></div>
          <div class="adm-contenido"></div>
        </main>
      </div>
    </div>`;
  document.body.appendChild(adminEl);

  const form = adminEl.querySelector('.adm-login');
  form.addEventListener('submit', e =>
  {
    e.preventDefault();
    const input = form.querySelector('input');
    if (input.value === pinActual())
    {
      adminDesbloqueado = true;
      input.value = '';
      sonido('click');
      pintarAdmin();
    }
    else
    {
      const caja = form.querySelector('.adm-login-caja');
      form.querySelector('.adm-error').textContent = 'PIN incorrecto';
      caja.classList.remove('tiembla');
      void caja.offsetWidth;
      caja.classList.add('tiembla');
      sonido('error');
      input.select();
    }
  });
  adminEl.querySelectorAll('[data-cerrar]').forEach(b => b.addEventListener('click', cerrarAdmin));
  adminEl.addEventListener('keydown', e =>
  {
    if (e.key !== 'Escape') return;
    if (adminFicha)
    {
      adminFicha = null;
      pintarAdmin();
    }
    else cerrarAdmin();
  });
}

let avisoTimer = 0;

function avisoAdmin(txt, error = false)
{
  const m = adminEl.querySelector('.adm-aviso');
  m.textContent = txt;
  m.className = 'adm-aviso visible' + (error ? ' error' : '');
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() =>
  {
    m.className = 'adm-aviso';
  }, 3200);
}

function pintarAdmin()
{
  adminEl.querySelector('.adm-login').hidden = adminDesbloqueado;
  adminEl.querySelector('.adm-app').hidden = !adminDesbloqueado;
  if (!adminDesbloqueado) return;

  const nav = adminEl.querySelector('.adm-nav');
  nav.innerHTML = '';
  SECCIONES_ADMIN.forEach(([id, nombre]) =>
  {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'adm-nav-btn' + (id === adminSeccion ? ' activo' : '');
    b.innerHTML = `${icono(id === 'ajustes' ? 'datos' : id)}<span>${nombre}</span>`;
    if (id === 'jugadores') b.innerHTML += `<em>${Object.keys(datosGuardados.usuarios).length}</em>`;
    b.addEventListener('click', () =>
    {
      adminSeccion = id;
      adminFicha = null;
      pintarAdmin();
    });
    nav.appendChild(b);
  });
  const cfg = document.createElement('button');
  cfg.type = 'button';
  cfg.className = 'adm-nav-btn adm-nav-config';
  cfg.innerHTML = `${icono('ajustes')}<span>Configuración del juego</span>`;
  cfg.addEventListener('click', () => abrirConfig(true));
  nav.appendChild(cfg);

  const [, titulo, sub] = SECCIONES_ADMIN.find(s => s[0] === adminSeccion);
  adminEl.querySelector('.adm-titulo').textContent = titulo;
  adminEl.querySelector('.adm-sub').textContent = sub;

  const vieja = adminEl.querySelector('.adm-ficha-fondo');
  if (vieja) vieja.remove();
  const c = adminEl.querySelector('.adm-contenido');
  c.innerHTML = '';
  (
  {
    panel: pintarPanel,
    jugadores: pintarJugadores,
    actividad: pintarActividad,
    palabras: pintarPalabrasAdmin,
    ajustes: pintarAjustes
  })[adminSeccion](c);
  if (adminFicha && datosGuardados.usuarios[adminFicha]) pintarFicha(adminFicha);
}

function pintarPanel(c)
{
  const js = jugadores();
  const partidas = todasLasPartidas();
  const ganadas = partidas.filter(p => p.resultado !== 'perdio').length;
  const semana = Date.now() - 7 * 86400000;
  const activos = js.filter(j => j.e.ultima >= semana).length;
  const enCurso = js.filter(j => j.u.partida && Array.isArray(j.u.partida.mazo)).length;

  const kpis = [
    ['Jugadores', js.length, `${activos} activos esta semana`, 'azul'],
    ['Partidas jugadas', partidas.length, `${partidas.filter(p => p.fecha >= semana).length} en 7 días`, 'morado'],
    ['Tasa de victoria', partidas.length ? Math.round(ganadas / partidas.length * 100) + '%' : '—', `${ganadas} ganadas`, 'verde'],
    ['Partidas en curso', enCurso, 'guardadas para continuar', 'ocre']
  ];
  c.insertAdjacentHTML('beforeend', `<div class="adm-kpis">${kpis.map(([t, v, d, col]) => `
    <div class="adm-kpi ${col}"><span>${t}</span><b>${v}</b><small>${d}</small></div>`).join('')}</div>`);

  const dias = [];
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  for (let i = 13; i >= 0; i--)
  {
    const d = new Date(hoy);
    d.setDate(d.getDate() - i);
    dias.push(
    {
      ini: d.getTime(),
      fin: d.getTime() + 86400000,
      g: 0,
      p: 0,
      etiqueta: `${d.getDate()}/${d.getMonth() + 1}`
    });
  }
  partidas.forEach(x =>
  {
    const d = dias.find(d => x.fecha >= d.ini && x.fecha < d.fin);
    if (d)
    {
      if (x.resultado === 'perdio') d.p++;
      else d.g++;
    }
  });
  const max = Math.max(1, ...dias.map(d => d.g + d.p));
  const W = 560,
    H = 170,
    bw = W / dias.length;
  const barras = dias.map((d, i) =>
  {
    const hg = d.g / max * (H - 30),
      hp = d.p / max * (H - 30);
    const x = i * bw + bw * 0.2,
      w = bw * 0.6;
    return `<g><title>${d.etiqueta}: ${d.g} ganadas, ${d.p} perdidas</title>
      <rect x="${x}" y="${H - 18 - hg}" width="${w}" height="${hg}" rx="2" class="g"/>
      <rect x="${x}" y="${H - 18 - hg - hp}" width="${w}" height="${hp}" rx="2" class="p"/>
      ${i % 2 === 1 ? `<text x="${x + w / 2}" y="${H - 4}">${d.etiqueta}</text>` : ''}</g>`;
  }).join('');

  const ranking = js.filter(j => j.e.total > 0).sort((a, b) => b.e.puntos - a.e.puntos).slice(0, 5);
  c.insertAdjacentHTML('beforeend', `
    <div class="adm-rejilla">
      <section class="adm-tarjeta ancha">
        <header><h3>Actividad · últimos 14 días</h3>
          <span class="adm-leyenda"><i class="g"></i>Ganadas <i class="p"></i>Perdidas</span></header>
        <svg class="adm-grafica" viewBox="0 0 ${W} ${H}" role="img" aria-label="Partidas por día">
          <line x1="0" x2="${W}" y1="${H - 18}" y2="${H - 18}" class="eje"/>${barras}</svg>
      </section>
      <section class="adm-tarjeta">
        <header><h3>Top jugadores</h3><small>por puntos</small></header>
        ${ranking.length ? `<ol class="adm-top">${ranking.map((j, i) => `
          <li data-jugador="${escaparHTML(j.nombre)}" title="Ver ficha"><span class="adm-puesto p${i + 1}">${i + 1}</span>${avatar(j.nombre)}
            <span class="adm-top-nombre">${escaparHTML(j.nombre)}<small>${j.e.victorias} ganadas · ${j.e.pct}%</small></span>
            <b>${j.e.puntos}</b></li>`).join('')}</ol>`
        : '<p class="adm-vacio">Aún no hay partidas terminadas.</p>'}
      </section>
      <section class="adm-tarjeta">
        <header><h3>Últimas partidas</h3><button type="button" class="adm-enlace" data-ir="actividad">Ver todas</button></header>
        ${partidas.length ? `<ul class="adm-feed">${partidas.slice(0, 6).map(p => `
          <li>${avatar(p.nombre)}<span><b>${escaparHTML(p.nombre)}</b> · ${escaparHTML(NOMBRE_MODO[p.modo] || p.modo)}
            (${escaparHTML(NOMBRE_NIVEL[p.nivel] || p.nivel)})<small>${haceCuanto(p.fecha)}</small></span>${etiquetaResultado(p.resultado)}</li>`).join('')}</ul>`
        : '<p class="adm-vacio">Sin actividad todavía.</p>'}
      </section>
      <section class="adm-tarjeta ancha">
        <header><h3>Partidas por nivel</h3></header>
        ${NIVELES.map(n => {
          const del = partidas.filter(p => p.nivel === n);
          const g = del.filter(p => p.resultado !== 'perdio').length;
          const pct = del.length ? Math.round(g / del.length * 100) : 0;
          return `<div class="adm-nivel ${n}"><span>${NOMBRE_NIVEL[n]}</span>
            <span class="adm-barra"><i style="width:${del.length / Math.max(1, partidas.length) * 100}%"></i></span>
            <small>${del.length} jugadas · ${pct}% victorias</small></div>`;
        }).join('')}
      </section>
    </div>`);

  c.querySelectorAll('[data-jugador]').forEach(li => li.addEventListener('click', () =>
  {
    adminSeccion = 'jugadores';
    adminFicha = li.dataset.jugador;
    pintarAdmin();
  }));
  const ir = c.querySelector('[data-ir]');
  if (ir) ir.addEventListener('click', () =>
  {
    adminSeccion = 'actividad';
    pintarAdmin();
  });
}

function pintarJugadores(c)
{
  c.insertAdjacentHTML('beforeend', `
    <div class="adm-barra-herr">
      <input type="search" class="adm-input" placeholder="Buscar jugador…" aria-label="Buscar jugador" autocomplete="off">
      <select class="adm-input adm-orden" aria-label="Ordenar">
        <option value="reciente">Más recientes</option>
        <option value="puntos">Más puntos</option>
        <option value="partidas">Más partidas</option>
        <option value="nombre">Nombre (A-Z)</option>
      </select>
    </div>
    <div class="adm-tarjeta sin-relleno"><div class="adm-tabla-caja"></div></div>`);
  const input = c.querySelector('input');
  const orden = c.querySelector('.adm-orden');
  input.value = adminFiltro;
  const caja = c.querySelector('.adm-tabla-caja');

  const pintarTabla = () =>
  {
    const f = adminFiltro.toLowerCase();
    const filas = jugadores().filter(j => j.nombre.toLowerCase().includes(f));
    const por = {
      reciente: (a, b) => (b.e.ultima || b.u.creado || 0) - (a.e.ultima || a.u.creado || 0),
      puntos: (a, b) => b.e.puntos - a.e.puntos,
      partidas: (a, b) => b.e.total - a.e.total,
      nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es')
    };
    filas.sort(por[orden.value]);
    if (!filas.length)
    {
      caja.innerHTML = `<p class="adm-vacio">${f ? 'Ningún jugador coincide con la búsqueda.' : 'Todavía no hay jugadores.'}</p>`;
      return;
    }
    caja.innerHTML = `<table class="adm-tabla">
      <thead><tr><th>Jugador</th><th>Estado</th><th class="num">Partidas</th><th class="num">Victorias</th><th class="num">Puntos</th><th>Última vez</th><th></th></tr></thead>
      <tbody>${filas.map(({ nombre, u, e }) => `
        <tr data-n="${escaparHTML(nombre)}">
          <td><span class="adm-jugador">${avatar(nombre)}<span>${escaparHTML(nombre)}${nombre === usuario ? '<small>sesión actual</small>' : ''}</span></span></td>
          <td>${u.bloqueado ? '<span class="adm-tag mal">Bloqueado</span>' : (u.partida && u.partida.mazo ? '<span class="adm-tag oro">Jugando</span>' : '<span class="adm-tag ok">Activo</span>')}</td>
          <td class="num">${e.total}</td>
          <td class="num">${e.victorias} <small>${e.total ? '(' + e.pct + '%)' : ''}</small></td>
          <td class="num"><b>${e.puntos}</b></td>
          <td>${haceCuanto(e.ultima || u.creado)}</td>
          <td class="adm-acciones">
            <button type="button" class="adm-btn mini" data-a="ver">Ver ficha</button>
            <button type="button" class="adm-btn mini ${u.bloqueado ? '' : 'peligro'}" data-a="bloquear">${u.bloqueado ? 'Desbloquear' : 'Bloquear'}</button>
          </td>
        </tr>`).join('')}</tbody></table>`;
    caja.querySelectorAll('tr[data-n]').forEach(tr =>
    {
      const n = tr.dataset.n;
      tr.querySelector('[data-a="ver"]').addEventListener('click', () =>
      {
        adminFicha = n;
        pintarFicha(n);
      });
      tr.querySelector('[data-a="bloquear"]').addEventListener('click', () => alternarBloqueo(n, pintarTabla));
    });
  };
  input.addEventListener('input', () =>
  {
    adminFiltro = input.value;
    pintarTabla();
  });
  orden.addEventListener('change', pintarTabla);
  pintarTabla();
}

function alternarBloqueo(n, despues)
{
  const u = datosGuardados.usuarios[n];
  if (!u) return;
  u.bloqueado = !u.bloqueado;
  guardarDatos();
  if (u.bloqueado && n === usuario) revisarSesionAdmin(true);
  avisoAdmin(u.bloqueado ? `${n} ha sido bloqueado: no podrá entrar a jugar.` : `${n} ya puede volver a jugar.`);
  if (despues) despues();
}

function pintarFicha(n)
{
  const u = datosGuardados.usuarios[n];
  const viejo = adminEl.querySelector('.adm-ficha-fondo');
  if (viejo) viejo.remove();
  if (!u) return;
  const e = statsDe(u);
  const guardada = u.partida && Array.isArray(u.partida.mazo);
  const fondo = document.createElement('div');
  fondo.className = 'adm-ficha-fondo';
  fondo.innerHTML = `
    <aside class="adm-ficha" aria-label="Ficha de ${escaparHTML(n)}">
      <button type="button" class="adm-x" aria-label="Cerrar ficha">×</button>
      <div class="adm-ficha-cab">${avatar(n, true)}
        <div><h3>${escaparHTML(n)}</h3>
          <small>Cuenta creada: ${u.creado > 1e6 ? fechaCorta(u.creado).split(' ')[0] : '—'}</small>
          ${u.bloqueado ? '<span class="adm-tag mal">Bloqueado</span>' : '<span class="adm-tag ok">Activo</span>'}</div></div>
      <div class="adm-mini-kpis">
        <div><b>${e.total}</b><span>Partidas</span></div>
        <div><b>${e.victorias}</b><span>Victorias</span></div>
        <div><b>${e.perfectas}</b><span>Perfectas</span></div>
        <div><b>${e.mejorRacha}</b><span>Mejor racha</span></div>
        <div><b>${e.puntos}</b><span>Puntos</span></div>
        <div><b>${e.total ? e.pct + '%' : '—'}</b><span>Victoria</span></div>
      </div>
      ${guardada ? `<p class="adm-nota">Tiene una partida guardada: ${escaparHTML(NOMBRE_MODO[u.partida.modo] || '')} · ${escaparHTML(NOMBRE_NIVEL[u.partida.nivel] || '')} · ronda ${Math.min(RONDAS, (u.partida.ronda | 0) + (u.partida.actual ? 0 : 1))} de ${RONDAS}.</p>` : ''}
      <h4>Historial</h4>
      <ul class="adm-historial">${(u.historial || []).slice(0, 30).map(x => `
        <li><span>${escaparHTML(NOMBRE_MODO[x.modo] || x.modo)} · ${escaparHTML(NOMBRE_NIVEL[x.nivel] || x.nivel)}<small>${fechaCorta(x.fecha)} · rondas ${x.ganadas}-${x.perdidas}</small></span>${etiquetaResultado(x.resultado)}</li>`).join('')
        || '<li class="adm-vacio">Sin partidas terminadas.</li>'}</ul>
      <h4>Moderación</h4>
      <div class="adm-ficha-acciones">
        <button type="button" class="adm-btn" data-a="bloquear">${u.bloqueado ? 'Desbloquear' : 'Bloquear'} jugador</button>
        ${guardada ? '<button type="button" class="adm-btn" data-a="partida">Borrar partida guardada</button>' : ''}
        ${e.total ? '<button type="button" class="adm-btn" data-a="historial">Reiniciar estadísticas</button>' : ''}
        <button type="button" class="adm-btn peligro" data-a="eliminar">Eliminar cuenta</button>
      </div>
    </aside>`;
  adminEl.querySelector('.adm-principal').appendChild(fondo);
  const cerrar = () =>
  {
    adminFicha = null;
    fondo.remove();
  };
  fondo.addEventListener('mousedown', ev =>
  {
    if (ev.target === fondo) cerrar();
  });
  fondo.querySelector('.adm-x').addEventListener('click', cerrar);
  fondo.querySelector('[data-a="bloquear"]').addEventListener('click', () => alternarBloqueo(n, pintarAdmin));
  const bp = fondo.querySelector('[data-a="partida"]');
  if (bp) bp.addEventListener('click', () =>
  {
    u.partida = null;
    u.partidas = {};
    guardarDatos();
    avisoAdmin(`Partida guardada de ${n} borrada.`);
    pintarAdmin();
  });
  const bh = fondo.querySelector('[data-a="historial"]');
  if (bh) bh.addEventListener('click', () =>
  {
    if (!confirm(`¿Reiniciar las estadísticas de ${n}? Se borran sus ${e.total} partidas.`)) return;
    u.historial = [];
    guardarDatos();
    avisoAdmin(`Estadísticas de ${n} reiniciadas.`);
    pintarAdmin();
  });
  fondo.querySelector('[data-a="eliminar"]').addEventListener('click', () =>
  {
    if (!confirm(`¿Eliminar la cuenta de ${n} con todos sus datos? No se puede deshacer.`)) return;
    delete datosGuardados.usuarios[n];
    if (datosGuardados.ultimo === n) datosGuardados.ultimo = null;
    guardarDatos();
    revisarSesionAdmin();
    adminFicha = null;
    avisoAdmin(`Cuenta de ${n} eliminada.`);
    pintarAdmin();
  });
}

function pintarActividad(c)
{
  const partidas = todasLasPartidas();
  c.insertAdjacentHTML('beforeend', `
    <div class="adm-barra-herr">
      <select class="adm-input" data-f="res" aria-label="Resultado">
        <option value="">Todos los resultados</option><option value="perfecto">Perfectas</option>
        <option value="paso">Superadas</option><option value="perdio">Perdidas</option></select>
      <select class="adm-input" data-f="nivel" aria-label="Nivel">
        <option value="">Todos los niveles</option>${NIVELES.map(n => `<option value="${n}">${NOMBRE_NIVEL[n]}</option>`).join('')}</select>
      <span class="adm-contador"></span>
    </div>
    <div class="adm-tarjeta sin-relleno"><div class="adm-tabla-caja"></div></div>`);
  const fRes = c.querySelector('[data-f="res"]'),
    fNiv = c.querySelector('[data-f="nivel"]');
  const caja = c.querySelector('.adm-tabla-caja');
  const pintar = () =>
  {
    const l = partidas.filter(p => (!fRes.value || p.resultado === fRes.value) && (!fNiv.value || p.nivel === fNiv.value));
    c.querySelector('.adm-contador').textContent = `${l.length} partidas`;
    caja.innerHTML = l.length ? `<table class="adm-tabla">
      <thead><tr><th>Fecha</th><th>Jugador</th><th>Modo</th><th>Nivel</th><th class="num">Rondas</th><th class="num">Racha</th><th>Resultado</th></tr></thead>
      <tbody>${l.slice(0, 300).map(p => `<tr>
        <td>${fechaCorta(p.fecha)}</td>
        <td><span class="adm-jugador">${avatar(p.nombre)}${escaparHTML(p.nombre)}</span></td>
        <td>${escaparHTML(NOMBRE_MODO[p.modo] || p.modo)}</td>
        <td><span class="adm-punto ${escaparHTML(p.nivel)}"></span>${escaparHTML(NOMBRE_NIVEL[p.nivel] || p.nivel)}</td>
        <td class="num">${p.ganadas}-${p.perdidas}</td><td class="num">${p.racha || 0}</td>
        <td>${etiquetaResultado(p.resultado)}</td></tr>`).join('')}</tbody></table>` :
      '<p class="adm-vacio">No hay partidas con esos filtros.</p>';
  };
  fRes.addEventListener('change', pintar);
  fNiv.addEventListener('change', pintar);
  pintar();
}

let adminCategoria = null;

function pintarPalabrasAdmin(c)
{
  if (!CATEGORIAS.includes(adminCategoria)) adminCategoria = CATEGORIAS[0];
  const porNivel = NIVELES.map(n => BANCO.filter(b => nivelDe(b.palabra) === n).length);
  const editadas = CATEGORIAS.filter(cat => JSON.stringify(listasPalabras[cat]) !== JSON.stringify(ORIGINALES[cat])).length;
  c.insertAdjacentHTML('beforeend', `
    <div class="adm-kpis">
      <div class="adm-kpi azul"><span>Palabras en total</span><b>${BANCO.length}</b><small>${CATEGORIAS.length} categorías · ${editadas} editadas</small></div>
      ${NIVELES.map((n, i) => `<div class="adm-kpi ${['verde', 'ocre', 'rojo'][i]}"><span>${NOMBRE_NIVEL[n]}</span><b>${porNivel[i]}</b><small>${DETALLE_NIVEL[n].split(': ')[1]}</small></div>`).join('')}
    </div>
    <section class="adm-tarjeta">
      <div class="adm-cats" role="tablist" aria-label="Categorías"></div>
      <form class="adm-fila-botones adm-agregar">
        <input type="text" class="adm-input" maxlength="${MAX_LETRAS + 4}" placeholder="Nueva palabra para ${escaparHTML(adminCategoria)}…" autocomplete="off" spellcheck="false" aria-label="Nueva palabra">
        <button type="submit" class="adm-btn primario">Agregar</button>
      </form>
      <p class="adm-texto adm-ayuda">Máximo ${MAX_POR_NIVEL} palabras por nivel. El nivel se asigna solo según el largo. Clic en una palabra para cambiarla · × para borrarla.</p>
      <div class="adm-columnas"></div>
      <div class="adm-fila-botones adm-pie-palabras">
        <button type="button" class="adm-btn" data-a="restaurar-cat">Restaurar esta categoría</button>
        <button type="button" class="adm-btn peligro" data-a="restaurar" ${editadas ? '' : 'disabled'}>Restaurar todas (${editadas} editadas)</button>
      </div>
    </section>`);

  const aplicar = (txt, error = false) =>
  {
    guardarPalabras();
    reconstruirBanco();
    pintarAdmin();
    if (txt) avisoAdmin(txt, error);
    const inp = adminEl.querySelector('.adm-agregar input');
    if (inp) inp.focus();
  };

  const cats = c.querySelector('.adm-cats');
  CATEGORIAS.forEach(cat =>
  {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', cat === adminCategoria);
    const cambiada = JSON.stringify(listasPalabras[cat]) !== JSON.stringify(ORIGINALES[cat]);
    b.innerHTML = `${escaparHTML(cat)} <em>${listasPalabras[cat].length}</em>${cambiada ? '<i title="Editada"></i>' : ''}`;
    b.addEventListener('click', () =>
    {
      adminCategoria = cat;
      pintarAdmin();
    });
    cats.appendChild(b);
  });

  c.querySelector('.adm-agregar').addEventListener('submit', e =>
  {
    e.preventDefault();
    const input = e.target.querySelector('input');
    const lista = listasPalabras[adminCategoria];
    const p = normalizarPalabra(input.value);
    const error = validarPalabra(p, lista);
    if (error)
    {
      avisoAdmin(error, true);
      input.focus();
      return;
    }
    lista.push(p);
    aplicar(`${p} agregada a ${adminCategoria} (${NOMBRE_NIVEL[nivelDe(p)]}).`);
  });

  const cols = c.querySelector('.adm-columnas');
  const lista = listasPalabras[adminCategoria];
  NIVELES.forEach(n =>
  {
    const indices = lista.map((p, i) => i).filter(i => nivelDe(lista[i]) === n);
    const lleno = indices.length >= MAX_POR_NIVEL;
    const col = document.createElement('div');
    col.className = `adm-col ${n}${lleno ? ' lleno' : ''}`;
    col.innerHTML = `<h4>${NOMBRE_NIVEL[n]}<span>${indices.length}/${MAX_POR_NIVEL}</span></h4>
      <div class="adm-progreso"><i style="width:${Math.min(100, indices.length / MAX_POR_NIVEL * 100)}%"></i></div>`;
    const ul = document.createElement('ul');
    if (!indices.length) ul.innerHTML = '<li class="adm-vacio">Sin palabras</li>';
    indices.forEach(i =>
    {
      const li = document.createElement('li');
      li.className = 'adm-palabra';
      li.innerHTML = `<button type="button" class="adm-palabra-txt" title="Clic para cambiarla">${escaparHTML(lista[i])}</button>
        <button type="button" class="adm-palabra-x" aria-label="Borrar ${escaparHTML(lista[i])}">×</button>`;
      li.querySelector('.adm-palabra-x').addEventListener('click', () =>
      {
        const p = lista[i];
        lista.splice(i, 1);
        aplicar(`${p} borrada.`);
      });
      li.querySelector('.adm-palabra-txt').addEventListener('click', () => editarPalabraAdmin(li, i));
      ul.appendChild(li);
    });
    col.appendChild(ul);
    cols.appendChild(col);
  });

  c.querySelector('[data-a="restaurar-cat"]').addEventListener('click', () =>
  {
    if (!confirm(`¿Volver a las palabras originales de "${adminCategoria}"? Se pierden tus cambios en esta categoría.`)) return;
    listasPalabras[adminCategoria] = [...ORIGINALES[adminCategoria]];
    aplicar(`${adminCategoria} restaurada.`);
  });
  c.querySelector('[data-a="restaurar"]').addEventListener('click', () =>
  {
    if (!confirm('¿Volver a las palabras originales en TODAS las categorías? Se pierden los cambios.')) return;
    CATEGORIAS.forEach(cat =>
    {
      listasPalabras[cat] = [...ORIGINALES[cat]];
    });
    aplicar('Todas las palabras restauradas.');
  });

  function editarPalabraAdmin(li, i)
  {
    const original = lista[i];
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'adm-input adm-edita';
    input.value = original;
    input.maxLength = MAX_LETRAS + 4;
    input.spellcheck = false;
    li.replaceChildren(input);
    input.focus();
    input.select();
    let terminado = false;
    const guardar = () =>
    {
      if (terminado) return;
      terminado = true;
      const p = normalizarPalabra(input.value);
      if (p === original) return pintarAdmin();
      const error = validarPalabra(p, lista, i);
      if (error)
      {
        pintarAdmin();
        avisoAdmin(error, true);
        return;
      }
      lista[i] = p;
      aplicar(`${original} → ${p}` + (nivelDe(p) !== nivelDe(original) ? ` (ahora en ${NOMBRE_NIVEL[nivelDe(p)]})` : ''));
    };
    input.addEventListener('keydown', e =>
    {
      if (e.key === 'Enter')
      {
        e.preventDefault();
        guardar();
      }
      else if (e.key === 'Escape')
      {
        e.preventDefault();
        e.stopPropagation();
        terminado = true;
        pintarAdmin();
      }
    });
    input.addEventListener('blur', guardar);
  }
}

function pintarAjustes(c)
{
  c.insertAdjacentHTML('beforeend', `
    <div class="adm-rejilla">
      <section class="adm-tarjeta">
        <header><h3>Copia de seguridad</h3></header>
        <p class="adm-texto">Descarga un archivo con todos los jugadores, sus partidas y las palabras editadas, o recupéralo en otro navegador.</p>
        <div class="adm-fila-botones">
          <button type="button" class="adm-btn primario" data-a="exportar">Exportar datos</button>
          <label class="adm-btn">Importar datos<input type="file" accept=".json,application/json" hidden></label>
        </div>
      </section>
      <section class="adm-tarjeta">
        <header><h3>Seguridad</h3></header>
        <p class="adm-texto">Cambia el PIN para entrar a este panel (mínimo 4 caracteres).</p>
        <form class="adm-fila-botones adm-pin-form">
          <input type="password" class="adm-input" maxlength="12" placeholder="Nuevo PIN" autocomplete="new-password" aria-label="Nuevo PIN">
          <button type="submit" class="adm-btn primario">Guardar</button>
        </form>
      </section>
      <section class="adm-tarjeta ancha zona-peligro">
        <header><h3>Zona peligrosa</h3></header>
        <p class="adm-texto">Borra todas las cuentas, estadísticas y partidas guardadas. Las palabras no se tocan.</p>
        <button type="button" class="adm-btn peligro" data-a="borrar">Borrar todos los jugadores</button>
      </section>
    </div>`);

  c.querySelector('[data-a="exportar"]').addEventListener('click', () =>
  {
    const datos = {
      app: 'ahorcado',
      version: 1,
      exportado: new Date().toISOString(),
      datos: datosGuardados,
      palabras: listasPalabras
    };
    const blob = new Blob([JSON.stringify(datos, null, 2)],
    {
      type: 'application/json'
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ahorcado-datos-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    avisoAdmin('Archivo descargado.');
  });

  c.querySelector('input[type="file"]').addEventListener('change', e =>
  {
    const archivo = e.target.files[0];
    if (!archivo) return;
    archivo.text().then(txt =>
      {
        const d = JSON.parse(txt);
        if (!d || d.app !== 'ahorcado' || !d.datos || typeof d.datos.usuarios !== 'object') throw new Error('formato');
        if (!confirm('Se reemplazarán los jugadores y palabras actuales por los del archivo. ¿Seguir?')) return;
        datosGuardados = {
          ultimo: d.datos.usuarios[usuario] ? usuario : null,
          usuarios: d.datos.usuarios
        };
        guardarDatos();
        revisarSesionAdmin();
        if (d.palabras && typeof d.palabras === 'object')
        {
          CATEGORIAS.forEach(cat =>
          {
            if (Array.isArray(d.palabras[cat])) listasPalabras[cat] = d.palabras[cat].filter(p => typeof p === 'string' && p);
          });
          guardarPalabras();
          reconstruirBanco();
        }
        avisoAdmin(`Datos importados: ${Object.keys(datosGuardados.usuarios).length} jugadores.`);
        pintarAdmin();
      }).catch(() => avisoAdmin('Ese archivo no es una copia válida del Ahorcado.', true))
      .finally(() =>
      {
        e.target.value = '';
      });
  });

  c.querySelector('.adm-pin-form').addEventListener('submit', e =>
  {
    e.preventDefault();
    const input = e.target.querySelector('input');
    const v = input.value.trim();
    if (v.length < 4) return avisoAdmin('El PIN debe tener al menos 4 caracteres.', true);
    try
    {
      localStorage.setItem(CLAVE_PIN, v);
    }
    catch (err)
    {
      return avisoAdmin('No se pudo guardar el PIN.', true);
    }
    input.value = '';
    avisoAdmin('PIN cambiado.');
  });

  c.querySelector('[data-a="borrar"]').addEventListener('click', () =>
  {
    const n = Object.keys(datosGuardados.usuarios).length;
    if (!confirm(`¿Borrar los ${n} jugadores con todas sus partidas? No se puede deshacer.`)) return;
    datosGuardados = {
      ultimo: null,
      usuarios:
      {}
    };
    guardarDatos();
    revisarSesionAdmin();
    avisoAdmin('Todos los datos de jugadores se borraron.');
    pintarAdmin();
  });
}

function abrirAdmin()
{
  if (!adminEl) crearAdmin();
  adminDesbloqueado = false;
  adminSeccion = 'panel';
  adminFiltro = '';
  adminFicha = null;
  adminEl.querySelector('.adm-error').textContent = '';
  pintarAdmin();
  adminEl.hidden = false;
  adminEl.querySelector('.adm-login input').focus();
}

function cerrarAdmin()
{
  if (!adminEl || adminEl.hidden) return;
  adminEl.hidden = true;
  adminDesbloqueado = false;
  adminFicha = null;
  sonido('click');
  if (pantalla === 'inicio' || pantalla === 'login') irA(pantalla);
}

function revisarSesionAdmin(forzar = false)
{
  if (usuario && (forzar || !datosGuardados.usuarios[usuario]))
  {
    usuario = null;
    datosGuardados.ultimo = null;
    guardarDatos();
    nombreEscrito = '';
    irA('login');
  }
}
