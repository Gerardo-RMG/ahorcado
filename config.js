// ================================
//   CONFIGURACIÓN
//   Pantalla de ajustes al estilo de los videojuegos: pestañas arriba
//   (Juego, Audio, Pantalla, Controles), filas con selectores ◀ ▶,
//   deslizadores y interruptores, y un panel a la derecha que explica
//   la opción señalada. Los valores viven en CONFIG (ahorcado.js) y se
//   guardan en el navegador al momento.
// ================================

let configEl = null;
let configPestana = 'audio';
let configAdmin = false; // true = abierta desde el modo administrador (incluye las reglas)

function configAbierta()
{
  return !!configEl && !configEl.hidden;
}

// Cada opción: tipo 'selector' (valores con ◀ ▶), 'deslizador' (0-100),
// 'interruptor' (sí/no) o 'accion' (botón)
function opcionesConfig()
{
  const enPartida = pantalla === 'juego';
  const notaPartida = enPartida ? ' Se aplica al empezar la próxima partida.' : '';
  return {
    juego: [
    {
      id: 'rondas',
      tipo: 'selector',
      nombre: 'Rondas por partida',
      valores: [3, 4, 5, 6, 7, 8, 9, 10],
      texto: v => `${v} palabras`,
      info: 'Cuántas palabras hay que adivinar en cada partida. Más rondas = partidas más largas.' + notaPartida,
      cambio: () =>
      {
        CONFIG.maxPerdidas = Math.min(CONFIG.maxPerdidas, CONFIG.rondas - 1);
      }
    },
    {
      id: 'maxPerdidas',
      tipo: 'selector',
      nombre: 'Rondas que puedes perder',
      valores: Array.from(
      {
        length: CONFIG.rondas
      }, (_, i) => i),
      texto: v => v === 0 ? 'Ninguna' : `${v}`,
      info: 'Si pierdes más rondas que este número, pierdes la partida. "Ninguna" es el modo más difícil.' + notaPartida
    },
    {
      id: 'comodines',
      tipo: 'selector',
      nombre: 'Comodines iniciales',
      valores: [0, 1, 2, 3, 4, 5],
      texto: v => v === 0 ? 'Sin comodines' : '★'.repeat(v),
      info: 'Comodines al empezar. Cada uno revela una letra pero cuenta como fallo.' + notaPartida
    },
    {
      id: 'dificultad',
      tipo: 'accion',
      nombre: 'Ajustes rápidos',
      botones: [
        ['Relajado',
        {
          rondas: 5,
          maxPerdidas: 4,
          comodines: 5
        }],
        ['Normal',
        {
          rondas: 5,
          maxPerdidas: 3,
          comodines: 3
        }],
        ['Experto',
        {
          rondas: 8,
          maxPerdidas: 1,
          comodines: 1
        }]
      ],
      info: 'Elige un estilo de juego de una vez. Relajado: más ayudas. Experto: más rondas y casi sin errores.' + notaPartida
    }],
    audio: [
    {
      id: 'sonido',
      tipo: 'interruptor',
      nombre: 'Sonido',
      leer: () => sonidoActivo,
      escribir: v =>
      {
        sonidoActivo = v;
        if (!v)
        {
          pararVoz();
          detenerMusica();
        }
        else
        {
          musicaIniciadaPorUsuario = true;
          iniciarMusica();
        }
      },
      info: 'Activa o silencia todo el sonido del juego. Es lo mismo que el botón del altavoz.'
    },
    {
      id: 'volGeneral',
      tipo: 'deslizador',
      nombre: 'Volumen general',
      info: 'Controla el volumen de todo a la vez.'
    },
    {
      id: 'musica',
      tipo: 'interruptor',
      nombre: 'Música de fondo',
      info: 'La melodía del oeste que suena mientras juegas.'
    },
    {
      id: 'volMusica',
      tipo: 'deslizador',
      nombre: 'Volumen de la música',
      info: 'La música baja sola cuando el muñeco habla.'
    },
    {
      id: 'volEfectos',
      tipo: 'deslizador',
      nombre: 'Efectos de sonido',
      info: 'Clics, aciertos, fallos y fanfarrias.',
      prueba: 'acierto'
    },
    {
      id: 'voz',
      tipo: 'interruptor',
      nombre: 'Voz del muñeco',
      info: 'El muñeco dice sus frases en voz alta. Si lo apagas, solo verás el globo de texto.'
    },
    {
      id: 'volVoz',
      tipo: 'deslizador',
      nombre: 'Volumen de la voz',
      info: 'Qué tan fuerte habla el muñeco.'
    }],
    pantalla: [
    {
      id: 'tema',
      tipo: 'selector',
      nombre: 'Tema',
      valores: Object.keys(TEMAS),
      texto: v => TEMAS[v].nombre,
      info: 'Cambia los colores del papel, la hoja y el marco de madera. Se aplica al instante.'
    },
    {
      id: 'muneco',
      tipo: 'selector',
      nombre: 'Muñeco',
      valores: Object.keys(MUNECOS),
      texto: v => MUNECOS[v].nombre,
      info: 'Elige el personaje: cambia su ropa y su sombrero. Se aplica al instante.'
    },
    {
      id: 'completa',
      tipo: 'interruptor',
      nombre: 'Pantalla completa',
      leer: () => enPantallaCompleta(),
      escribir: () => alternarPantallaCompleta(),
      info: 'Ocupa toda la pantalla. También puedes usar el botón de las cuatro esquinas, arriba a la derecha.'
    },
    {
      id: 'confeti',
      tipo: 'interruptor',
      nombre: 'Confeti',
      info: 'Lluvia de papelitos de colores al ganar rondas y partidas.'
    },
    {
      id: 'temblor',
      tipo: 'interruptor',
      nombre: 'Temblor de pantalla',
      info: 'La hoja tiembla cuando fallas. Desactívalo si te molesta el movimiento.'
    },
    {
      id: 'fondoAnimado',
      tipo: 'interruptor',
      nombre: 'Fondo animado',
      info: 'Garabatos, letras y papelitos que se mueven en el menú.'
    }]
  };
}

const ATAJOS = [
  ['Durante la partida', [
    [
      ['A', '…', 'Z'], 'Probar una letra'
    ],
    [
      ['Espacio'], 'Usar un comodín'
    ],
    [
      ['Enter'], 'Seguir a la siguiente ronda'
    ],
    [
      ['Esc'], 'Volver al menú (se guarda la partida)'
    ]
  ]],
  ['Menú de nivel', [
    [
      ['1'], 'Nivel fácil'
    ],
    [
      ['2'], 'Nivel normal'
    ],
    [
      ['3'], 'Nivel difícil'
    ],
    [
      ['T'], 'Todas las categorías'
    ],
    [
      ['R'], 'Ver reglas'
    ],
    [
      ['Enter'], 'Jugar'
    ],
    [
      ['Esc'], 'Atrás'
    ]
  ]],
  ['Inicio e historial', [
    [
      ['Enter'], 'Continuar partida'
    ],
    [
      ['N'], 'Nueva partida'
    ],
    [
      ['P'], 'Partidas jugadas'
    ],
    [
      ['←', '→'], 'Cambiar de página en el historial'
    ]
  ]],
  ['Categorías', [
    [
      ['Ctrl', 'Clic'], 'Sumar o quitar varias categorías'
    ]
  ]]
];

const TODAS_PESTANAS_CONFIG = [
  ['juego', 'Juego'],
  ['audio', 'Audio'],
  ['pantalla', 'Pantalla'],
  ['controles', 'Controles']
];
// En modo jugador las reglas (pestaña Juego) no se ven: solo las cambia el administrador
function pestanasConfig()
{
  return configAdmin ? TODAS_PESTANAS_CONFIG : TODAS_PESTANAS_CONFIG.filter(p => p[0] !== 'juego');
}

function crearConfig()
{
  configEl = document.createElement('div');
  configEl.className = 'cfg-fondo';
  configEl.hidden = true;
  configEl.innerHTML = `
    <div class="cfg-ventana" role="dialog" aria-modal="true" aria-labelledby="cfg-titulo">
      <header class="cfg-cabecera">
        <h2 id="cfg-titulo">Configuración</h2>
        <span class="cfg-modo"></span>
        <nav class="cfg-tabs" role="tablist"></nav>
      </header>
      <div class="cfg-cuerpo">
        <div class="cfg-lista" role="tabpanel"></div>
        <aside class="cfg-info" aria-live="polite"><h3></h3><p></p></aside>
      </div>
      <footer class="cfg-pie">
        <button type="button" class="cfg-boton" data-a="restablecer"><kbd>R</kbd> Restablecer</button>
        <span class="cfg-guardado">Los cambios se guardan solos</span>
        <button type="button" class="cfg-boton principal" data-a="volver"><kbd>Esc</kbd> Volver</button>
      </footer>
    </div>`;
  document.body.appendChild(configEl);

  configEl.querySelector('[data-a="volver"]').addEventListener('click', cerrarConfig);
  configEl.querySelector('[data-a="restablecer"]').addEventListener('click', restablecerConfig);
  configEl.addEventListener('mousedown', e =>
  {
    if (e.target === configEl) cerrarConfig();
  });
  configEl.addEventListener('keydown', e =>
  {
    const enCampo = e.target.tagName === 'INPUT';
    if (e.key === 'Escape')
    {
      e.preventDefault();
      cerrarConfig();
    }
    else if ((e.key === 'r' || e.key === 'R') && !enCampo) restablecerConfig();
    else if ((e.key === 'q' || e.key === 'Q' || e.key === 'e' || e.key === 'E') && !enCampo)
    {
      // Q / E cambian de pestaña, como en muchos juegos
      const i = pestanasConfig().findIndex(p => p[0] === configPestana);
      const d = (e.key === 'q' || e.key === 'Q') ? -1 : 1;
      const ps = pestanasConfig();
      configPestana = ps[(i + d + ps.length) % ps.length][0];
      sonido('pop');
      pintarConfig();
    }
  });
  document.addEventListener('fullscreenchange', () =>
  {
    if (configAbierta()) pintarConfig();
  });
}

function infoConfig(titulo, texto)
{
  configEl.querySelector('.cfg-info h3').textContent = titulo;
  configEl.querySelector('.cfg-info p').textContent = texto;
}

function cambioConfig(op)
{
  if (op && op.cambio) op.cambio();
  guardarConfig();
  if (pantalla !== 'juego') aplicarReglasConfig();
  aplicarAudioConfig();
  aplicarAspectoConfig();
}

function pintarConfig(enfocar)
{
  const tabs = configEl.querySelector('.cfg-tabs');
  tabs.innerHTML = '<kbd class="cfg-tecla">Q</kbd>';
  pestanasConfig().forEach(([id, nombre]) =>
  {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', id === configPestana);
    b.textContent = nombre;
    b.addEventListener('click', () =>
    {
      if (configPestana !== id)
      {
        configPestana = id;
        sonido('pop');
        pintarConfig();
      }
    });
    tabs.appendChild(b);
  });
  tabs.insertAdjacentHTML('beforeend', '<kbd class="cfg-tecla">E</kbd>');

  const lista = configEl.querySelector('.cfg-lista');
  lista.innerHTML = '';
  if (configPestana === 'controles')
  {
    infoConfig('Controles', 'Atajos de teclado del juego. También todo se puede hacer con el ratón o tocando la pantalla.');
    ATAJOS.forEach(([grupo, filas]) =>
    {
      lista.insertAdjacentHTML('beforeend', `<h4 class="cfg-grupo">${grupo}</h4>`);
      filas.forEach(([teclas, accion]) =>
      {
        lista.insertAdjacentHTML('beforeend', `<div class="cfg-fila solo-lectura">
          <span class="cfg-nombre">${accion}</span>
          <span class="cfg-teclas">${teclas.map(t => t === '…' ? '<i>…</i>' : `<kbd>${t}</kbd>`).join('')}</span></div>`);
      });
    });
    return;
  }

  const ops = opcionesConfig()[configPestana];
  infoConfig(ops[0].nombre, ops[0].info);
  ops.forEach(op => lista.appendChild(filaConfig(op)));
  if (enfocar)
  {
    const f = lista.querySelector(`[data-id="${enfocar}"]`);
    if (f)
    {
      f.focus();
      infoConfig(f.dataset.nombre, f.dataset.info);
    }
  }
}

function filaConfig(op)
{
  const fila = document.createElement('div');
  fila.className = 'cfg-fila';
  fila.tabIndex = 0;
  fila.dataset.id = op.id;
  fila.dataset.nombre = op.nombre;
  fila.dataset.info = op.info;
  const mostrar = () => infoConfig(op.nombre, op.info);
  fila.addEventListener('mouseenter', mostrar);
  fila.addEventListener('focusin', mostrar);
  fila.innerHTML = `<span class="cfg-nombre">${op.nombre}</span><span class="cfg-control"></span>`;
  const ctrl = fila.querySelector('.cfg-control');
  const leer = op.leer || (() => CONFIG[op.id]);

  if (op.tipo === 'selector')
  {
    const vals = op.valores;
    const pintar = () =>
    {
      const i = Math.max(0, vals.indexOf(leer()));
      ctrl.innerHTML = `
        <button type="button" class="cfg-flecha" aria-label="Anterior" ${i === 0 ? 'disabled' : ''}>◀</button>
        <span class="cfg-valor">${op.texto(vals[i])}</span>
        <button type="button" class="cfg-flecha" aria-label="Siguiente" ${i === vals.length - 1 ? 'disabled' : ''}>▶</button>
        <span class="cfg-puntos">${vals.map((v, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span>`;
      const [ant, sig] = ctrl.querySelectorAll('.cfg-flecha');
      ant.addEventListener('click', () => mover(-1));
      sig.addEventListener('click', () => mover(1));
    };
    const mover = d =>
    {
      const i = Math.max(0, vals.indexOf(leer()));
      const j = Math.max(0, Math.min(vals.length - 1, i + d));
      if (i === j)
      {
        sonido('error');
        return;
      }
      CONFIG[op.id] = vals[j];
      sonido('pop');
      cambioConfig(op);
      // Otras opciones pueden depender de esta (p. ej. rondas -> rondas que puedes perder)
      if (op.cambio) pintarConfig(op.id);
      else pintar();
    };
    fila.addEventListener('keydown', e =>
    {
      if (e.key === 'ArrowLeft')
      {
        e.preventDefault();
        mover(-1);
      }
      if (e.key === 'ArrowRight')
      {
        e.preventDefault();
        mover(1);
      }
    });
    pintar();
  }
  else if (op.tipo === 'deslizador')
  {
    ctrl.innerHTML = `<input type="range" min="0" max="100" step="5" aria-label="${op.nombre}">
      <span class="cfg-numero"></span>`;
    const r = ctrl.querySelector('input');
    const num = ctrl.querySelector('.cfg-numero');
    const pintar = () =>
    {
      r.value = CONFIG[op.id];
      r.style.setProperty('--lleno', CONFIG[op.id] + '%');
      num.textContent = CONFIG[op.id];
    };
    r.addEventListener('input', () =>
    {
      CONFIG[op.id] = +r.value;
      pintar();
      cambioConfig(op);
    });
    // Sonido de prueba al soltar, para oír el nuevo volumen
    r.addEventListener('change', () => sonido(op.prueba || 'pop'));
    pintar();
  }
  else if (op.tipo === 'interruptor')
  {
    const pintar = () =>
    {
      const v = !!leer();
      ctrl.innerHTML = `<button type="button" class="cfg-interruptor${v ? ' on' : ''}" role="switch" aria-checked="${v}" aria-label="${op.nombre}">
        <span class="cfg-pista"><i></i></span><b>${v ? 'Activado' : 'Desactivado'}</b></button>`;
      ctrl.querySelector('button').addEventListener('click', alternar);
    };
    const alternar = () =>
    {
      const v = !leer();
      if (op.escribir) op.escribir(v);
      else CONFIG[op.id] = v;
      cambioConfig(op);
      sonido('click');
      // La pantalla completa cambia después de pedirla: se repinta con el evento
      if (op.id !== 'completa') pintar();
    };
    fila.addEventListener('keydown', e =>
    {
      if ((e.key === 'Enter' || e.key === ' ') && e.target === fila)
      {
        e.preventDefault();
        alternar();
      }
      if ((e.key === 'ArrowLeft' && leer()) || (e.key === 'ArrowRight' && !leer()))
      {
        e.preventDefault();
        alternar();
      }
    });
    pintar();
  }
  else if (op.tipo === 'accion')
  {
    ctrl.classList.add('cfg-botones');
    const actual = op.botones.find(([, v]) => Object.keys(v).every(k => CONFIG[k] === v[k]));
    op.botones.forEach(([nombre, valores]) =>
    {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cfg-chip' + (actual && actual[0] === nombre ? ' on' : '');
      b.textContent = nombre;
      b.addEventListener('click', () =>
      {
        Object.assign(CONFIG, valores);
        sonido('acierto');
        cambioConfig(op);
        pintarConfig(op.id);
      });
      ctrl.appendChild(b);
    });
  }
  return fila;
}

function restablecerConfig()
{
  if (!confirm('¿Volver a la configuración original?')) return;
  const completa = enPantallaCompleta();
  const reglas = {
    rondas: CONFIG.rondas,
    maxPerdidas: CONFIG.maxPerdidas,
    comodines: CONFIG.comodines
  };
  CONFIG = {
    ...CONFIG_INICIAL
  };
  if (!configAdmin) Object.assign(CONFIG, reglas);
  cambioConfig();
  if (completa) alternarPantallaCompleta();
  sonido('click');
  pintarConfig();
}

function abrirConfig(desdeAdmin = false)
{
  if (!configEl) crearConfig();
  configAdmin = desdeAdmin === true;
  configPestana = configAdmin ? 'juego' : 'audio';
  const modo = configEl.querySelector('.cfg-modo');
  modo.textContent = configAdmin ? 'Modo administrador' : 'Modo jugador';
  modo.classList.toggle('admin', configAdmin);
  pintarConfig();
  configEl.hidden = false;
  const primera = configEl.querySelector('.cfg-fila');
  (primera || configEl.querySelector('[data-a="volver"]')).focus();
}

function cerrarConfig()
{
  if (!configEl || configEl.hidden) return;
  configEl.hidden = true;
  sonido('click');
  if (adminAbierto && adminAbierto())
  {
    const b = adminEl.querySelector('.adm-nav-btn.activo');
    if (b) b.focus();
  }
}
