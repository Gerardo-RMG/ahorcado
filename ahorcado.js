// ================================
//   EL AHORCADO - hoja de cuaderno
//   Dibujado en canvas, trazo a mano
// ================================

// ---- Configuración del canvas ----
const canvas = document.getElementById('juego');
const ctx = canvas.getContext('2d');
const ANCHO = 900;
const ALTO = 600;

// El canvas ocupa casi toda la ventana (manteniendo la proporción 3:2).
// Las coordenadas internas siguen siendo ANCHO x ALTO; solo cambia la escala.
canvas.style.aspectRatio = `${ANCHO} / ${ALTO}`;

// Tamaño visible real de la pantalla. En celulares, visualViewport descuenta la
// barra del navegador y el teclado, que innerWidth/innerHeight no siempre restan.
function tamanoPantalla()
{
  const v = window.visualViewport;
  return {
    w: v ? v.width : window.innerWidth,
    h: v ? v.height : window.innerHeight
  };
}

// Aviso para girar el celular: en vertical el juego (3:2) queda muy pequeño
const avisoGirar = document.createElement('div');
avisoGirar.className = 'aviso-girar';
avisoGirar.innerHTML = '<div class="aviso-girar-icono">📱</div>' +
  '<p>Gira tu celular para jugar mejor</p>' +
  '<button type="button">Jugar así</button>';
document.body.appendChild(avisoGirar);
let avisoGirarCerrado = false;
avisoGirar.querySelector('button').addEventListener('click', () =>
{
  avisoGirarCerrado = true;
  ajustarTamano();
});

let ultimoTamano = '';

// Celulares y tabletas (pantalla táctil como puntero principal)
function esPantallaTactil()
{
  return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
}

function ajustarTamano()
{
  const
  {
    w,
    h
  } = tamanoPantalla();
  const dpr = window.devicePixelRatio || 1;
  // Pantallas chicas: el juego ocupa todo el espacio; grandes: deja un pequeño marco
  const pantallaChica = Math.min(w, h) < 700;
  const margen = pantallaChica ? 1 : 0.98;
  const anchoPantalla = Math.floor(Math.min(w * margen, h * margen * (ANCHO / ALTO)));
  const escala = anchoPantalla / ANCHO;

  // Celular en vertical: se sugiere girarlo (se puede descartar)
  const vertical = h > w && pantallaChica;
  avisoGirar.classList.toggle('visible', vertical && !avisoGirarCerrado);
  if (!vertical) avisoGirarCerrado = false;

  // En celular con pantalla completa el juego se estira para llenar toda la pantalla
  // (las coordenadas internas siguen siendo ANCHO x ALTO; solo cambia la escala de cada eje)
  const estirar = enPantallaCompleta() && esPantallaTactil();

  // Solo se recalcula si algo cambió (evita borrar el canvas sin necesidad)
  const clave = estirar ? `estirado ${Math.floor(w)}x${Math.floor(h)}x${dpr}` : `${anchoPantalla}x${dpr}`;
  if (clave === ultimoTamano) return;
  ultimoTamano = clave;
  canvas.classList.toggle('estirado', estirar);

  if (estirar)
  {
    const cw = Math.floor(w);
    const ch = Math.floor(h);
    canvas.style.aspectRatio = 'auto';
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(cw / ANCHO * dpr, 0, 0, ch / ALTO * dpr, 0, 0);
    return;
  }

  canvas.style.aspectRatio = `${ANCHO} / ${ALTO}`;
  canvas.style.width = anchoPantalla + 'px';
  canvas.style.height = Math.floor(ALTO * escala) + 'px';
  // Resolución real acorde al tamaño mostrado y a la densidad de la pantalla (se ve nítido)
  canvas.width = Math.round(ANCHO * escala * dpr);
  canvas.height = Math.round(ALTO * escala * dpr);
  ctx.setTransform(escala * dpr, 0, 0, escala * dpr, 0, 0);
}
ajustarTamano();

// Se vuelve a ajustar cuando cambia la ventana, se gira el celular, aparece la
// barra del navegador o se cambia el zoom (cambia la densidad de píxeles)
window.addEventListener('resize', ajustarTamano);
window.addEventListener('orientationchange', () => setTimeout(ajustarTamano, 150));
if (window.visualViewport) window.visualViewport.addEventListener('resize', ajustarTamano);
(function vigilarZoom()
{
  if (!window.matchMedia) return;
  const mq = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
  if (!mq.addEventListener) return; // navegadores viejos: basta con 'resize'
  mq.addEventListener('change', () =>
  {
    ajustarTamano();
    vigilarZoom();
  },
  {
    once: true
  });
})();

const FUENTE_MANO = "'Caveat', 'Segoe Print', 'Comic Sans MS', cursive";
const FUENTE_TEXTO = "'Patrick Hand', 'Segoe Print', 'Comic Sans MS', cursive";
const FUENTE_MAQUINA = "'Special Elite', 'Courier New', monospace";
// Letra de cartel del Viejo Oeste para los títulos
const FUENTE_OESTE = "'Rye', 'Special Elite', Georgia, serif";

// ---- Colores (papel, tinta y lápiz) ----
const COLOR = {
  papel: '#e8d2a4',
  papelSombra: '#d5ba86',
  renglon: 'rgba(120, 80, 40, 0)', // sin renglones: pergamino del Oeste
  margen: 'rgba(150, 60, 40, 0)',
  hoja: '#f4e4c1', // cartel / hoja de pergamino claro
  tinta: '#26303f',
  lapiz: '#4a4a4f',
  suave: '#7a7466',
  azul: '#2c5d9e',
  rojo: '#b3372f',
  verde: '#3d7a4a',
  ocre: '#b9822c',
  cuerda: '#8c6a3c',
  madera: '#6b4a2b',
  maderaClara: '#8e6a42',
  ficha: '#f5e6c4',
  fichaBorde: '#b99566'
};

// ---- Temas: cambian el papel, la hoja y la madera del marco ----
// Se mantienen igual los colores de significado (verde, ocre, rojo, azul, tinta)
// para que niveles, aciertos y fallos se lean igual en todos los temas.
const TEMAS = {
  oeste:
  {
    nombre: 'Viejo Oeste',
    papel: '#e8d2a4',
    papelSombra: '#d5ba86',
    hoja: '#f4e4c1',
    madera: '#6b4a2b',
    maderaClara: '#8e6a42',
    cuerda: '#8c6a3c',
    ficha: '#f5e6c4',
    fichaBorde: '#b99566',
    mancha: '140, 90, 40',
    borde: '110, 60, 20',
    pagina: ['#5a4638', '#2b211a', '#3b2f26']
  },
  // Noche: todo oscuro (papel azul noche) y la tinta pasa a ser clara para que se lea
  noche:
  {
    nombre: 'Noche',
    papel: '#161d30',
    papelSombra: '#27314c',
    hoja: '#1f2840',
    madera: '#55668c',
    maderaClara: '#7f92bd',
    cuerda: '#a9b4d0',
    ficha: '#28334f',
    fichaBorde: '#56658e',
    mancha: '90, 110, 190',
    borde: '0, 0, 8',
    pagina: ['#141b2e', '#020308', '#070a14'],
    tintas:
    {
      tinta: '#e9eefa',
      lapiz: '#b9c3de',
      suave: '#8e9abb',
      azul: '#86b6ff',
      rojo: '#ff7a6b',
      verde: '#72d48e',
      ocre: '#f2c55a',
      claro: '#34416a',
      claroAzul: '#3a4f80',
      azulSuave: '#2b3b63',
      hojaMenu: '#1c2439',
      nota: '#4d4830',
      verdeTexto: '#8fe0a6',
      titulo: '#f1e3b0',
      contorno: '#10141f'
    }
  },
  bosque:
  {
    nombre: 'Bosque',
    papel: '#c9d8a8',
    papelSombra: '#b0c289',
    hoja: '#e6efcf',
    madera: '#4d3b24',
    maderaClara: '#6f5736',
    cuerda: '#7a6a3a',
    ficha: '#eef3d9',
    fichaBorde: '#9db070',
    mancha: '70, 110, 40',
    borde: '40, 70, 20',
    pagina: ['#3f5237', '#1a2616', '#2a3a24'],
    tintas:
    {
      hojaMenu: '#f3f7e6',
      nota: '#f4f0b8',
      titulo: '#3d5a2a'
    }
  },
  rosa:
  {
    nombre: 'Algodón',
    papel: '#f0cfd8',
    papelSombra: '#e0b4c0',
    hoja: '#fbe9ee',
    madera: '#8a4a64',
    maderaClara: '#b06f89',
    cuerda: '#a0607a',
    ficha: '#fdf0f3',
    fichaBorde: '#d49aae',
    mancha: '190, 90, 120',
    borde: '160, 70, 100',
    pagina: ['#6a4254', '#2e1a24', '#3e2631'],
    tintas:
    {
      hojaMenu: '#fff5f8',
      nota: '#ffe0ec'
    }
  }
};

// Tintas y superficies por defecto (las que usa el Viejo Oeste). Cada tema puede
// cambiar algunas en "tintas"; el de noche las cambia casi todas (modo oscuro).
const TINTAS_BASE = {
  tinta: COLOR.tinta,
  lapiz: COLOR.lapiz,
  suave: COLOR.suave,
  azul: COLOR.azul,
  rojo: COLOR.rojo,
  verde: COLOR.verde,
  ocre: COLOR.ocre,
  claro: '#fffdf2', // ficha/botón al pasar el mouse, globos de diálogo
  claroAzul: '#eaf1fb',
  azulSuave: '#dce8f8', // botón de comodín
  hojaMenu: '#faf6ea', // hoja central del menú
  nota: '#fbeeb0', // nota adhesiva de estadísticas
  verdeTexto: '#2b5a35', // texto de la categoría elegida
  titulo: null, // color del título (null = el de la madera)
  contorno: null // contorno del muñeco (null = la tinta)
};

// ---- Muñecos: paleta de ropa y sombrero del personaje ----
const MUNECOS = {
  vaquero:
  {
    nombre: 'Vaquero',
    forma: 'vaquero',
    piel: '#f6cfa6',
    camisa: '#2f8f8a',
    chaleco: '#7a4a26',
    flecos: '#5a3518',
    panuelo: '#e0a82e',
    cinturon: '#3e2614',
    hebilla: '#c9ced6',
    pantalon: '#66717f',
    bota: '#2b2321',
    espuela: '#b9bfc8',
    copa: '#b7814a',
    cinta: '#5b3a1e',
    ala: '#c99358',
    bigote: '#5a3518'
  },
  sheriff:
  {
    nombre: 'Sheriff',
    forma: 'sheriff',
    piel: '#efc29a',
    camisa: '#c7b78a',
    chaleco: '#2e3b55',
    flecos: '#1d2638',
    panuelo: '#b3372f',
    cinturon: '#1f1a17',
    hebilla: '#e3b94a',
    pantalon: '#3b4a66',
    bota: '#1f1a17',
    espuela: '#e3b94a',
    copa: '#3a2f27',
    cinta: '#1f1a17',
    ala: '#4a3d33',
    bigote: '#2b1c10'
  },
  bandido:
  {
    nombre: 'Bandido',
    forma: 'bandido',
    piel: '#e8b88a',
    camisa: '#8c2f2a',
    chaleco: '#26262b',
    flecos: '#121214',
    panuelo: '#26262b',
    cinturon: '#121214',
    hebilla: '#9aa0a8',
    pantalon: '#4a3b30',
    bota: '#1a1412',
    espuela: '#9aa0a8',
    copa: '#26262b',
    cinta: '#8c2f2a',
    ala: '#34343a',
    bigote: '#1a1412'
  },
  granjero:
  {
    nombre: 'Granjero',
    forma: 'granjero',
    piel: '#f6cfa6',
    camisa: '#c9573f',
    chaleco: '#3d6fa8',
    flecos: '#2c5278',
    panuelo: '#f3ecd9',
    cinturon: '#5a3a1e',
    hebilla: '#d8c27a',
    pantalon: '#3d6fa8',
    bota: '#5a3a1e',
    espuela: '#d8c27a',
    copa: '#e3c777',
    cinta: '#c9573f',
    ala: '#edd48e',
    bigote: '#8a5a2a'
  }
};

// ---- Palabras de cada categoría (editables desde el menú) ----
// Se parte de las listas de palabras.js; si el jugador las modificó,
// sus cambios se guardan en el navegador (localStorage) y se cargan aquí.
const CLAVE_PALABRAS = 'ahorcado_palabras_v1';
const ORIGINALES = {};
Object.keys(PALABRAS).forEach(c =>
{
  ORIGINALES[c] = Object.values(PALABRAS[c]).flat();
});

function cargarPalabras()
{
  const listas = {};
  Object.keys(ORIGINALES).forEach(c =>
  {
    listas[c] = [...ORIGINALES[c]];
  });
  try
  {
    const guardadas = JSON.parse(localStorage.getItem(CLAVE_PALABRAS) || 'null');
    if (guardadas)
    {
      Object.keys(listas).forEach(c =>
      {
        if (Array.isArray(guardadas[c])) listas[c] = guardadas[c].filter(p => typeof p === 'string' && p);
      });
    }
  }
  catch (e)
  {
    /* sin almacenamiento: se usan las originales */ }
  return listas;
}
let listasPalabras = cargarPalabras();

function guardarPalabras()
{
  try
  {
    localStorage.setItem(CLAVE_PALABRAS, JSON.stringify(listasPalabras));
  }
  catch (e)
  {
    /* sin almacenamiento */ }
}

// Lista plana que usa el juego: { palabra, categoria }
const BANCO = [];

function reconstruirBanco()
{
  BANCO.length = 0;
  Object.keys(listasPalabras).forEach(categoria =>
  {
    listasPalabras[categoria].forEach(palabra => BANCO.push(
    {
      palabra,
      categoria
    }));
  });
}
reconstruirBanco();

// Clasificación automática por tamaño de la palabra
function nivelDe(palabra)
{
  const largo = [...palabra].length;
  if (largo <= 5) return 'corta';
  if (largo <= 8) return 'mediana';
  return 'larga';
}

const NIVELES = ['corta', 'mediana', 'larga'];
const NOMBRE_NIVEL = {
  corta: 'Fácil',
  mediana: 'Normal',
  larga: 'Difícil'
};
const DETALLE_NIVEL = {
  corta: 'Cortas: 3 a 5 letras',
  mediana: 'Medianas: 6 a 8 letras',
  larga: 'Largas: 9 o más letras'
};
const COLOR_NIVEL = {
  corta: COLOR.verde,
  mediana: COLOR.ocre,
  larga: COLOR.rojo
};

const CATEGORIAS = Object.keys(PALABRAS);

// ---- Configuración elegida en el menú ----
let pantalla = 'menu'; // 'menu' | 'juego'
let nivelElegido = 'corta';
let categoriasActivas = new Set(CATEGORIAS);
let inicioMenu = 0;
let avisoMenu = {
  txt: '',
  t: -1e9
};

// ---- Configuración (pantalla "Configuración", ver config.js) ----
// Se guarda en el navegador. Las reglas (rondas, derrotas, comodines) se aplican al
// empezar una partida nueva; el sonido y los efectos, al momento.
const CLAVE_CONFIG = 'ahorcado.config';
const CONFIG_INICIAL = {
  rondas: 5, // palabras por partida
  maxPerdidas: 3, // si pierdes más rondas que esto, pierdes la partida
  comodines: 3, // comodines al empezar
  voz: true, // el muñeco habla en voz alta
  volGeneral: 100,
  volMusica: 100,
  volEfectos: 100,
  volVoz: 100,
  musica: true, // música de fondo
  confeti: true, // papelitos al ganar
  temblor: true, // la pantalla tiembla al fallar
  fondoAnimado: true, // garabatos y letras que se mueven en el menú
  tema: 'oeste', // aspecto del juego (ver TEMAS)
  muneco: 'vaquero' // personaje (ver MUNECOS)
};

function cargarConfig()
{
  const c = {
    ...CONFIG_INICIAL
  };
  try
  {
    const g = JSON.parse(localStorage.getItem(CLAVE_CONFIG) || 'null');
    if (g && typeof g === 'object')
    {
      Object.keys(c).forEach(k =>
      {
        if (typeof g[k] === typeof c[k]) c[k] = g[k];
      });
    }
  }
  catch (e)
  {
    /* sin almacenamiento: valores por defecto */ }
  c.rondas = Math.max(3, Math.min(10, c.rondas | 0));
  c.maxPerdidas = Math.max(0, Math.min(c.rondas - 1, c.maxPerdidas | 0));
  c.comodines = Math.max(0, Math.min(5, c.comodines | 0));
  // Valores guardados que ya no existen vuelven al original
  if (!TEMAS[c.tema]) c.tema = CONFIG_INICIAL.tema;
  if (!MUNECOS[c.muneco]) c.muneco = CONFIG_INICIAL.muneco;
  return c;
}
let CONFIG = cargarConfig();

function guardarConfig()
{
  try
  {
    localStorage.setItem(CLAVE_CONFIG, JSON.stringify(CONFIG));
  }
  catch (e)
  {
    /* sin almacenamiento */ }
}
// Volumen de 0 a 1 combinando el general con el de cada canal
function volumenDe(canal)
{
  return (CONFIG.volGeneral / 100) * (CONFIG[canal] / 100);
}

let RONDAS = CONFIG.rondas; // cuántas palabras se juegan por partida (etapa)
let MAX_PERDIDAS = CONFIG.maxPerdidas; // si pierdes más rondas que esto, pierdes la partida

// Pasa las reglas de la configuración al juego (no a mitad de una partida)
function aplicarReglasConfig()
{
  RONDAS = CONFIG.rondas;
  MAX_PERDIDAS = Math.min(CONFIG.maxPerdidas, RONDAS - 1);
  COMODINES_INICIALES = CONFIG.comodines;
}

// ---- Etapas: cada partida superada lleva a la siguiente ----
// 1) Clásico: adivinar la palabra letra por letra
// 2) Revueltas: se adivinan las letras en cualquier orden
// Al superar las revueltas se sube de nivel (Fácil -> Normal -> Difícil) y se repite.
const MODOS = ['clasico', 'revueltas'];
const NOMBRE_MODO = {
  clasico: 'Clásico',
  revueltas: 'Palabras revueltas'
};
let modo = 'clasico';
let revuelta = []; // letras desordenadas de la palabra (modo revueltas)
let resultadoPartida = null; // al terminar: 'perfecto' | 'paso' | 'perdio'
const LETRAS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

// ================================
//   EL MUÑECO = CONTROL DE VIDAS
//   Cada vida perdida dibuja una etapa
// ================================
const ETAPAS = [
  ['cabeza'],
  ['cuerpo'],
  ['brazoIzq', 'brazoDer'],
  ['piernaIzq', 'piernaDer']
];
// Los 4 primeros fallos dibujan el muñeco completo; el 5º es el intento
// extra: si se falla, el muñeco queda ahorcado.
const FALLOS_DIBUJO = ETAPAS.length; // 4
const VIDAS = FALLOS_DIBUJO + 1; // 5 intentos en total

// Duración con la que la mano dibuja cada etapa (ms)
const DURACION_DIBUJO = 1100;
// Tiempo que tarda la silla en caer antes de que el muñeco quede ahorcado (ms)
const DURACION_AHORQUE_INICIO = 900;

// ---- Estado del juego ----
let mazo = []; // palabras de la partida (barajadas)
let ronda, nivel, palabra, categoria, usadas, errores;
let resultado; // null = jugando, 'gano' o 'perdio' (de la ronda)
let partidaTerminada;
let puntos, racha;
let comodines = 3; // comodines disponibles en la partida (cada uno revela una letra)
let COMODINES_INICIALES = CONFIG.comodines;
const COMODINES_MAX = 5; // tope de comodines acumulados con los premios
let mouse = {
  x: -1,
  y: -1
};
// ---- Estado de las animaciones ----
let ahora = performance.now();
let inicioPartida = 0,
  inicioRonda = 0,
  modalInicio = 0,
  tFin = 0;
let revelado = []; // por casilla: { t, color, listo } cuando se descubre
let tiempoEtapa = []; // momento en que empezó a dibujarse cada parte del muñeco
let tiempoAhorque = -1e9; // momento del último fallo (cuando el muñeco se ahorca)
let puntaLapiz = []; // por etapa: dónde está la punta del lápiz mientras se dibuja
let tacheTiempo = []; // momento en que se tachó cada vida
let tiempoComodin = -1e9; // momento del último comodín usado
let sacudidaPalabra = -1e9;
let ultimoAcierto = -1e9; // momento de la última letra acertada (el muñeco salta aliviado)
let temblor = 0;
let particulas = [];
let flotantes = [];
let sonidoActivo = true;

// ---- Teclado dibujado en el canvas (9 columnas x 3 filas) ----
const TECLA = 42,
  ESPACIO = 6,
  COLUMNAS = 9;
// Centrado un poco a la derecha para dejar aire entre la libreta y las letras
const tecladoX = 654 - (COLUMNAS * (TECLA + ESPACIO) - ESPACIO) / 2;
const tecladoY = 300;
const teclas = LETRAS.map((letra, i) => (
{
  letra,
  x: tecladoX + (i % COLUMNAS) * (TECLA + ESPACIO),
  y: tecladoY + Math.floor(i / COLUMNAS) * (TECLA + ESPACIO),
  w: TECLA,
  h: TECLA,
  hover: 0,
  pulso: -1e9,
  // inclinación fija para que cada ficha se vea puesta a mano
  giro: ((i * 7919) % 11 - 5) * 0.006
}));

// Botones
// Pensados para niños pequeños: cada botón tiene un dibujo y un color propio, y
// la misma acción se ve igual en el juego y en la ventana de fin
// (casita = Inicio, flecha que gira = Repetir, cuadritos = Categorías).
const COLOR_BOTON = {
  repetir: '#c27a1e', // naranja
  categorias: '#7a4c9e', // morado
  inicio: '#6b4a2b' // café
};
// Fila de abajo del juego: Comodín · Repetir · Categorías · Inicio
const botonComodin = {
  x: 441,
  y: 518,
  w: 150,
  h: 48,
  texto: 'Comodín',
  hover: 0
};
const botonReiniciar = {
  x: 599,
  y: 518,
  w: 84,
  h: 48,
  texto: 'Repetir',
  icono: 'repetir',
  color: COLOR_BOTON.repetir,
  hover: 0
};
const botonCategorias = {
  x: 691,
  y: 518,
  w: 84,
  h: 48,
  texto: 'Categorías',
  icono: 'categorias',
  color: COLOR_BOTON.categorias,
  hover: 0
};
const botonMenu = {
  x: 783,
  y: 518,
  w: 84,
  h: 48,
  texto: 'Inicio',
  icono: 'casa',
  color: COLOR_BOTON.inicio,
  hover: 0
};
// Ventana de fin: Inicio · Repetir · [ Continuar ▶ ] (el grande es el de seguir)
const botonModalSalir = {
  x: ANCHO / 2 - 232,
  y: 372,
  w: 90,
  h: 56,
  texto: 'Inicio',
  icono: 'casa',
  color: COLOR_BOTON.inicio,
  hover: 0
};
const botonModalRepetir = {
  x: ANCHO / 2 - 130,
  y: 372,
  w: 90,
  h: 56,
  texto: 'Repetir',
  icono: 'repetir',
  color: COLOR_BOTON.repetir,
  hover: 0
};
const botonModal = {
  x: ANCHO / 2 - 28,
  y: 372,
  w: 260,
  h: 56,
  texto: '',
  flecha: true,
  hover: 0
};
// Al perder una ronda la palabra queda oculta hasta pulsar este botón
const botonMostrar = {
  x: ANCHO / 2 - 105,
  y: 266,
  w: 210,
  h: 38,
  texto: 'Mostrar palabra',
  hover: 0
};
let palabraMostrada = false;
const botonSonido = {
  x: 826,
  y: 40,
  w: 34,
  h: 34,
  hover: 0
};
const botonPantalla = {
  x: 784,
  y: 40,
  w: 34,
  h: 34,
  hover: 0
}; // pantalla completa
const botonConfig = {
  x: 742,
  y: 40,
  w: 34,
  h: 34,
  hover: 0
}; // configuración

// ---- Elementos del menú de inicio ----
// Zona útil de la hoja (con margen a los lados)
const MENU_X = 132,
  MENU_W = 636;
const NIVEL_GAP = 24,
  NIVEL_W = (MENU_W - NIVEL_GAP * 2) / 3;
const botonesNivel = NIVELES.map((n, i) => (
{
  nivel: n,
  x: MENU_X + i * (NIVEL_W + NIVEL_GAP),
  y: 222,
  w: NIVEL_W,
  h: 74,
  hover: 0
}));
// "Todas" + categorías en una cuadrícula de 4 columnas; la última fila queda centrada
const CAT_COLS = 4,
  CAT_GAP_X = 12,
  CAT_GAP_Y = 10,
  CAT_H = 34,
  CAT_Y = 342;
const CAT_W = (MENU_W - CAT_GAP_X * (CAT_COLS - 1)) / CAT_COLS;
const CAT_TOTAL = CATEGORIAS.length + 1;

function posCategoria(i)
{
  const fila = Math.floor(i / CAT_COLS);
  const enFila = Math.min(CAT_COLS, CAT_TOTAL - fila * CAT_COLS);
  const anchoFila = enFila * CAT_W + (enFila - 1) * CAT_GAP_X;
  const x0 = MENU_X + (MENU_W - anchoFila) / 2;
  return {
    x: x0 + (i % CAT_COLS) * (CAT_W + CAT_GAP_X),
    y: CAT_Y + fila * (CAT_H + CAT_GAP_Y),
    w: CAT_W,
    h: CAT_H
  };
}
const botonTodas = {
  ...posCategoria(0),
  hover: 0
};
const botonesCategoria = CATEGORIAS.map((c, i) => (
{
  categoria: c,
  ...posCategoria(i + 1),
  hover: 0
}));
const CAT_FIN = CAT_Y + Math.ceil(CAT_TOTAL / CAT_COLS) * (CAT_H + CAT_GAP_Y) - CAT_GAP_Y;
// Botón para abrir las reglas (bajo la frase de introducción) y su ventana
const botonReglas = {
  x: ANCHO / 2 - 62,
  y: 154,
  w: 124,
  h: 30,
  hover: 0
};
const botonCerrarReglas = {
  x: ANCHO / 2 - 80,
  y: 500,
  w: 160,
  h: 42,
  texto: 'Entendido',
  hover: 0
};
let reglasAbiertas = false;
let inicioReglas = -1e9;
const botonJugar = {
  x: ANCHO / 2 - 110,
  y: CAT_FIN + 46,
  w: 220,
  h: 48,
  texto: 'Jugar',
  hover: 0
};

// ================================
//      UTILIDADES DE ANIMACIÓN
// ================================
const clamp01 = v => Math.max(0, Math.min(1, v));
const azar = (a, b) => a + Math.random() * (b - a);
const ease = {
  outCubic: t => 1 - Math.pow(1 - t, 3),
  inCubic: t => t * t * t,
  outBack: t =>
  {
    const c1 = 1.70158,
      c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  outBounce: t =>
  {
    const n = 7.5625,
      d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  },
  outElastic: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1
};

function progreso(inicio, duracion)
{
  return clamp01((ahora - inicio) / duracion);
}

function tramo(p, a, b)
{
  return clamp01((p - a) / (b - a));
}

function hexA(hex, a)
{
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

// Ruido determinista: da la irregularidad del trazo a mano sin que "tiemble"
function ruido(n)
{
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// ================================
//            SONIDOS
//   (generados con Web Audio, sin archivos)
// ================================
let audio = null;

function tono(freq, dur, tipo = 'sine', vol = 0.12, retraso = 0, freqFin = null)
{
  if (!sonidoActivo) return;
  vol *= volumenDe('volEfectos');
  if (vol < 0.0005) return;
  try
  {
    audio = audio || new(window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  }
  catch (e)
  {
    return;
  }
  const t0 = audio.currentTime + retraso;
  const o = audio.createOscillator();
  const g = audio.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(freq, t0);
  if (freqFin) o.frequency.exponentialRampToValueAtTime(freqFin, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(audio.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}
const SONIDOS = {
  click: () => tono(300, 0.05, 'square', 0.04, 0, 160),
  acierto: () =>
  {
    tono(520, 0.1, 'triangle', 0.12);
    tono(780, 0.16, 'triangle', 0.12, 0.07);
  },
  pop: () => tono(260, 0.07, 'triangle', 0.06, 0, 420),
  error: () =>
  {
    tono(190, 0.3, 'triangle', 0.1, 0, 90);
    tono(95, 0.25, 'sine', 0.08, 0.02, 60);
  },
  gano: () => [392, 494, 587, 784].forEach((f, i) => tono(f, 0.28, 'triangle', 0.1, i * 0.1)),
  perdio: () => [330, 294, 247, 196].forEach((f, i) => tono(f, 0.4, 'sine', 0.12, i * 0.18)),
  fin: () => [392, 494, 587, 494, 587, 784].forEach((f, i) => tono(f, 0.3, 'triangle', 0.1, i * 0.13))
};

function sonido(nombre)
{
  if (SONIDOS[nombre]) SONIDOS[nombre]();
}

// ================================
//     MÚSICA DE FONDO
//   (melodía western propia, generada con Web Audio)
// ================================
// Canción vaquera original: trote de caballo en Sol mayor. Bajo "boom-chick"
// (tónica y quinta alternadas), rasgueo de guitarra, banjo, melodía silbada
// con vibrato y el clip-clop de los cascos del caballo.
const BPM_MUSICA = 118;
const PASO = 60 / BPM_MUSICA / 2; // una corchea
const FREC = n => 440 * Math.pow(2, (n - 69) / 12); // nota MIDI -> Hz
// 16 compases (dos frases de 8): raíz del bajo, acorde y melodía (0 = silencio)
const COMPASES = [
  // Frase A: el vaquero sale a cabalgar
  {
    bajo: 43,
    acorde: [55, 59, 62],
    mel: [71, 0, 74, 0, 79, 0, 74, 71]
  }, // G
  {
    bajo: 43,
    acorde: [55, 59, 62],
    mel: [72, 0, 71, 69, 67, 0, 0, 0]
  }, // G
  {
    bajo: 48,
    acorde: [55, 60, 64],
    mel: [72, 0, 76, 0, 79, 0, 76, 72]
  }, // C
  {
    bajo: 43,
    acorde: [55, 59, 62],
    mel: [74, 0, 71, 0, 67, 0, 71, 0]
  }, // G
  {
    bajo: 50,
    acorde: [54, 57, 62],
    mel: [69, 0, 72, 0, 78, 0, 76, 74]
  }, // D
  {
    bajo: 50,
    acorde: [54, 57, 60],
    mel: [72, 0, 69, 0, 66, 0, 69, 72]
  }, // D7
  {
    bajo: 43,
    acorde: [55, 59, 62],
    mel: [71, 74, 79, 0, 78, 76, 74, 0]
  }, // G
  {
    bajo: 43,
    acorde: [55, 59, 62],
    mel: [79, 0, 74, 0, 67, 0, 0, 0]
  }, // G
  // Frase B: por el desierto, al atardecer
  {
    bajo: 48,
    acorde: [55, 60, 64],
    mel: [76, 0, 0, 76, 79, 0, 76, 0]
  }, // C
  {
    bajo: 43,
    acorde: [55, 59, 62],
    mel: [74, 0, 0, 71, 74, 0, 79, 0]
  }, // G
  {
    bajo: 45,
    acorde: [57, 60, 64],
    mel: [72, 0, 76, 0, 72, 0, 69, 0]
  }, // Am
  {
    bajo: 50,
    acorde: [54, 57, 62],
    mel: [74, 0, 0, 0, 78, 0, 81, 0]
  }, // D
  {
    bajo: 48,
    acorde: [55, 60, 64],
    mel: [79, 0, 76, 0, 72, 0, 76, 79]
  }, // C
  {
    bajo: 43,
    acorde: [55, 59, 62],
    mel: [74, 0, 71, 0, 67, 0, 71, 74]
  }, // G
  {
    bajo: 50,
    acorde: [54, 57, 60],
    mel: [72, 0, 69, 0, 66, 69, 72, 78]
  }, // D7
  {
    bajo: 43,
    acorde: [55, 59, 62],
    mel: [79, 0, 0, 0, 67, 0, 0, 0]
  } // G (cierra)
];

let musica = {
  activa: false,
  gain: null,
  filtro: null,
  siguiente: 0,
  paso: 0,
  timer: null,
  volumen: 0.32
};
const VOLUMEN_MUSICA = 0.32;

function volumenMusica()
{
  return Math.max(0.0001, VOLUMEN_MUSICA * volumenDe('volMusica'));
}

// Se llama al mover los controles de audio: aplica el volumen y enciende o apaga la música
function aplicarAudioConfig()
{
  musica.volumen = volumenMusica();
  if (!CONFIG.musica) detenerMusica();
  else if (sonidoActivo && musicaIniciadaPorUsuario && !document.hidden) iniciarMusica();
  if (musica.activa && musica.gain && audio) musica.gain.gain.setTargetAtTime(musica.volumen, audio.currentTime, 0.1);
  if (!CONFIG.voz) pararVoz();
}

// Una nota de la música: oscilador con filtro suave y envolvente corta
function notaMusica(midi, t0, dur, tipo, vol)
{
  const o = audio.createOscillator();
  const g = audio.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(FREC(midi), t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(musica.filtro);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

// Melodía silbada: onda suave con vibrato (como un silbido de vaquero)
function notaSilbido(midi, t0, dur, vol)
{
  const o = audio.createOscillator();
  const g = audio.createGain();
  const lfo = audio.createOscillator();
  const prof = audio.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(FREC(midi) * 0.985, t0);
  o.frequency.exponentialRampToValueAtTime(FREC(midi), t0 + 0.05); // entra deslizando, como al silbar
  lfo.frequency.value = 5.6;
  prof.gain.setValueAtTime(0, t0);
  prof.gain.linearRampToValueAtTime(FREC(midi) * 0.012, t0 + dur * 0.5);
  lfo.connect(prof).connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.04);
  g.gain.setValueAtTime(vol, t0 + dur * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(musica.filtro);
  o.start(t0);
  lfo.start(t0);
  o.stop(t0 + dur + 0.05);
  lfo.stop(t0 + dur + 0.05);
}

// Cascos del caballo: golpe corto de madera (clip-clop)
function casco(t0, agudo, vol)
{
  const o = audio.createOscillator();
  const g = audio.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(agudo ? 1150 : 820, t0);
  o.frequency.exponentialRampToValueAtTime(agudo ? 600 : 420, t0 + 0.04);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);
  o.connect(g).connect(musica.filtro);
  o.start(t0);
  o.stop(t0 + 0.08);
}

// Agenda las notas de un paso (corchea)
function agendarPasoMusica(n, t0)
{
  const compas = COMPASES[Math.floor(n / 8) % COMPASES.length];
  const k = n % 8;
  // Bajo "boom-chick": tónica en 1 y 3, quinta grave alternando
  if (k === 0) notaMusica(compas.bajo, t0, PASO * 1.6, 'triangle', 0.5);
  if (k === 4) notaMusica(compas.bajo - 5, t0, PASO * 1.6, 'triangle', 0.45);
  // Rasgueo de guitarra a contratiempo (el "chick")
  if (k === 2 || k === 6)
  {
    compas.acorde.forEach((m, i) => notaMusica(m, t0 + i * 0.014, PASO * 0.7, 'sawtooth', 0.06));
  }
  // Banjo: arpegio rápido y punteado, una octava arriba
  const banjo = compas.acorde[[0, 1, 2, 1][k % 4]] + 12;
  notaMusica(banjo, t0, PASO * 0.5, 'square', 0.018);
  // Clip-clop de los cascos: golpe agudo y grave alternados
  if (k % 2 === 0) casco(t0, true, 0.09);
  if (k % 2 === 1) casco(t0, false, 0.07);
  // Melodía silbada
  const m = compas.mel[k];
  if (m) notaSilbido(m, t0, PASO * 1.8, 0.075);
}

function planificarMusica()
{
  if (!musica.activa || !audio) return;
  // Si el navegador se quedó atrás (pestaña dormida), se reajusta sin ráfaga de notas
  if (musica.siguiente < audio.currentTime) musica.siguiente = audio.currentTime + 0.05;
  while (musica.siguiente < audio.currentTime + 0.9)
  {
    agendarPasoMusica(musica.paso, musica.siguiente);
    musica.siguiente += PASO;
    musica.paso++;
  }
}

function iniciarMusica()
{
  if (musica.activa || !sonidoActivo || !CONFIG.musica) return;
  musica.volumen = volumenMusica();
  try
  {
    audio = audio || new(window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  }
  catch (e)
  {
    return;
  }
  if (!musica.gain)
  {
    musica.gain = audio.createGain();
    musica.filtro = audio.createBiquadFilter();
    musica.filtro.type = 'lowpass';
    musica.filtro.frequency.value = 2600;
    musica.filtro.connect(musica.gain).connect(audio.destination);
  }
  musica.gain.gain.cancelScheduledValues(audio.currentTime);
  musica.gain.gain.setValueAtTime(0.0001, audio.currentTime);
  musica.gain.gain.exponentialRampToValueAtTime(musica.volumen, audio.currentTime + 1.2);
  musica.activa = true;
  musica.siguiente = audio.currentTime + 0.1;
  planificarMusica();
  musica.timer = setInterval(planificarMusica, 200);
}

function detenerMusica()
{
  if (!musica.activa) return;
  musica.activa = false;
  clearInterval(musica.timer);
  if (musica.gain && audio)
  {
    musica.gain.gain.cancelScheduledValues(audio.currentTime);
    musica.gain.gain.setValueAtTime(Math.max(musica.gain.gain.value, 0.0001), audio.currentTime);
    musica.gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.25);
  }
}

// La música baja un poco mientras el muñeco habla, para que se entienda la voz
function ajustarMusicaPorVoz(habla)
{
  if (!musica.activa || !musica.gain || !audio) return;
  const v = habla ? musica.volumen * 0.4 : musica.volumen;
  musica.gain.gain.cancelScheduledValues(audio.currentTime);
  musica.gain.gain.setTargetAtTime(v, audio.currentTime, 0.15);
}

// Pausa cuando la pestaña no se ve (no suena de fondo sin que se pueda controlar)
document.addEventListener('visibilitychange', () =>
{
  if (document.hidden) detenerMusica();
  else if (sonidoActivo && musicaIniciadaPorUsuario) iniciarMusica();
});
let musicaIniciadaPorUsuario = false;
// iPhone: sin esto el audio web se silencia con el interruptor de silencio (iOS 17+)
try
{
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
}
catch (e) {}
// Los navegadores exigen un gesto del usuario para reproducir audio. En celulares el
// 'pointerdown' de un toque NO cuenta como gesto válido (sí 'touchend', 'pointerup' y
// 'click'), así que se escuchan todos y se reintenta hasta que el audio quede activo.
// También reactiva el audio si el sistema lo suspendió (llamada, app en segundo plano).
function primerGestoMusica()
{
  if (!sonidoActivo) return;
  try
  {
    audio = audio || new(window.AudioContext || window.webkitAudioContext)();
  }
  catch (e)
  {
    return;
  }
  if (audio.state !== 'running')
  {
    // Sonido mudo de una muestra: desbloquea el audio en Safari de iPhone
    try
    {
      const b = audio.createBuffer(1, 1, 22050);
      const s = audio.createBufferSource();
      s.buffer = b;
      s.connect(audio.destination);
      s.start(0);
    }
    catch (e) {}
    const p = audio.resume();
    if (p && p.then) p.then(() =>
    {
      if (musicaIniciadaPorUsuario && !document.hidden) iniciarMusica();
    }).catch(() => {});
  }
  musicaIniciadaPorUsuario = true;
  if (!document.hidden) iniciarMusica();
}
['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(ev =>
  document.addEventListener(ev, primerGestoMusica, true));

// ================================
//     VOZ DEL MUÑECO
//   (síntesis de voz del navegador + globo de texto)
// ================================
// Frases al fallar: cada vez más suplicantes según los fallos acumulados
const FRASES_ERROR = [
  ['¡Cuidado, compadre!', '¡Ay, caramba!', 'Uy, esa no era'],
  ['¡Por favor, sé más cuidadoso!', 'Piénsalo mejor, por favor', '¡No te equivoques otra vez!'],
  ['¡Me estás dibujando entero! Cuidado', '¡Ten más cuidado, por favor!', 'Me da miedo, ¡concéntrate!'],
  ['¡Por favor, no te equivoques más!', '¡Última oportunidad, te lo ruego!', '¡No me ahorques, por favor!'],
  ['¡Noooo!', '¡Adiós, vaqueros!', '¡Te lo advertí, forastero!']
];
// Frases al acertar
const FRASES_ACIERTO = ['¡Yiijaa!', '¡Sí, esa es!', '¡Buena puntería!', '¡Así se hace, vaquero!', '¡Eso es!', '¡Bien hecho, compadre!', '¡Qué alivio!'];
const FRASES_GANAR = ['¡Me salvaste, forastero!', '¡Gracias, compadre!', '¡Yiijaa, lo lograste!'];
const FRASES_COMODIN = ['¡Gracias por la ayuda!', '¡Un empujoncito!'];

let vozMuneco = null; // voz en español elegida
let dialogo = {
  txt: '',
  t: -1e9,
  tipo: 'acierto'
}; // globo de diálogo actual

// Puntúa cada voz en español: las neuronales/"naturales" del navegador suenan mucho menos robóticas
function puntuarVoz(v)
{
  const id = v.name + ' ' + v.lang;
  let p = 0;
  if (/natural|neural|online/i.test(id)) p += 100; // Microsoft Edge (Dalia, Jorge, Elena...)
  if (/google/i.test(id)) p += 60; // Chrome (Google español)
  if (/premium|enhanced|mejorada/i.test(id)) p += 50; // macOS / iOS
  if (/paulina|monica|mónica|sabina|helena|laura|dalia|elena|paloma/i.test(v.name)) p += 20;
  if (/^es[-_](mx|419|us)/i.test(v.lang)) p += 15; // español latino
  if (/espeak|compact/i.test(id)) p -= 100; // las más metálicas
  if (v.localService === false) p += 10; // las de red suelen ser mejores
  return p;
}

function elegirVoz()
{
  if (!('speechSynthesis' in window)) return;
  const voces = window.speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang));
  vozMuneco = voces.sort((a, b) => puntuarVoz(b) - puntuarVoz(a))[0] || null;
}
if ('speechSynthesis' in window)
{
  elegirVoz();
  window.speechSynthesis.onvoiceschanged = elegirVoz;
}

// ---- Voz grabada (opcional) ----
// Si existe voz/manifest.js (lo crea generar_voz.py), cada frase se reproduce con una
// voz neuronal grabada, mucho más humana. Si no, se usa la voz del navegador.
let audioVoz = null;

function vozGrabada(txt)
{
  const mapa = window.VOZ_GRABADA;
  return mapa && mapa[txt] ? 'voz/' + mapa[txt] : null;
}

// Tono y ritmo según la emoción: alegre al acertar, cada vez más nervioso al fallar.
// Pequeñas variaciones al azar para que no suene siempre igual.
function expresionVoz(tipo)
{
  const jitter = () => (Math.random() - 0.5) * 0.08;
  if (tipo === 'error')
  {
    const miedo = Math.min(errores || 1, 5);
    return {
      pitch: 1.05 + miedo * 0.07 + jitter(),
      rate: 1.0 + miedo * 0.05 + jitter()
    };
  }
  return {
    pitch: 1.2 + jitter(),
    rate: 1.08 + jitter()
  };
}

// El muñeco dice una frase: globo de texto y, si hay sonido, voz
function decir(txt, tipo)
{
  dialogo = {
    txt,
    t: ahora,
    tipo
  };
  if (!sonidoActivo || !CONFIG.voz || volumenDe('volVoz') <= 0) return;
  pararVoz();

  const archivo = vozGrabada(txt);
  if (archivo)
  {
    try
    {
      audioVoz = new Audio(archivo);
      audioVoz.volume = Math.min(1, volumenDe('volVoz'));
      audioVoz.onplay = () => ajustarMusicaPorVoz(true);
      audioVoz.onended = () => ajustarMusicaPorVoz(false);
      audioVoz.onerror = () =>
      {
        audioVoz = null;
        hablarNavegador(txt, tipo);
      };
      audioVoz.play().catch(() => hablarNavegador(txt, tipo));
      return;
    }
    catch (e)
    {
      /* sigue con la voz del navegador */ }
  }
  hablarNavegador(txt, tipo);
}

function hablarNavegador(txt, tipo)
{
  if (!('speechSynthesis' in window)) return;
  try
  {
    window.speechSynthesis.cancel();
    // Alargar vocales de "¡Noooo!" o "¡Ay!" suena forzado en síntesis: se deja natural
    const u = new SpeechSynthesisUtterance(txt.replace(/[¡¿]/g, '').replace(/o{3,}/gi, 'oo'));
    u.lang = vozMuneco ? vozMuneco.lang : 'es-MX';
    if (vozMuneco) u.voice = vozMuneco;
    const ex = expresionVoz(tipo);
    u.pitch = ex.pitch;
    u.rate = ex.rate;
    u.volume = Math.min(1, volumenDe('volVoz'));
    // La música baja mientras habla para que se entienda la voz
    u.onstart = () => ajustarMusicaPorVoz(true);
    u.onend = u.onerror = () => ajustarMusicaPorVoz(false);
    window.speechSynthesis.speak(u);
  }
  catch (e)
  {
    /* sin voz disponible: queda el globo de texto */ }
}

function pararVoz()
{
  if (audioVoz)
  {
    try
    {
      audioVoz.pause();
    }
    catch (e)
    {
      /* nada */ }
    audioVoz = null;
  }
  if ('speechSynthesis' in window)
  {
    try
    {
      window.speechSynthesis.cancel();
    }
    catch (e)
    {
      /* sin voz */ }
  }
}

function elegirFrase(lista)
{
  return lista[Math.floor(Math.random() * lista.length)];
}

// Corta la voz y esconde el globo (al cambiar de ronda, ir al menú o silenciar)
function callarMuneco()
{
  dialogo = {
    txt: '',
    t: -1e9,
    tipo: 'acierto'
  };
  pararVoz();
  ajustarMusicaPorVoz(false);
}

// Pide cuidado al fallar; la súplica crece con cada error
function dialogoError()
{
  const nivelFrase = Math.min(errores, FRASES_ERROR.length) - 1;
  decir(elegirFrase(FRASES_ERROR[Math.max(0, nivelFrase)]), 'error');
}

function dialogoAcierto()
{
  decir(elegirFrase(FRASES_ACIERTO), 'acierto');
}

// ================================
//     PARTÍCULAS (trozos de papel
//     y motas de grafito)
// ================================
function particula(o)
{
  if (particulas.length > 400) return;
  particulas.push(Object.assign(
  {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    vida: 0,
    max: 50,
    color: COLOR.tinta,
    tam: 3,
    g: 0.12,
    friccion: 0.96,
    tipo: 'mota',
    rot: 0,
    vr: 0
  }, o));
}

// Salpicadura de tinta / grafito
function salpicar(x, y, color, n = 10, fuerza = 3)
{
  for (let i = 0; i < n; i++)
  {
    const a = Math.random() * Math.PI * 2;
    const v = azar(0.4, 1) * fuerza;
    particula(
    {
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 0.5,
      color,
      tam: azar(1.2, 2.8),
      max: azar(25, 45),
      g: 0.14
    });
  }
}

// Papelitos que caen al ganar
const COLORES_PAPEL = ['#c4403a', '#2c5d9e', '#d8a431', '#3d7a4a', '#f3ecd9'];

function papelitos(x, y, n, angulo, abertura, velocidad)
{
  if (!CONFIG.confeti) return;
  for (let i = 0; i < n; i++)
  {
    const a = angulo + azar(-abertura, abertura);
    const v = azar(0.5, 1) * velocidad;
    particula(
    {
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      color: COLORES_PAPEL[Math.floor(Math.random() * COLORES_PAPEL.length)],
      tam: azar(6, 10),
      max: azar(110, 170),
      g: 0.15,
      friccion: 0.985,
      tipo: 'papel',
      rot: Math.random() * 6,
      vr: azar(-0.2, 0.2)
    });
  }
}

function flotante(txt, x, y, color, tam = 26)
{
  flotantes.push(
  {
    txt,
    x,
    y,
    color,
    tam,
    t: ahora,
    giro: azar(-0.08, 0.08)
  });
}

// ================================
//          LÓGICA
// ================================
function barajar(lista)
{
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--)
  {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// Palabras que cumplen el nivel y las categorías elegidas en el menú
function palabrasDisponibles()
{
  return BANCO.filter(p => nivelDe(p.palabra) === nivelElegido && categoriasActivas.has(p.categoria));
}

// ---- Palabras ya jugadas: no se repiten ----
// Cada jugador guarda, por nivel, las palabras que ya le salieron. Cuando se
// acaban las nuevas de un nivel, se le pregunta si quiere pasar al siguiente.
let vistasSinSesion = {};

function vistas()
{
  const p = perfil();
  if (!p) return vistasSinSesion;
  if (!p.vistas || typeof p.vistas !== 'object') p.vistas = {};
  return p.vistas;
}

function vistasNivel(n)
{
  const v = vistas();
  if (!Array.isArray(v[n])) v[n] = [];
  return v[n];
}

function marcarVista(w)
{
  const lista = vistasNivel(nivelDe(w));
  if (!lista.includes(w))
  {
    lista.push(w);
    guardarDatos();
  }
}

function reiniciarVistas(n)
{
  vistas()[n] = [];
  guardarDatos();
}
// Palabras del nivel y categorías elegidas que el jugador todavía no ha visto
function palabrasNuevas()
{
  const vistasYa = new Set(vistasNivel(nivelElegido));
  const reservadas = palabrasReservadas();
  return palabrasDisponibles().filter(b => !vistasYa.has(b.palabra) && !reservadas.has(b.palabra));
}

// ================================
//   USUARIOS Y PARTIDAS GUARDADAS
//   Todo vive en localStorage del navegador, por nombre de usuario.
// ================================
const CLAVE_GUARDADO = 'ahorcado.v1';
const MAX_HISTORIAL = 200; // partidas que se conservan por usuario
const MAX_NOMBRE = 14;
let datosGuardados = {
  ultimo: null,
  usuarios:
  {}
};
let usuario = null; // nombre del jugador actual (null = sin sesión)

function cargarDatos()
{
  try
  {
    const crudo = localStorage.getItem(CLAVE_GUARDADO);
    if (!crudo) return;
    const d = JSON.parse(crudo);
    if (d && typeof d === 'object' && d.usuarios && typeof d.usuarios === 'object')
    {
      datosGuardados = {
        ultimo: typeof d.ultimo === 'string' ? d.ultimo : null,
        usuarios: d.usuarios
      };
    }
  }
  catch (err)
  {
    datosGuardados = {
      ultimo: null,
      usuarios:
      {}
    };
  }
}

function guardarDatos()
{
  try
  {
    localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(datosGuardados));
  }
  catch (err)
  {
    /* sin almacenamiento: se juega igual */ }
}

// Registro del jugador actual; se crea vacío si es nuevo
function perfil()
{
  if (!usuario) return null;
  if (!datosGuardados.usuarios[usuario])
  {
    datosGuardados.usuarios[usuario] = {
      creado: Date.now(),
      partida: null,
      historial: []
    };
  }
  const p = datosGuardados.usuarios[usuario];
  if (!Array.isArray(p.historial)) p.historial = [];
  return p;
}

function limpiarNombre(n)
{
  return String(n || '').replace(/\s+/g, ' ').trim().slice(0, MAX_NOMBRE);
}

// Busca un usuario existente sin distinguir mayúsculas, para no duplicarlo
function nombreExistente(n)
{
  const k = n.toLowerCase();
  return Object.keys(datosGuardados.usuarios).find(u => u.toLowerCase() === k) || null;
}

function estaBloqueado(nombre)
{
  const u = datosGuardados.usuarios[nombre];
  return !!(u && u.bloqueado);
}

function iniciarSesion(nombre)
{
  const limpio = limpiarNombre(nombre);
  if (!limpio) return false;
  if (estaBloqueado(nombreExistente(limpio))) return false;
  usuario = nombreExistente(limpio) || limpio;
  datosGuardados.ultimo = usuario;
  perfil();
  guardarDatos();
  return true;
}

function cerrarSesion()
{
  usuario = null;
  datosGuardados.ultimo = null;
  guardarDatos();
}

// Foto del estado de la partida en curso. Se guarda entre rondas, cuando no hay
// animaciones a medias, y al volver se retoma en la ronda siguiente.
// Cada combinación de modo + nivel + categorías tiene su propia partida guardada,
// con sus palabras ya elegidas. Así, al cambiar de modo o de categoría la partida
// anterior queda intacta y al volver a elegirla se retoma donde se dejó.
// `p.partida` sigue siendo la más reciente (la que ofrece "Continuar partida").
function clavePartida(m = modo, n = nivelElegido, cats = categoriasActivas)
{
  return `${m}|${n}|${[...cats].sort().join(',')}`;
}

function claveDe(g)
{
  return clavePartida(g.modo, g.nivel, g.categorias || []);
}

function partidasGuardadas()
{
  const p = perfil();
  if (!p) return {};
  if (!p.partidas || typeof p.partidas !== 'object')
  {
    p.partidas = {};
    // Partida guardada con la versión anterior (una sola): se conserva
    if (p.partida && Array.isArray(p.partida.mazo)) p.partidas[claveDe(p.partida)] = p.partida;
  }
  return p.partidas;
}

function quitarPartidaGuardada(clave)
{
  const p = perfil();
  if (!p) return;
  const ps = partidasGuardadas();
  delete ps[clave];
  // Si era la más reciente, "Continuar partida" pasa a la siguiente más reciente
  if (!p.partida || claveDe(p.partida) === clave)
    p.partida = Object.values(ps).sort((a, b) => (b.fecha || 0) - (a.fecha || 0))[0] || null;
  guardarDatos();
}

// Palabras apartadas por otras partidas guardadas: no se usan en una partida nueva
function palabrasReservadas()
{
  const r = new Set();
  const actual = clavePartida();
  for (const [k, g] of Object.entries(partidasGuardadas()))
  {
    if (k === actual) continue;
    if (Array.isArray(g.mazo)) g.mazo.forEach(w => r.add(w));
    if (g.actual && g.actual.palabra) r.add(g.actual.palabra); // la de la ronda a medias
  }
  return r;
}

function guardarPartida()
{
  const p = perfil();
  if (!p || pantalla !== 'juego' || !puntos) return;
  if (partidaTerminada)
  {
    quitarPartidaGuardada(clavePartida());
    return;
  }
  // Si se sale a mitad de una ronda, se guarda también esa ronda tal como va
  // (palabra, letras probadas, fallos...) para retomarla en el mismo punto
  const enCurso = palabra && !resultado && ronda > 0;
  p.partida = partidasGuardadas()[clavePartida()] = {
    modo,
    nivel: nivelElegido,
    categorias: [...categoriasActivas],
    ronda, // rondas ya empezadas (incluye la que está en curso)
    actual: enCurso ?
    {
      palabra,
      usadas: [...usadas],
      errores,
      revuelta: [...revuelta],
      revelado: revelado.map(r => r ? r.color : null)
    } : null,
    rondas: RONDAS, // puede ser menor si quedaban pocas palabras nuevas
    ganadas: puntos.ganadas,
    perdidas: puntos.perdidas,
    racha,
    comodines,
    mazo: mazo.map(m => m.palabra),
    fecha: Date.now()
  };
  guardarDatos();
}

// Registra una partida terminada en el historial del jugador
function registrarEnHistorial()
{
  const p = perfil();
  if (!p || !resultadoPartida) return;
  p.historial.unshift(
  {
    fecha: Date.now(),
    modo,
    nivel: nivelElegido,
    resultado: resultadoPartida, // 'perfecto' | 'paso' | 'perdio'
    ganadas: puntos.ganadas,
    perdidas: puntos.perdidas,
    racha: mejorRachaPartida
  });
  if (p.historial.length > MAX_HISTORIAL) p.historial.length = MAX_HISTORIAL;
  quitarPartidaGuardada(clavePartida());
}

function estadisticas()
{
  const h = (perfil() ||
  {
    historial: []
  }).historial;
  const e = {
    total: h.length,
    victorias: 0,
    perfectas: 0,
    derrotas: 0,
    mejorRacha: 0,
    rondasGanadas: 0
  };
  h.forEach(x =>
  {
    if (x.resultado === 'perdio') e.derrotas++;
    else e.victorias++;
    if (x.resultado === 'perfecto') e.perfectas++;
    e.mejorRacha = Math.max(e.mejorRacha, x.racha || 0);
    e.rondasGanadas += x.ganadas || 0;
  });
  return e;
}

// Tabla de jugadores: todos los que han jugado, ordenados por palabras descubiertas
function tablaJugadores()
{
  return Object.entries(datosGuardados.usuarios)
    .filter(([, u]) => u && !u.bloqueado)
    .map(([nombre, u]) =>
    {
      const h = Array.isArray(u.historial) ? u.historial : [];
      return {
        nombre,
        partidas: h.length,
        palabras: h.reduce((s, x) => s + (x.ganadas || 0), 0)
      };
    })
    .filter(j => j.partidas > 0)
    .sort((a, b) => b.palabras - a.palabras || b.partidas - a.partidas || a.nombre.localeCompare(b.nombre));
}

function hayPartidaGuardada()
{
  const p = perfil();
  return !!(p && p.partida && Array.isArray(p.partida.mazo));
}

// Restaura una partida guardada (por defecto la más reciente) y sigue en la siguiente ronda
function continuarPartida(g)
{
  const p = perfil();
  if (!g) g = p && p.partida;
  if (!p || !g || !Array.isArray(g.mazo)) return false;
  if (!MODOS.includes(g.modo) || !NIVELES.includes(g.nivel))
  {
    quitarPartidaGuardada(claveDe(g));
    return false;
  }
  p.partida = g; // pasa a ser la más reciente
  const cats = (g.categorias || []).filter(c => CATEGORIAS.includes(c));
  categoriasActivas = new Set(cats.length ? cats : CATEGORIAS);
  nivelElegido = g.nivel;
  modo = g.modo;
  // Reconstruye el mazo con las palabras guardadas (descarta las que ya no existan, p. ej. si se editaron)
  mazo = g.mazo.map(w => BANCO.find(b => b.palabra === w)).filter(Boolean);
  aplicarReglasConfig();
  if (g.rondas > 0 && g.rondas < RONDAS)
  {
    RONDAS = g.rondas;
    MAX_PERDIDAS = Math.min(CONFIG.maxPerdidas, RONDAS - 1);
  }
  // Ronda a medias: su palabra vuelve al final del mazo para que salga otra vez
  // ahora (siguienteRonda saca del final), y la ronda no cuenta como jugada
  const a = g.actual && BANCO.find(b => b.palabra === g.actual.palabra);
  let jugadas = g.ronda | 0;
  if (a && jugadas > 0)
  {
    mazo = mazo.filter(b => b !== a);
    mazo.push(a);
    jugadas--;
  }
  const restantes = RONDAS - jugadas;
  if (mazo.length < restantes)
  {
    const extra = barajar(palabrasNuevas().filter(b => !mazo.includes(b))).slice(0, restantes - mazo.length);
    mazo = extra.concat(mazo);
  }
  nivel = nivelElegido;
  resultadoPartida = null;
  puntos = {
    ganadas: g.ganadas | 0,
    perdidas: g.perdidas | 0
  };
  racha = g.racha | 0;
  mejorRachaPartida = racha;
  comodines = Math.max(0, Math.min(COMODINES_MAX, g.comodines | 0));
  partidaTerminada = false;
  ronda = Math.min(RONDAS, jugadas);
  inicioPartida = ahora;
  particulas = [];
  flotantes = [];
  pantalla = 'juego';
  palabra = null; // que no se guarde como "en curso" la palabra de antes
  siguienteRonda();
  if (a && jugadas < (g.ronda | 0) && palabra === a.palabra) restaurarRonda(g.actual);
  return true;
}

// Deja la ronda como estaba al salir: letras probadas, fallos (con el muñeco ya
// dibujado y las vidas tachadas) y letras escritas, sin repetir animaciones
function restaurarRonda(r)
{
  const antes = ahora - 1e5; // marca de tiempo antigua = animación ya terminada
  const letras = [...palabra];
  usadas = new Set((r.usadas || []).filter(l => LETRAS.includes(l)));
  errores = Math.max(0, Math.min(FALLOS_DIBUJO, r.errores | 0));
  for (let i = 0; i < errores; i++)
  {
    tiempoEtapa[i] = antes;
    tacheTiempo[i] = antes;
  }
  // Guardados anteriores: en revueltas las letras escritas se contaban con un cursor
  const previas = modo === 'revueltas' ? new Set(letras.slice(0, Math.max(0, r.cursor | 0))) : new Set();
  previas.forEach(l => usadas.add(l));
  if (modo === 'revueltas' && Array.isArray(r.revuelta) &&
    [...r.revuelta].sort().join('') === [...letras].sort().join('')) revuelta = r.revuelta;
  if (Array.isArray(r.revelado))
    r.revelado.forEach((color, i) =>
    {
      if (color && i < letras.length) revelado[i] = {
        t: antes,
        color,
        listo: true
      };
    });
  letras.forEach((l, i) =>
  {
    if (previas.has(l) && !revelado[i]) revelado[i] = {
      t: antes,
      color: COLOR.tinta,
      listo: true
    };
  });
  // Con letras repetidas, una ronda guardada antes puede quedar ya completa
  if (previas.size && palabraCompleta()) comprobarFinal();
}

function fechaCorta(ms)
{
  const d = new Date(ms);
  const dos = n => String(n).padStart(2, '0');
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
}

// ---- Pantallas previas al juego ----
// 'login' -> pide el nombre; 'inicio' -> Continuar / Nueva / Partidas; 'historial'; 'menu' -> nivel y categorías
let nombreEscrito = '';

// Campo de texto invisible: en celulares el teclado virtual solo aparece al enfocar
// un <input> real (el canvas no puede abrirlo). Se enfoca al tocar la pantalla de login
// y su contenido se copia a nombreEscrito.
const entradaNombre = document.createElement('input');
entradaNombre.type = 'text';
entradaNombre.maxLength = MAX_NOMBRE;
entradaNombre.autocomplete = 'off';
entradaNombre.autocapitalize = 'words';
entradaNombre.spellcheck = false;
entradaNombre.setAttribute('autocorrect', 'off');
entradaNombre.setAttribute('enterkeyhint', 'go');
entradaNombre.setAttribute('aria-label', 'Tu nombre');
// font-size 16px evita que iOS haga zoom al enfocar
entradaNombre.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;' +
  'border:0;padding:0;font-size:16px;pointer-events:none;z-index:-1;';
document.body.appendChild(entradaNombre);

function nombreDesdeEntrada(v)
{
  return v.replace(/^\s+/, '').replace(/\s{2,}/g, ' ').slice(0, MAX_NOMBRE);
}

entradaNombre.addEventListener('input', () =>
{
  if (pantalla !== 'login') return;
  nombreEscrito = nombreDesdeEntrada(entradaNombre.value);
  if (entradaNombre.value !== nombreEscrito) entradaNombre.value = nombreEscrito;
});

function abrirTecladoNombre()
{
  entradaNombre.value = nombreEscrito;
  entradaNombre.focus({ preventScroll: true });
  const n = entradaNombre.value.length;
  try { entradaNombre.setSelectionRange(n, n); } catch (_) {}
}

let avisoLogin = {
  txt: '',
  t: -1e9
};
let inicioPantalla = 0;
let paginaHistorial = 0;
const FILAS_HISTORIAL = 7;
let mejorRachaPartida = 0;

function irA(nueva)
{
  pantalla = nueva;
  if (nueva !== 'login' && document.activeElement === entradaNombre) entradaNombre.blur();
  entradaNombre.value = nueva === 'login' ? nombreEscrito : '';
  inicioPantalla = ahora;
  inicioMenu = ahora;
  callarMuneco();
  resultado = null;
  partidaTerminada = false;
  particulas = [];
  flotantes = [];
  reglasAbiertas = false;
  if (nueva === 'historial') paginaHistorial = 0;
}

// Punto de entrada tras cerrar el juego o al arrancar
function irAlMenu()
{
  if (pantalla === 'juego') guardarPartida();
  irA(usuario ? 'inicio' : 'login');
}

function confirmarNombre()
{
  if (!iniciarSesion(nombreEscrito))
  {
    const bloqueado = estaBloqueado(nombreExistente(limpiarNombre(nombreEscrito)) || '');
    avisoLogin = {
      txt: bloqueado ? 'Ese jugador está bloqueado' : 'Escribe un nombre para empezar',
      t: ahora
    };
    sonido('error');
    return;
  }
  sonido('click');
  nombreEscrito = '';
  irA('inicio');
}

function accionContinuar()
{
  if (!hayPartidaGuardada())
  {
    sonido('error');
    return;
  }
  sonido('click');
  if (!continuarPartida()) irA('inicio');
}

function accionCambiarUsuario()
{
  sonido('click');
  cerrarSesion();
  nombreEscrito = '';
  irA('login');
}

function empezarJuego()
{
  if (categoriasActivas.size === 0 || palabrasDisponibles().length === 0)
  {
    avisoMenu = {
      txt: 'Elige al menos una categoría',
      t: ahora
    };
    sonido('error');
    return;
  }
  // Si con este nivel y categorías hay una partida a medias, se retoma la más
  // reciente (en el modo en que quedó); si no, se empieza en Clásico
  const guardadas = MODOS.map(m => partidasGuardadas()[clavePartida(m)]).filter(Boolean);
  guardadas.sort((a, b) => (b.fecha || 0) - (a.fecha || 0));
  modo = guardadas.length ? guardadas[0].modo : 'clasico';
  comenzarPartida();
}

// Empieza la partida de la etapa actual (modo + nivel + categorías). Si ya había
// una a medias, se retoma con sus mismas palabras; con `desdeCero` se descarta y
// se empieza otra. Sin palabras nuevas, pregunta por el siguiente nivel.
function comenzarPartida(desdeCero = false)
{
  const clave = clavePartida();
  if (desdeCero) quitarPartidaGuardada(clave);
  else
  {
    const g = partidasGuardadas()[clave];
    if (g && continuarPartida(g)) return;
  }
  if (palabrasNuevas().length === 0)
  {
    abrirPreguntaNivel();
    return;
  }
  pantalla = 'juego';
  nuevaPartida();
}

// Etapa que viene después de la actual (null si ya se completó todo)
function etapaSiguiente()
{
  if (modo === 'clasico') return {
    modo: 'revueltas',
    nivel: nivelElegido
  };
  const i = NIVELES.indexOf(nivelElegido);
  if (i < NIVELES.length - 1) return {
    modo: 'clasico',
    nivel: NIVELES[i + 1]
  };
  return null;
}

function textoEtapa(e)
{
  return `${NOMBRE_MODO[e.modo]} (${NOMBRE_NIVEL[e.nivel]})`;
}

function avanzarEtapa()
{
  const sig = etapaSiguiente();
  if (!sig)
  {
    irAlMenu();
    return;
  }
  modo = sig.modo;
  nivelElegido = sig.nivel;
  comenzarPartida();
}

// Las 5 palabras de la partida: elegidas al azar y ordenadas de la más corta
// a la más larga, para que cada ronda sea un poco más difícil que la anterior
function armarMazo()
{
  const elegidas = barajar(palabrasNuevas()).slice(0, RONDAS);
  // siguienteRonda saca del final (pop): la más corta va al final
  return elegidas.sort((a, b) => [...b.palabra].length - [...a.palabra].length);
}

// Desordena las letras asegurando que no quede igual a la palabra original
function revolver(p)
{
  const letras = [...p];
  let r = letras;
  for (let i = 0; i < 30 && r.join('') === p; i++) r = barajar(letras);
  return r;
}

function nuevaPartida()
{
  aplicarReglasConfig();
  mazo = armarMazo();
  // Si quedan menos palabras nuevas que rondas, la partida es más corta
  if (mazo.length > 0 && mazo.length < RONDAS)
  {
    RONDAS = mazo.length;
    MAX_PERDIDAS = Math.min(CONFIG.maxPerdidas, RONDAS - 1);
  }
  nivel = nivelElegido;
  resultadoPartida = null;
  puntos = {
    ganadas: 0,
    perdidas: 0
  };
  racha = 0;
  mejorRachaPartida = 0;
  comodines = COMODINES_INICIALES;
  partidaTerminada = false;
  ronda = 0;
  inicioPartida = ahora;
  particulas = [];
  flotantes = [];
  siguienteRonda();
}

function siguienteRonda()
{
  // La partida termina al jugar las 5 rondas, o antes si ya se perdieron más de 3
  if (ronda >= RONDAS || puntos.perdidas > MAX_PERDIDAS)
  {
    terminarPartida();
    return;
  }
  // Punto de guardado: entre rondas no hay animaciones a medias
  // Sin palabras nuevas no se repite ninguna: la partida termina aquí
  if (mazo.length === 0)
  {
    if (ronda === 0)
    {
      abrirPreguntaNivel();
      return;
    }
    terminarPartida();
    return;
  }
  if (ronda > 0) guardarPartida();
  ronda++;
  const elegida = mazo.pop();
  // Cómo estaba todo al empezar la ronda, para poder repetirla tal cual
  inicioRondaEstado = {
    elegida,
    ganadas: puntos.ganadas,
    perdidas: puntos.perdidas,
    racha,
    mejorRachaPartida,
    comodines
  };
  palabra = elegida.palabra;
  marcarVista(palabra); // ya no volverá a salir
  categoria = elegida.categoria;
  usadas = new Set();
  errores = 0;
  resultado = null;
  palabraMostrada = false;
  revelado = new Array([...palabra].length).fill(null);
  tiempoEtapa = [];
  tiempoAhorque = -1e9;
  puntaLapiz = [];
  tacheTiempo = [];
  inicioRonda = ahora;
  teclas.forEach(t =>
  {
    t.pulso = -1e9;
  });
  callarMuneco();

  if (modo === 'revueltas')
  {
    // Se muestran las letras desordenadas (sin regalar ninguna letra)
    revuelta = revolver(palabra);
  }
  else
  {
    revuelta = [];
    // Sin pista inicial: la palabra empieza totalmente oculta
  }
}

// Fin de la partida (5 rondas): se decide si se gana, se pierde o es perfecta
function terminarPartida()
{
  partidaTerminada = true;
  modalInicio = ahora;
  callarMuneco();
  if (puntos.perdidas > MAX_PERDIDAS)
  {
    resultadoPartida = 'perdio';
    sonido('perdio');
    temblor = 6;
  }
  else if (puntos.perdidas === 0)
  {
    resultadoPartida = 'perfecto';
    sonido('fin');
    // Lluvia grande de papelitos para celebrar las 5 de 5
    papelitos(0, ALTO, 110, -Math.PI / 3, 0.45, 18);
    papelitos(ANCHO, ALTO, 110, -Math.PI * 2 / 3, 0.45, 18);
    papelitos(ANCHO / 2, -20, 80, Math.PI / 2, Math.PI * 0.8, 6);
  }
  else
  {
    resultadoPartida = 'paso';
    sonido('fin');
    papelitos(0, ALTO, 60, -Math.PI / 3, 0.35, 16);
    papelitos(ANCHO, ALTO, 60, -Math.PI * 2 / 3, 0.35, 16);
  }
  registrarEnHistorial();
}

// ¿Ya está completa la palabra?
function palabraCompleta()
{
  return [...palabra].every(l => usadas.has(l));
}

// Revela una letra sin gastar intento (usada por la pista inicial y el comodín)
function revelarLetra(letra, retraso = 0, silencioso = false)
{
  usadas.add(letra);
  const tecla = teclas.find(t => t.letra === letra);
  if (tecla) tecla.pulso = ahora + retraso;
  let k = 0;
  [...palabra].forEach((l, i) =>
  {
    if (l === letra) revelado[i] = {
      t: ahora + retraso + k++ * 110,
      color: COLOR.azul,
      listo: false
    };
  });
  if (tecla && !silencioso) salpicar(tecla.x + tecla.w / 2, tecla.y + tecla.h / 2, COLOR.azul, 10, 2.6);
}

// Comodín: revela una letra que aún no se ha probado. Tiene un costo: la mano
// dibuja la siguiente parte del muñeco (cuenta como un fallo).
function usarComodin()
{
  if (resultado || partidaTerminada || comodines <= 0 || dibujandoMuneco()) return;
  const faltan = [...new Set([...palabra])].filter(l => !usadas.has(l));
  if (faltan.length === 0) return;
  comodines--;
  tiempoComodin = ahora;
  const letra = faltan[Math.floor(Math.random() * faltan.length)];
  revelarLetra(letra);
  sonido('acierto');
  flotante('¡comodín!', 640, 340, COLOR.azul, 28);
  // Si con esta letra se completa la palabra, gana sin pagar el costo
  const completa = palabraCompleta();
  if (!completa)
  {
    registrarFallo(null);
    decir(elegirFrase(FRASES_COMODIN), 'acierto');
  }
  comprobarFinal();
}

// Cuenta un intento perdido: tacha una vida y la mano dibuja la siguiente parte
function registrarFallo(tecla)
{
  errores++;
  if (errores <= FALLOS_DIBUJO)
  {
    tiempoEtapa[errores - 1] = ahora;
  }
  else
  {
    tiempoAhorque = ahora;
  }
  tacheTiempo[errores - 1] = ahora;
  if (tecla) salpicar(tecla.x + tecla.w / 2, tecla.y + tecla.h / 2, COLOR.rojo, 10, 2.8);
  sacudidaPalabra = ahora;
  temblor = 4;
  if (tecla)
  {
    sonido('error');
    dialogoError(); // el muñeco pide más cuidado
  }
  if (errores === FALLOS_DIBUJO)
  {
    flotante('¡última oportunidad!', 640, 380, COLOR.rojo, 30);
  }
}

function geometriaPalabra()
{
  const letras = [...palabra];
  const tam = Math.min(48, 430 / letras.length);
  const inicio = 640 - (letras.length * tam) / 2;
  return {
    letras,
    tam,
    inicio
  };
}

function probarLetra(letra)
{
  if (resultado || partidaTerminada || usadas.has(letra)) return;
  if (dibujandoMuneco()) return; // espera a que la mano termine de dibujar
  usadas.add(letra);

  const tecla = teclas.find(t => t.letra === letra);
  tecla.pulso = ahora;
  const tx = tecla.x + tecla.w / 2,
    ty = tecla.y + tecla.h / 2;

  if (palabra.includes(letra))
  {
    // Acierto: las letras se escriben una tras otra
    let k = 0;
    [...palabra].forEach((l, i) =>
    {
      if (l === letra) revelado[i] = {
        t: ahora + k++ * 110,
        color: COLOR.tinta,
        listo: false
      };
    });
    salpicar(tx, ty, COLOR.verde, 8, 2.5);
    ultimoAcierto = ahora;
    sonido('acierto');
    dialogoAcierto(); // el muñeco se alegra
  }
  else
  {
    // Error: se pierde una vida y la mano dibuja la siguiente parte del muñeco;
    // el 5º fallo es el que lo ahorca.
    registrarFallo(tecla);
  }

  comprobarFinal();
}

// Gana si ya están todas las letras; pierde si se agotaron los intentos
function comprobarFinal()
{
  const completa = palabraCompleta();
  if (completa)
  {
    resultado = 'gano';
    puntos.ganadas++;
    racha++;
    mejorRachaPartida = Math.max(mejorRachaPartida, racha);
    tFin = ahora;
    modalInicio = ahora + 900;
    sonido('gano');
    decir(elegirFrase(FRASES_GANAR), 'acierto');
    papelitos(ANCHO / 2, 210, 40, -Math.PI / 2, Math.PI * 0.6, 7);
    if (racha >= 2) flotante(`racha de ${racha}`, 640, 160, COLOR.ocre, 30);
    // Premio: ganar la ronda sin ningún fallo da un comodín extra
    if (errores === 0 && comodines < COMODINES_MAX)
    {
      comodines++;
      tiempoComodin = ahora;
      flotante('+1 comodín', botonComodin.x + botonComodin.w / 2, botonComodin.y - 18, COLOR.azul, 28);
    }
  }
  else if (errores >= VIDAS)
  {
    resultado = 'perdio';
    puntos.perdidas++;
    racha = 0;
    // El muñeco se ahorca en el último fallo: el modal espera a esa animación
    tFin = ahora + DURACION_AHORQUE_INICIO;
    modalInicio = ahora + DURACION_AHORQUE_INICIO + 1900;
    temblor = 7;
    // La palabra NO se muestra sola: el jugador decide si la ve con el botón del modal
    sonido('perdio');
    decir(elegirFrase(FRASES_ERROR[FRASES_ERROR.length - 1]), 'error');
  }
}

// La mano está dibujando una parte del muñeco: no se aceptan más letras
function dibujandoMuneco()
{
  if (resultado || !palabra) return false;
  for (let i = 0; i < tiempoEtapa.length; i++)
  {
    if (tiempoEtapa[i] !== undefined && ahora - tiempoEtapa[i] < DURACION_DIBUJO) return true;
  }
  return false;
}

// El botón "Mostrar palabra" solo existe en el modal de una ronda perdida
function puedeMostrarPalabra()
{
  return resultado === 'perdio' && !partidaTerminada && !palabraMostrada;
}

function modalVisible()
{
  return (resultado || partidaTerminada) && ahora >= modalInicio;
}

// ================================
//        ACTUALIZAR (cada frame)
// ================================
function actualizar(dt)
{
  // Sonido de lápiz cuando cada letra termina de escribirse
  if (palabra)
  {
    revelado.forEach(r =>
    {
      if (r && !r.listo && ahora >= r.t)
      {
        r.listo = true;
        if (r.color === COLOR.tinta) sonido('pop');
      }
    });
  }

  particulas.forEach(p =>
  {
    p.vx *= Math.pow(p.friccion, dt);
    p.vy *= Math.pow(p.friccion, dt);
    p.vy += p.g * dt;
    if (p.tipo === 'papel') p.vx += Math.sin(p.vida * 0.12) * 0.07 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    p.vida += dt;
  });
  particulas = particulas.filter(p => p.vida < p.max && p.y < ALTO + 40);
  flotantes = flotantes.filter(f => ahora - f.t < 1400);

  temblor *= Math.pow(0.84, dt);
  if (temblor < 0.1) temblor = 0;
}

// ================================
//          DIBUJO
// ================================
function texto(txt, x, y, tam, color, fuente = FUENTE_TEXTO, alinear = 'center', peso = 400)
{
  ctx.font = `${peso} ${tam}px ${fuente}`;
  ctx.fillStyle = color;
  ctx.textAlign = alinear;
  ctx.textBaseline = 'middle';
  ctx.fillText(txt, x, y);
}

function encima(b)
{
  return mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
}

// Línea con ligero temblor de mano. `sem` es la semilla para que sea estable.
// p de 0 a 1 la dibuja progresivamente.
function trazo(x1, y1, x2, y2, p, color, grosor, sem = 1, vibra = 1.2)
{
  if (p <= 0) return;
  const dx = x2 - x1,
    dy = y2 - y1;
  const largo = Math.hypot(dx, dy) || 1;
  const nx = -dy / largo,
    ny = dx / largo;
  const pasos = Math.max(3, Math.round(largo / 14));
  ctx.beginPath();
  for (let i = 0; i <= pasos; i++)
  {
    const f = (i / pasos) * p;
    const d = (ruido(sem * 13 + i) - 0.5) * 2 * vibra * (i === 0 || i === pasos ? 0.3 : 1);
    const x = x1 + dx * f + nx * d;
    const y = y1 + dy * f + ny * d;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = grosor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

// Círculo dibujado a mano (se cierra un poco corrido)
function circuloMano(cx, cy, r, p, color, grosor, sem = 1)
{
  if (p <= 0) return;
  const total = Math.PI * 2 * 1.04 * p;
  const pasos = 40;
  ctx.beginPath();
  for (let i = 0; i <= pasos; i++)
  {
    const a = -Math.PI / 2 + (i / pasos) * total;
    const rr = r + (ruido(sem * 7 + i) - 0.5) * 1.6 + (i / pasos) * 1.2 * p;
    const x = cx + Math.cos(a) * rr,
      y = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = grosor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function dibujarPapel()
{
  ctx.fillStyle = COLOR.papel;
  ctx.fillRect(0, 0, ANCHO, ALTO);
  dibujarFondoOeste();
  return;

  // Renglones del cuaderno
  ctx.lineWidth = 1;
  ctx.strokeStyle = COLOR.renglon;
  ctx.beginPath();
  for (let y = 64; y < ALTO; y += 28)
  {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(ANCHO, y + 0.5);
  }
  ctx.stroke();

  // Margen rojo
  ctx.strokeStyle = COLOR.margen;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(78.5, 0);
  ctx.lineTo(78.5, ALTO);
  ctx.stroke();

  // Agujeros de la hoja
  [90, 300, 510].forEach(y =>
  {
    ctx.beginPath();
    ctx.arc(34, y, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#3b2f26';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(34, y - 1.5, 11, Math.PI * 0.1, Math.PI * 0.9);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Viñeta suave en los bordes para dar volumen al papel
  const v = ctx.createRadialGradient(ANCHO / 2, ALTO / 2, ALTO * 0.45, ANCHO / 2, ALTO / 2, ANCHO * 0.72);
  v.addColorStop(0, 'rgba(120,90,40,0)');
  v.addColorStop(1, 'rgba(120,90,40,0.18)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, ANCHO, ALTO);
}

// Fondo del Viejo Oeste: pergamino gastado con manchas, bordes tostados y un
// marco de tablones de madera con clavos alrededor de todo el juego.
const MANCHAS = Array.from(
{
  length: 14
}, (_, i) => (
{
  x: ruido(i * 3 + 1) * ANCHO,
  y: ruido(i * 3 + 2) * ALTO,
  r: 30 + ruido(i * 3 + 3) * 90,
  a: 0.04 + ruido(i * 5) * 0.06
}));

function dibujarFondoOeste()
{
  // Manchas suaves del pergamino
  MANCHAS.forEach(m =>
  {
    const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r);
    const mc = (TEMAS[CONFIG.tema] || TEMAS.oeste).mancha;
    g.addColorStop(0, `rgba(${mc}, ${m.a})`);
    g.addColorStop(1, `rgba(${mc}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(m.x - m.r, m.y - m.r, m.r * 2, m.r * 2);
  });
  // Bordes tostados
  const v = ctx.createRadialGradient(ANCHO / 2, ALTO / 2, ALTO * 0.42, ANCHO / 2, ALTO / 2, ANCHO * 0.66);
  const bc = (TEMAS[CONFIG.tema] || TEMAS.oeste).borde;
  v.addColorStop(0, `rgba(${bc}, 0)`);
  v.addColorStop(1, `rgba(${bc}, 0.42)`);
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, ANCHO, ALTO);
  // Decoración propia del tema (estrellas y luna, pinos, corazones...) en escenarios.js
  if (typeof dibujarFondoTema === 'function') dibujarFondoTema();
  // Marco de madera
  const M = 12;
  const tabla = (x, y, w, h, vertical) =>
  {
    ctx.fillStyle = COLOR.madera;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(40, 22, 8, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < 3; i++)
    {
      if (vertical)
      {
        ctx.moveTo(x + (w * i) / 3, y);
        ctx.lineTo(x + (w * i) / 3 + 1, y + h);
      }
      else
      {
        ctx.moveTo(x, y + (h * i) / 3);
        ctx.lineTo(x + w, y + (h * i) / 3 + 1);
      }
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 220, 160, 0.12)';
    if (vertical) ctx.fillRect(x, y, 2, h);
    else ctx.fillRect(x, y, w, 2);
  };
  tabla(0, 0, ANCHO, M, false);
  tabla(0, ALTO - M, ANCHO, M, false);
  tabla(0, 0, M, ALTO, true);
  tabla(ANCHO - M, 0, M, ALTO, true);
  ctx.strokeStyle = 'rgba(40, 22, 8, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(M + 0.5, M + 0.5, ANCHO - 2 * M - 1, ALTO - 2 * M - 1);
  // Clavos en las esquinas
  [
    [6, 6],
    [ANCHO - 6, 6],
    [6, ALTO - 6],
    [ANCHO - 6, ALTO - 6]
  ].forEach(([x, y]) =>
  {
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#c9b99a';
    ctx.fill();
    ctx.strokeStyle = '#3e2614';
    ctx.lineWidth = 1;
    ctx.stroke();
  });
}

// ---------- El muñeco ----------
// Sombrero de vaquero: (cx, cy) es el centro de la cabeza y r su radio.
// Copa abollada, ala ancha curvada hacia arriba en las puntas y cinta con hebilla.
function dibujarSombrero(cx, cy, r)
{
  const k = r / 28;
  ctx.save();
  ctx.translate(cx, cy - r * 0.78); // base de la copa, sobre la frente
  ctx.scale(k, k);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = COLOR.tinta;
  ctx.lineWidth = 2.6;

  if (ROPA.forma === 'sheriff') sombreroSheriff();
  else if (ROPA.forma === 'bandido') sombreroBandido();
  else if (ROPA.forma === 'granjero') sombreroGranjero();
  else sombreroVaquero();

  ctx.restore();
}

function sombreroVaquero()
{
  // Copa (con la abolladura típica del centro)
  ctx.beginPath();
  ctx.moveTo(-17, 0);
  ctx.bezierCurveTo(-19, -14, -14, -27, -7, -27);
  ctx.quadraticCurveTo(0, -20, 7, -27);
  ctx.bezierCurveTo(14, -27, 19, -14, 17, 0);
  ctx.closePath();
  ctx.fillStyle = ROPA.copa;
  ctx.fill();
  ctx.stroke();

  // Cinta oscura con hebilla dorada
  ctx.beginPath();
  ctx.moveTo(-17.4, -4);
  ctx.quadraticCurveTo(0, 2, 17.4, -4);
  ctx.lineTo(17.9, -10);
  ctx.quadraticCurveTo(0, -4, -17.9, -10);
  ctx.closePath();
  ctx.fillStyle = ROPA.cinta;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#e3b94a';
  ctx.fillRect(-3, -9, 6, 6);
  ctx.strokeRect(-3, -9, 6, 6);

  // Ala ancha: se curva hacia arriba en las puntas
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-17, 0);
  ctx.bezierCurveTo(-26, 2, -36, -2, -42, -10);
  ctx.bezierCurveTo(-40, 4, -22, 10, 0, 10);
  ctx.bezierCurveTo(22, 10, 40, 4, 42, -10);
  ctx.bezierCurveTo(36, -2, 26, 2, 17, 0);
  ctx.quadraticCurveTo(0, 4, -17, 0);
  ctx.closePath();
  ctx.fillStyle = ROPA.ala;
  ctx.fill();
  ctx.stroke();
}

// Sheriff: copa alta y recta, ala corta y plana, insignia dorada en la cinta
function sombreroSheriff()
{
  ctx.beginPath();
  ctx.moveTo(-15, 0);
  ctx.lineTo(-14, -30);
  ctx.quadraticCurveTo(0, -34, 14, -30);
  ctx.lineTo(15, 0);
  ctx.closePath();
  ctx.fillStyle = ROPA.copa;
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.rect(-14.6, -10, 29.2, 7);
  ctx.fillStyle = ROPA.cinta;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Estrella pequeña en la copa
  ctx.beginPath();
  for (let i = 0; i < 10; i++)
  {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 ? 2.6 : 6;
    ctx.lineTo(Math.cos(a) * rad, -20 + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = ROPA.hebilla;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Ala corta y recta
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-15, 0);
  ctx.quadraticCurveTo(-30, 1, -31, 5);
  ctx.quadraticCurveTo(0, 12, 31, 5);
  ctx.quadraticCurveTo(30, 1, 15, 0);
  ctx.quadraticCurveTo(0, 3, -15, 0);
  ctx.closePath();
  ctx.fillStyle = ROPA.ala;
  ctx.fill();
  ctx.stroke();
}

// Bandido: sombrero redondo y flojo, ala caída por delante y antifaz negro
function sombreroBandido()
{
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.bezierCurveTo(-22, -16, -10, -30, 2, -29);
  ctx.bezierCurveTo(14, -30, 22, -16, 18, 0);
  ctx.closePath();
  ctx.fillStyle = ROPA.copa;
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-18.4, -3);
  ctx.quadraticCurveTo(0, 3, 18.4, -3);
  ctx.lineTo(18.8, -8);
  ctx.quadraticCurveTo(0, -2, -18.8, -8);
  ctx.closePath();
  ctx.fillStyle = ROPA.cinta;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Ala ancha y caída a los lados
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.bezierCurveTo(-30, 0, -42, 6, -46, 14);
  ctx.bezierCurveTo(-30, 14, -14, 12, 0, 12);
  ctx.bezierCurveTo(14, 12, 30, 14, 46, 14);
  ctx.bezierCurveTo(42, 6, 30, 0, 18, 0);
  ctx.quadraticCurveTo(0, 4, -18, 0);
  ctx.closePath();
  ctx.fillStyle = ROPA.ala;
  ctx.fill();
  ctx.stroke();
}

// Granjero: sombrero de paja de copa baja, ala redonda y cinta con una espiga
function sombreroGranjero()
{
  // Ala redonda y ancha
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, 3, 36, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = ROPA.ala;
  ctx.fill();
  ctx.stroke();

  // Copa baja encima del ala
  ctx.beginPath();
  ctx.moveTo(-14, 2);
  ctx.bezierCurveTo(-15, -14, -9, -19, 0, -19);
  ctx.bezierCurveTo(9, -19, 15, -14, 14, 2);
  ctx.quadraticCurveTo(0, 7, -14, 2);
  ctx.closePath();
  ctx.fillStyle = ROPA.copa;
  ctx.fill();
  ctx.stroke();

  // Tramas de la paja
  ctx.save();
  ctx.strokeStyle = 'rgba(120, 85, 30, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = -9; i <= 9; i += 4.5)
  {
    ctx.moveTo(i, -17);
    ctx.lineTo(i * 1.1, -2);
  }
  ctx.stroke();
  ctx.restore();

  // Cinta
  ctx.beginPath();
  ctx.moveTo(-14.3, -2);
  ctx.quadraticCurveTo(0, 3, 14.3, -2);
  ctx.lineTo(14.6, -7);
  ctx.quadraticCurveTo(0, -2, -14.6, -7);
  ctx.closePath();
  ctx.fillStyle = ROPA.cinta;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

// Rasgo de la cara según el personaje: bigote (vaquero), bigote grueso (sheriff),
// antifaz y pañuelo en la cara (bandido) o barba corta (granjero)
function dibujarBigote(cx, cy)
{
  ctx.save();
  ctx.fillStyle = ROPA.bigote;
  ctx.strokeStyle = COLOR.tinta;
  ctx.lineWidth = 1.2;
  ctx.lineJoin = 'round';
  if (ROPA.forma === 'bandido')
  {
    // Antifaz sobre los ojos
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy - 9);
    ctx.quadraticCurveTo(cx, cy - 15, cx + 20, cy - 9);
    ctx.lineTo(cx + 19, cy - 1);
    ctx.quadraticCurveTo(cx + 10, cy - 4, cx + 4, cy - 2);
    ctx.quadraticCurveTo(cx, cy - 5, cx - 4, cy - 2);
    ctx.quadraticCurveTo(cx - 10, cy - 4, cx - 19, cy - 1);
    ctx.closePath();
    ctx.fillStyle = '#1a1a1e';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f3ecd9';
    [-9, 9].forEach(ox =>
    {
      ctx.beginPath();
      ctx.arc(cx + ox, cy - 6, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });
    // Pañuelo que tapa la nariz y la boca
    ctx.beginPath();
    ctx.moveTo(cx - 25, cy + 3);
    ctx.quadraticCurveTo(cx, cy + 6, cx + 25, cy + 3);
    ctx.quadraticCurveTo(cx + 22, cy + 22, cx, cy + 27);
    ctx.quadraticCurveTo(cx - 22, cy + 22, cx - 25, cy + 3);
    ctx.closePath();
    ctx.fillStyle = ROPA.panuelo;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    [
      [-10, 13],
      [0, 18],
      [9, 12],
      [-3, 10]
    ].forEach(([dx, dy]) =>
    {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 1.2, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  else if (ROPA.forma === 'granjero')
  {
    // Barba corta alrededor de la boca
    ctx.beginPath();
    ctx.moveTo(cx - 17, cy + 2);
    ctx.quadraticCurveTo(cx - 20, cy + 22, cx, cy + 26);
    ctx.quadraticCurveTo(cx + 20, cy + 22, cx + 17, cy + 2);
    ctx.quadraticCurveTo(cx + 9, cy + 7, cx, cy + 6);
    ctx.quadraticCurveTo(cx - 9, cy + 7, cx - 17, cy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Sonrisa dentro de la barba
    ctx.strokeStyle = '#f3ecd9';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy + 11, 5, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }
  else
  {
    // Vaquero: dos puntas curvadas. Sheriff: más grueso y caído.
    const grueso = ROPA.forma === 'sheriff' ? 1.45 : 1;
    const caida = ROPA.forma === 'sheriff' ? 5 : 0;
    [-1, 1].forEach(l =>
    {
      ctx.beginPath();
      ctx.moveTo(cx, cy + 2);
      ctx.quadraticCurveTo(cx + l * 6, cy - 1, cx + l * 11, cy + 3);
      ctx.quadraticCurveTo(cx + l * 13, cy + 6 + caida, cx + l * 14, cy + 3 + caida);
      ctx.quadraticCurveTo(cx + l * 12, cy + 9 * grueso + caida, cx + l * 6, cy + 6 * grueso);
      ctx.quadraticCurveTo(cx + l * 2, cy + 5 * grueso, cx, cy + 6 * grueso);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }
  ctx.restore();
}

function dibujarCara(cx, cy)
{
  dibujarCaraGestos(cx, cy);
  dibujarBigote(cx, cy + 1);
}

function dibujarCaraGestos(cx, cy)
{
  ctx.strokeStyle = COLOR.tinta;
  ctx.fillStyle = COLOR.tinta;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';

  if (resultado === 'perdio' && ahora >= tFin)
  {
    // Ya ahorcado: ojos en X y boca torcida
    [-9, 9].forEach((ox, i) =>
    {
      trazo(cx + ox - 4, cy - 8, cx + ox + 4, cy, 1, COLOR.rojo, 2.2, 31 + i, 0.4);
      trazo(cx + ox + 4, cy - 8, cx + ox - 4, cy, 1, COLOR.rojo, 2.2, 41 + i, 0.4);
    });
    trazo(cx - 8, cy + 12, cx + 8, cy + 9, 1, COLOR.tinta, 2.2, 51, 0.5);
  }
  else if (resultado === 'gano')
  {
    // Ojos cerrados contentos, sonrisa grande y mejillas sonrojadas
    [-9, 9].forEach(ox =>
    {
      ctx.beginPath();
      ctx.arc(cx + ox, cy - 2, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + ox * 1.45, cy + 6, 4, 2.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(214, 90, 80, 0.35)';
      ctx.fill();
    });
    const abre = 9 + Math.abs(Math.sin((ahora - tFin) / 1000 * 7)) * 2;
    ctx.beginPath();
    ctx.arc(cx, cy + 4, abre, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }
  else
  {
    // Ojos que siguen al ratón y parpadean
    const parpadeo = (ahora % 3600) < 120;
    const asustado = errores >= 3;
    let dx = 0,
      dy = 0;
    if (mouse.x >= 0)
    {
      const ang = Math.atan2(mouse.y - cy, mouse.x - cx);
      dx = Math.cos(ang) * 2;
      dy = Math.sin(ang) * 2;
    }
    // Cuando está asustado las pupilas tiemblan y los ojos se abren más
    if (asustado)
    {
      dx += Math.sin(ahora * 0.05) * 1.1;
      dy += Math.cos(ahora * 0.06) * 0.8;
    }
    // Mira hacia la letra recién acertada: se alegra un instante
    const contento = progreso(ultimoAcierto, 700) < 1;
    [-9, 9].forEach(ox =>
    {
      if (parpadeo)
      {
        trazo(cx + ox - 3.5, cy - 5, cx + ox + 3.5, cy - 5, 1, COLOR.tinta, 2, 61, 0.3);
      }
      else if (asustado)
      {
        ctx.beginPath();
        ctx.arc(cx + ox, cy - 5, 5.2, 0, Math.PI * 2);
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + ox + dx, cy - 5 + dy, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2.2;
      }
      else
      {
        ctx.beginPath();
        ctx.arc(cx + ox + dx, cy - 5 + dy, contento ? 3.4 : 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    if (asustado)
    {
      // Boca que tiembla y gota de sudor
      ctx.beginPath();
      ctx.ellipse(cx, cy + 12, 4 + Math.sin(ahora * 0.04) * 0.6, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      const g = (ahora % 1400) / 1400;
      ctx.beginPath();
      ctx.moveTo(cx + 20, cy - 16 + g * 10);
      ctx.quadraticCurveTo(cx + 24, cy - 8 + g * 10, cx + 20, cy - 5 + g * 10);
      ctx.quadraticCurveTo(cx + 16, cy - 8 + g * 10, cx + 20, cy - 16 + g * 10);
      ctx.fillStyle = `rgba(70, 130, 190, ${0.8 * (1 - g * 0.6)})`;
      ctx.fill();
    }
    else if (errores === 2)
    { // preocupado
      trazo(cx - 6, cy + 12, cx + 6, cy + 12 + Math.sin(ahora * 0.006) * 1.2, 1, COLOR.tinta, 2.2, 71, 0.4);
    }
    else if (contento)
    { // alivio al acertar
      ctx.beginPath();
      ctx.arc(cx, cy + 4, 8, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }
    else
    { // tranquilo
      ctx.beginPath();
      ctx.arc(cx, cy + 5, 6.5, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    }
  }
}

// Pose animada del muñeco: devuelve los desplazamientos de cada parte del cuerpo
function poseMuneco()
{
  const t = ahora / 1000;
  const pose = {
    respira: Math.sin(t * 2.2) * 1.2, // el torso sube y baja un poco
    cabeza: Math.sin(t * 1.3) * 0.05, // la cabeza se inclina suave
    brazoIzq: Math.sin(t * 1.9) * 0.10,
    brazoDer: Math.sin(t * 1.9 + 1.4) * 0.10,
    piernaIzq: Math.sin(t * 1.6 + 0.5) * 0.07,
    piernaDer: Math.sin(t * 1.6 + 2.1) * 0.07,
    salto: 0
  };

  // Más asustado = tiembla más (con el último intento tiembla al máximo)
  if (!resultado && errores >= 3)
  {
    const ultima = errores >= FALLOS_DIBUJO ? 1.8 : 1;
    const tem = Math.sin(t * 38) * 0.6 * ultima;
    pose.cabeza += tem * 0.03;
    pose.brazoIzq = -0.35 + Math.sin(t * 14 * ultima) * 0.12 * ultima; // brazos levantados temblando
    pose.brazoDer = 0.35 - Math.sin(t * 14 * ultima + 1) * 0.12 * ultima;
    pose.piernaIzq += tem * 0.03;
    pose.piernaDer -= tem * 0.03;
  }
  else if (!resultado && errores === 2)
  {
    pose.brazoIzq -= 0.12;
    pose.brazoDer += 0.12;
  }

  // Reacción al fallar una letra: sacudida rápida de todo el cuerpo
  const pf = progreso(sacudidaPalabra, 600);
  if (pf < 1 && !resultado)
  {
    const k = (1 - pf);
    pose.cabeza += Math.sin(pf * 30) * 0.18 * k;
    pose.brazoIzq += Math.sin(pf * 26) * 0.35 * k;
    pose.brazoDer -= Math.sin(pf * 26) * 0.35 * k;
    pose.piernaIzq += Math.sin(pf * 22) * 0.2 * k;
    pose.piernaDer -= Math.sin(pf * 22) * 0.2 * k;
  }

  // Alivio al acertar una letra: pequeño saltito
  const pa = progreso(ultimoAcierto, 450);
  if (pa < 1 && !resultado) pose.salto = -Math.sin(pa * Math.PI) * 7;

  // Ganó: salta de alegría y mueve los brazos arriba
  if (resultado === 'gano')
  {
    const d = (ahora - tFin) / 1000;
    pose.salto = -Math.abs(Math.sin(d * 7)) * 14;
    pose.brazoIzq = -0.9 + Math.sin(d * 14) * 0.25;
    pose.brazoDer = 0.9 - Math.sin(d * 14) * 0.25;
    pose.piernaIzq = Math.sin(d * 14) * 0.18;
    pose.piernaDer = -Math.sin(d * 14) * 0.18;
    pose.cabeza = Math.sin(d * 7) * 0.12;
  }

  // Perdió: se ahorca; todo se afloja y cuelga sin fuerza
  if (resultado === 'perdio')
  {
    const d = Math.max(0, (ahora - tFin) / 1000);
    const flojo = 1 - Math.exp(-d * 3);
    pose.brazoIzq = 0.35 * flojo + Math.sin(d * 3) * 0.05 * (1 - flojo);
    pose.brazoDer = -0.35 * flojo - Math.sin(d * 3) * 0.05 * (1 - flojo);
    pose.piernaIzq = 0.12 * flojo + Math.sin(d * 2.4) * 0.06 * Math.exp(-d / 2.2);
    pose.piernaDer = -0.12 * flojo - Math.sin(d * 2.4 + 0.6) * 0.06 * Math.exp(-d / 2.2);
    pose.cabeza = 0.32 * flojo; // la cabeza cae de lado
    pose.respira = 0;
  }
  return pose;
}

// Dibuja un miembro como línea que rota alrededor de su articulación.
// Devuelve la punta del trazo (para que la mano con el lápiz la siga).
function miembro(x1, y1, x2, y2, giro, p, grosor, sem, vibra)
{
  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(giro);
  ctx.translate(-x1, -y1);
  trazo(x1, y1, x2, y2, p, COLOR.tinta, grosor, sem, vibra);
  ctx.restore();
  const c = Math.cos(giro),
    s = Math.sin(giro);
  const px = x1 + (x2 - x1) * p,
    py = y1 + (y2 - y1) * p;
  const dx = px - x1,
    dy = py - y1;
  return {
    x: x1 + dx * c - dy * s,
    y: y1 + dx * s + dy * c
  };
}

// ---------- Ropa del vaquero ----------
// Personaje propio: camisa verde azulada a cuadros, chaleco de cuero con flecos,
// pañuelo mostaza, pantalón gris, botas negras con espuelas y bigote.
const ROPA = {
  piel: '#f6cfa6',
  camisa: '#2f8f8a',
  cuadro: 'rgba(255, 255, 255, 0.26)',
  chaleco: '#7a4a26',
  flecos: '#5a3518',
  panuelo: '#e0a82e',
  cinturon: '#3e2614',
  hebilla: '#c9ced6',
  pantalon: '#66717f',
  bota: '#2b2321',
  espuela: '#b9bfc8',
  copa: '#b7814a',
  cinta: '#5b3a1e',
  ala: '#c99358',
  bigote: '#5a3518',
  forma: 'vaquero'
};

// Aplica el tema y el muñeco elegidos en la configuración. Los dibujos leen
// COLOR y ROPA en cada fotograma, así que el cambio se ve al instante.
function aplicarAspectoConfig()
{
  const t = TEMAS[CONFIG.tema] || TEMAS.oeste;
  ['papel', 'papelSombra', 'hoja', 'madera', 'maderaClara', 'cuerda', 'ficha', 'fichaBorde']
  .forEach(k =>
  {
    COLOR[k] = t[k];
  });
  const tintas = {
    ...TINTAS_BASE,
    ...(t.tintas ||
    {})
  };
  Object.keys(tintas).forEach(k =>
  {
    COLOR[k] = tintas[k];
  });
  if (!COLOR.titulo) COLOR.titulo = COLOR.madera;
  if (!COLOR.contorno) COLOR.contorno = COLOR.tinta;
  // Los colores de nivel se toman de las tintas del tema
  COLOR_NIVEL.corta = COLOR.verde;
  COLOR_NIVEL.mediana = COLOR.ocre;
  COLOR_NIVEL.larga = COLOR.rojo;
  const m = MUNECOS[CONFIG.muneco] || MUNECOS.vaquero;
  ['piel', 'camisa', 'chaleco', 'flecos', 'panuelo', 'cinturon', 'hebilla', 'pantalon', 'bota', 'espuela', 'copa', 'cinta', 'ala', 'bigote', 'forma']
  .forEach(k =>
  {
    ROPA[k] = m[k];
  });
  // Fondo de la página (fuera del canvas)
  const [claro, oscuro, base] = t.pagina;
  document.body.style.backgroundColor = base;
  document.body.style.backgroundImage =
    `repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.025) 0 2px, transparent 2px 6px), radial-gradient(ellipse at center, ${claro} 0%, ${oscuro} 100%)`;
}
aplicarAspectoConfig();

// Rellena la figura (Path2D) con un color y, encima, una cuadrícula de camisa
function rellenoCuadros(figura, color, x0, y0, x1, y1)
{
  ctx.fillStyle = color;
  ctx.fill(figura);
  ctx.save();
  ctx.clip(figura);
  ctx.strokeStyle = ROPA.cuadro;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 7)
  {
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y1);
  }
  for (let y = y0; y <= y1; y += 7)
  {
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
  }
  ctx.stroke();
  ctx.restore();
}

// Prendas exteriores del torso, una por personaje
function prendaVaquero(cx, top, cintura)
{
  // Chaleco de cuero: dos paneles abiertos al frente, con flecos
  [-1, 1].forEach(l =>
  {
    ctx.beginPath();
    ctx.moveTo(cx + l * 9, top + 3);
    ctx.quadraticCurveTo(cx + l * 19, top + 5, cx + l * 21, top + 14);
    ctx.lineTo(cx + l * 18, cintura - 12);
    ctx.lineTo(cx + l * 6, cintura - 14);
    ctx.quadraticCurveTo(cx + l * 4, top + 30, cx + l * 9, top + 3);
    ctx.closePath();
    ctx.fillStyle = ROPA.chaleco;
    ctx.fill();
    ctx.strokeStyle = COLOR.tinta;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Costura punteada
    ctx.save();
    ctx.setLineDash([2, 3]);
    ctx.strokeStyle = 'rgba(255, 230, 190, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + l * 10, top + 9);
    ctx.quadraticCurveTo(cx + l * 8, top + 34, cx + l * 9, cintura - 17);
    ctx.stroke();
    ctx.restore();
    // Flecos colgando del borde inferior
    ctx.strokeStyle = ROPA.flecos;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 5; i++)
    {
      const fx = cx + l * (7 + i * 2.6);
      const fy = cintura - 13.5 + i * 0.4;
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + l * 0.6, fy + 6);
    }
    ctx.stroke();
  });
}

// Sheriff: chaleco liso con botones y una estrella dorada en el pecho
function prendaSheriff(cx, top, cintura)
{
  [-1, 1].forEach(l =>
  {
    ctx.beginPath();
    ctx.moveTo(cx + l * 8, top + 3);
    ctx.quadraticCurveTo(cx + l * 19, top + 5, cx + l * 21, top + 14);
    ctx.lineTo(cx + l * 18, cintura - 9);
    ctx.lineTo(cx + l * 2, cintura - 9);
    ctx.lineTo(cx + l * 2, top + 14);
    ctx.closePath();
    ctx.fillStyle = ROPA.chaleco;
    ctx.fill();
    ctx.strokeStyle = COLOR.tinta;
    ctx.lineWidth = 2;
    ctx.stroke();
  });
  // Botones
  ctx.fillStyle = ROPA.hebilla;
  [0, 1, 2].forEach(i =>
  {
    ctx.beginPath();
    ctx.arc(cx + 5, top + 30 + i * 17, 1.7, 0, Math.PI * 2);
    ctx.fill();
  });
  // Estrella de sheriff
  ctx.beginPath();
  for (let i = 0; i < 10; i++)
  {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 ? 3.6 : 8.5;
    ctx.lineTo(cx - 11 + Math.cos(a) * rad, top + 26 + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = '#e3b94a';
  ctx.fill();
  ctx.strokeStyle = COLOR.tinta;
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

// Bandido: poncho con rayas que cae sobre los hombros y el pecho
function prendaBandido(cx, top, cintura)
{
  ctx.beginPath();
  ctx.moveTo(cx - 12, top + 1);
  ctx.quadraticCurveTo(cx, top + 6, cx + 12, top + 1);
  ctx.lineTo(cx + 24, top + 18);
  ctx.lineTo(cx + 20, cintura - 20);
  ctx.lineTo(cx, cintura - 14);
  ctx.lineTo(cx - 20, cintura - 20);
  ctx.lineTo(cx - 24, top + 18);
  ctx.closePath();
  ctx.fillStyle = ROPA.chaleco;
  ctx.fill();
  ctx.save();
  ctx.clip();
  const franjas = [ROPA.cinta, ROPA.hebilla, ROPA.cinta];
  franjas.forEach((col, i) =>
  {
    ctx.fillStyle = col;
    ctx.fillRect(cx - 26, top + 26 + i * 9, 52, 4);
  });
  ctx.restore();
  ctx.strokeStyle = COLOR.tinta;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Flecos del borde
  ctx.strokeStyle = ROPA.flecos;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = -3; i <= 3; i++)
  {
    const fx = cx + i * 5.5;
    const fy = cintura - 14 - Math.abs(i) * 1.9;
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx, fy + 5);
  }
  ctx.stroke();
}

// Granjero: peto con tirantes cruzados, bolsillo y botones
function prendaGranjero(cx, top, cintura)
{
  // Tirantes
  ctx.strokeStyle = COLOR.tinta;
  [-1, 1].forEach(l =>
  {
    ctx.beginPath();
    ctx.moveTo(cx + l * 11, top);
    ctx.lineTo(cx + l * 9, top + 24);
    ctx.lineWidth = 6.4;
    ctx.stroke();
    ctx.strokeStyle = ROPA.chaleco;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = COLOR.tinta;
  });
  // Peto
  ctx.beginPath();
  ctx.rect(cx - 14, top + 22, 28, cintura - top - 30);
  ctx.fillStyle = ROPA.chaleco;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.stroke();
  // Bolsillo
  ctx.beginPath();
  ctx.rect(cx - 7, top + 32, 14, 12);
  ctx.fillStyle = ROPA.flecos;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Botones de los tirantes
  ctx.fillStyle = ROPA.hebilla;
  [-1, 1].forEach(l =>
  {
    ctx.beginPath();
    ctx.arc(cx + l * 9, top + 25, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
}

// Torso: camisa, prenda exterior, pañuelo y cinturón. Se "dibuja" de arriba
// hacia abajo según p (0..1), como si el lápiz fuera rellenándolo.
function dibujarTorso(cx, top, cintura, p)
{
  const alto = cintura - top;
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - 40, top - 6, 80, (alto + 14) * p);
  ctx.clip();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Camisa
  const camisa = new Path2D();
  camisa.moveTo(cx - 8, top);
  camisa.quadraticCurveTo(cx - 19, top + 4, cx - 21, top + 14);
  camisa.lineTo(cx - 17, cintura);
  camisa.lineTo(cx + 17, cintura);
  camisa.lineTo(cx + 21, top + 14);
  camisa.quadraticCurveTo(cx + 19, top + 4, cx + 8, top);
  camisa.closePath();
  rellenoCuadros(camisa, ROPA.camisa, cx - 24, top, cx + 24, cintura);
  ctx.strokeStyle = COLOR.tinta;
  ctx.lineWidth = 2.6;
  ctx.stroke(camisa);

  // Prenda exterior: cambia según el personaje
  if (ROPA.forma === 'sheriff') prendaSheriff(cx, top, cintura);
  else if (ROPA.forma === 'bandido') prendaBandido(cx, top, cintura);
  else if (ROPA.forma === 'granjero') prendaGranjero(cx, top, cintura);
  else prendaVaquero(cx, top, cintura);

  // Cinturón con hebilla redonda plateada
  ctx.beginPath();
  ctx.rect(cx - 17.5, cintura - 8, 35, 8);
  ctx.fillStyle = ROPA.cinturon;
  ctx.fill();
  ctx.strokeStyle = COLOR.tinta;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cintura - 4, 6, 4.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = ROPA.hebilla;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx - 1.5, cintura - 5.5, 2, 1.2, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fill();

  // Pañuelo al cuello (triángulo con nudo)
  ctx.beginPath();
  ctx.moveTo(cx - 11, top + 1);
  ctx.quadraticCurveTo(cx, top + 5, cx + 11, top + 1);
  ctx.lineTo(cx + 1, top + 17);
  ctx.closePath();
  ctx.fillStyle = ROPA.panuelo;
  ctx.fill();
  ctx.strokeStyle = COLOR.tinta;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  [
    [-4, 5],
    [3, 6],
    [0, 11]
  ].forEach(([dx, dy]) =>
  {
    ctx.beginPath();
    ctx.arc(cx + dx, top + dy, 1.1, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

// Brazo o pierna con ropa: se traza desde la articulación según p y al terminar
// aparece la mano o la bota. Devuelve la punta del trazo (para el lápiz).
function extremidad(x1, y1, x2, y2, giro, p, tipo, sem)
{
  const brazo = tipo === 'brazo';
  const ancho = brazo ? 8.5 : 10.5;
  const lado = Math.sign(x2 - x1) || 1;
  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(giro);
  ctx.translate(-x1, -y1);
  // Contorno y relleno con la misma semilla para que coincidan
  // El pantalón termina dentro de la bota para que no asome bajo la suela
  const corte = brazo ? 1 : 0.86;
  const ex2 = x1 + (x2 - x1) * corte,
    ey2 = y1 + (y2 - y1) * corte;
  const pp = clamp01(p / corte);
  trazo(x1, y1, ex2, ey2, pp, COLOR.tinta, ancho + 3.6, sem, 0.6);
  trazo(x1, y1, ex2, ey2, pp, brazo ? ROPA.camisa : ROPA.pantalon, ancho, sem, 0.6);
  const fin = clamp01((p - 0.92) / 0.08);
  if (fin > 0)
  {
    ctx.globalAlpha *= fin;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    if (brazo)
    {
      // Puño de la camisa y mano
      const px = x2 - Math.cos(ang) * 3,
        py = y2 - Math.sin(ang) * 3;
      trazo(px - Math.sin(ang) * 5.5, py + Math.cos(ang) * 5.5, px + Math.sin(ang) * 5.5, py - Math.cos(ang) * 5.5,
        1, COLOR.tinta, 2, sem + 3, 0.2);
      ctx.beginPath();
      ctx.arc(x2 + Math.cos(ang) * 4, y2 + Math.sin(ang) * 4, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = ROPA.piel;
      ctx.fill();
      ctx.strokeStyle = COLOR.tinta;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    else
    {
      // Bota: caña sobre el final de la pierna y pie apuntando hacia afuera
      const bx = x1 + (x2 - x1) * 0.74,
        by = y1 + (y2 - y1) * 0.74;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 6.5 * lado, by); // lado del talón
      ctx.lineTo(bx + 6.5 * lado, by); // lado de la punta
      ctx.lineTo(x2 + 5 * lado, y2 - 3);
      ctx.quadraticCurveTo(x2 + 15 * lado, y2 - 3, x2 + 15 * lado, y2 + 2);
      ctx.lineTo(x2 - 6 * lado, y2 + 2);
      ctx.lineTo(x2 - 6 * lado, y2 - 4);
      ctx.closePath();
      ctx.fillStyle = ROPA.bota;
      ctx.fill();
      ctx.strokeStyle = COLOR.tinta;
      ctx.lineWidth = 2;
      ctx.stroke();
      // Borde superior de la caña
      trazo(bx - 7, by, bx + 7, by, 1, '#5d4a43', 2.2, sem + 5, 0.2);
      // Espuela en el talón
      const ex = x2 - 8 * lado,
        ey = y2 - 1;
      trazo(x2 - 6 * lado, ey, ex, ey, 1, ROPA.espuela, 1.6, sem + 7, 0.1);
      ctx.beginPath();
      ctx.arc(ex - 1.5 * lado, ey, 2.4, 0, Math.PI * 2);
      ctx.strokeStyle = ROPA.espuela;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  ctx.restore();
  const c = Math.cos(giro),
    s = Math.sin(giro);
  const dx = (x2 - x1) * p,
    dy = (y2 - y1) * p;
  return {
    x: x1 + dx * c - dy * s,
    y: y1 + dx * s + dy * c
  };
}

// Dibuja una parte del muñeco y devuelve dónde está la punta del lápiz
function dibujarParte(parte, p, pose)
{
  const cx = 270;
  const c = COLOR.tinta;
  const r = pose.respira;
  const o = pose.salto;
  switch (parte)
  {
    case 'cabeza':
    {
      const cy = 172 + pose.salto * 0.9;
      ctx.save();
      ctx.translate(cx, cy + 28); // gira desde el cuello
      ctx.rotate(pose.cabeza);
      ctx.translate(-cx, -(cy + 28));
      // Cara color piel (aparece a medida que se traza el contorno)
      ctx.save();
      ctx.globalAlpha *= p;
      ctx.beginPath();
      ctx.arc(cx, cy + r * 0.5, 28, 0, Math.PI * 2);
      ctx.fillStyle = ROPA.piel;
      ctx.fill();
      ctx.restore();
      circuloMano(cx, cy + r * 0.5, 28, p, c, 3.2, 3);
      if (p >= 1)
      {
        ctx.save();
        ctx.globalAlpha = progreso(tiempoEtapa[0] + DURACION_DIBUJO, 250);
        dibujarCara(cx, cy + r * 0.5);
        dibujarSombrero(cx, cy + r * 0.5, 28);
        ctx.restore();
      }
      ctx.restore();
      const a = -Math.PI / 2 + Math.PI * 2 * 1.04 * p;
      return {
        x: cx + Math.cos(a) * 28,
        y: cy + r * 0.5 + Math.sin(a) * 28
      };
    }
    case 'cuerpo':
      dibujarTorso(cx, 200 + o + r * 0.5, 320 + o, p);
      return {
        x: cx + 17, y: 200 + (320 - 200) * p + o
      };
    case 'brazoIzq':
      return extremidad(cx - 18, 216 + o + r * 0.5, cx - 46, 280 + o, pose.brazoIzq, p, 'brazo', 7);
    case 'brazoDer':
      return extremidad(cx + 18, 216 + o + r * 0.5, cx + 46, 280 + o, pose.brazoDer, p, 'brazo', 9);
      // Los pies acompañan al cuerpo (saltan con él y bajan al ahorcarse)
    case 'piernaIzq':
      return extremidad(cx - 9, 321 + o, cx - 34, 394 + o, pose.piernaIzq, p, 'pierna', 11);
    case 'piernaDer':
      return extremidad(cx + 9, 321 + o, cx + 34, 394 + o, pose.piernaDer, p, 'pierna', 13);
  }
  return null;
}

// ---------- Manos (estilo caricatura: piel clara y contorno naranja) ----------
const PIEL = '#fbd9bb',
  PIEL_SOMBRA = '#f1b98f',
  CONTORNO_MANO = '#d98a52';

function rellenarMano(sombra)
{
  ctx.fillStyle = sombra ? PIEL_SOMBRA : PIEL;
  ctx.fill();
  ctx.strokeStyle = CONTORNO_MANO;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

// Mano con el lápiz azul: la imagen (mano-lapiz.png) se dibuja con la punta del
// lápiz exactamente en (x, y). Si la imagen aún no cargó, no se dibuja nada.
const imgManoLapiz = new Image();
let imgManoLista = false;
imgManoLapiz.onload = () =>
{
  imgManoLista = true;
};
imgManoLapiz.src = 'mano-lapiz.png';
// Punta del lápiz dentro de la imagen (en píxeles de mano-lapiz.png)
const PUNTA_MANO = {
  x: 1,
  y: 17
};

function dibujarManoLapiz(x, y, escala = 1, inclina = 0)
{
  if (!imgManoLista) return;
  const w = imgManoLapiz.naturalWidth,
    h = imgManoLapiz.naturalHeight;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(inclina);
  ctx.scale(escala, escala);

  // Sombra suave de la mano sobre el papel (la imagen ya trae su propia sombra fina)
  ctx.globalAlpha *= 0.9;
  ctx.shadowColor = 'rgba(40,30,20,0.28)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 8;
  ctx.drawImage(imgManoLapiz, -PUNTA_MANO.x, -PUNTA_MANO.y, w, h);
  ctx.restore();
}

// Libreta de espiral con la mano que la sostiene (libreta.png). El papel de la
// imagen queda en el rectángulo LIBRETA_PAPEL del canvas; la imagen se dibuja a
// escala uniforme para no deformar la mano.
const imgLibreta = new Image();
let imgLibretaLista = false;
imgLibreta.onload = () =>
{
  imgLibretaLista = true;
};
imgLibreta.src = 'libreta.png';
// Esquina superior izquierda del papel dentro de libreta.png (píxeles de la imagen)
const LIBRETA_ORIGEN = {
  x: 136,
  y: 8
};
const LIBRETA_ESCALA = 0.56;
// Dónde cae esa esquina en el canvas
const LIBRETA_POS = {
  x: 100,
  y: 60
};

// Estado de la libreta ahora mismo: entrada desde la izquierda y respiración suave
function estadoLibreta()
{
  const entra = ease.outCubic(clamp01((ahora - inicioPartida) / 700));
  return {
    entra,
    x: LIBRETA_POS.x - (1 - entra) * 120,
    y: LIBRETA_POS.y + Math.sin(ahora * 0.0021) * 1.1 + (1 - entra) * 30
  };
}

// Lleva las coordenadas de la horca (el dibujo se pensó para una hoja en 100,52) al
// papel de la libreta, con su misma posición, respiración e inclinación
function aplicarSistemaLibreta()
{
  const e = estadoLibreta();
  ctx.translate(e.x, e.y);
  ctx.rotate(-0.012);
  // Las coordenadas de la horca se pensaron para una hoja de 290 x 470; se reduce al 86 %
  // y se centra en el papel (316 x 420) de la libreta
  ctx.translate(-27, -39);
  ctx.scale(0.86, 0.86);
}

// La libreta entra desde la izquierda al empezar la ronda y respira suavemente
function dibujarLibreta()
{
  return dibujarCuadroDesierto();
}

// Paisaje del desierto donde está la horca: cielo al atardecer, sol, mesetas,
// nubes que pasan, arena, cactus y una planta rodadora que cruza de vez en cuando.
// Ocupa el mismo lugar que tenía la libreta (papel de 316 x 420).
function dibujarCuadroDesierto()
{
  const e = estadoLibreta();
  const W = 316,
    H = 420,
    SUELO = 372; // altura del suelo (donde se apoya la horca)
  ctx.save();
  ctx.globalAlpha = clamp01(e.entra * 1.6);
  ctx.translate(e.x, e.y);
  ctx.rotate(-0.012);

  // Marco de madera con sombra
  ctx.shadowColor = 'rgba(40,30,20,0.4)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = COLOR.madera;
  ctx.fillRect(-10, -10, W + 20, H + 20);
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#3e2614';
  ctx.lineWidth = 2;
  ctx.strokeRect(-10, -10, W + 20, H + 20);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  // Cada tema tiene su propio paisaje detrás de la horca
  const escena = {
    noche: escenaNoche,
    bosque: escenaBosque,
    rosa: escenaAlgodon
  } [CONFIG.tema] || escenaDesierto;
  escena(W, H, SUELO);
  ctx.restore();
  ctx.restore();
}

function escenaDesierto(W, H, SUELO)
{
  // Cielo
  const cielo = ctx.createLinearGradient(0, 0, 0, SUELO);
  cielo.addColorStop(0, '#f2c58b');
  cielo.addColorStop(0.6, '#f8dfb4');
  cielo.addColorStop(1, '#fbecd0');
  ctx.fillStyle = cielo;
  ctx.fillRect(0, 0, W, SUELO);

  // Sol
  ctx.beginPath();
  ctx.arc(250, 70, 30, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(244, 170, 70, 0.55)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(250, 70, 22, 0, Math.PI * 2);
  ctx.fillStyle = '#f4b860';
  ctx.fill();

  // Nubes que pasan despacio
  const nube = (x, y, k) =>
  {
    ctx.fillStyle = 'rgba(255, 250, 238, 0.75)';
    ctx.beginPath();
    ctx.ellipse(x, y, 26 * k, 8 * k, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 14 * k, y - 5 * k, 14 * k, 8 * k, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  const dx = (ahora * 0.006) % (W + 120);
  nube(dx - 60, 46, 1);
  nube(((dx + 190) % (W + 120)) - 60, 104, 0.75);

  // Mesetas a lo lejos
  ctx.fillStyle = '#d99a6c';
  ctx.beginPath();
  ctx.moveTo(0, SUELO);
  ctx.lineTo(0, 300);
  ctx.lineTo(22, 296);
  ctx.lineTo(30, 262);
  ctx.lineTo(92, 262);
  ctx.lineTo(102, 300);
  ctx.lineTo(160, 306);
  ctx.lineTo(176, 282);
  ctx.lineTo(212, 282);
  ctx.lineTo(220, 302);
  ctx.lineTo(W, 296);
  ctx.lineTo(W, SUELO);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(160, 80, 50, 0.35)';
  ctx.fillRect(0, 318, W, SUELO - 318);

  // Arena
  const arena = ctx.createLinearGradient(0, SUELO - 40, 0, H);
  arena.addColorStop(0, '#e3b47a');
  arena.addColorStop(1, '#c98f55');
  ctx.fillStyle = arena;
  ctx.beginPath();
  ctx.moveTo(0, SUELO - 20);
  ctx.quadraticCurveTo(W * 0.4, SUELO - 34, W, SUELO - 16);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  // Piedritas
  ctx.fillStyle = 'rgba(120, 70, 35, 0.45)';
  [
    [30, 392],
    [120, 404],
    [210, 386],
    [280, 410],
    [70, 412]
  ].forEach(([x, y]) =>
  {
    ctx.beginPath();
    ctx.ellipse(x, y, 3, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Cactus a la derecha
  dibujarCactus(278, SUELO + 4, 1);
  dibujarCactus(30, SUELO - 8, 0.55);

  // Planta rodadora: cruza el suelo cada cierto tiempo
  const ciclo = 9000;
  const f = (ahora % ciclo) / ciclo;
  if (f < 0.45)
  {
    const tx = -20 + (f / 0.45) * (W + 40);
    const ty = SUELO + 26 - Math.abs(Math.sin(f * 40)) * 8;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(f * 30);
    ctx.strokeStyle = '#8c6a3c';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 7; i++)
    {
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 5 + (i % 3), (i * Math.PI) / 7, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// Cactus verde con brazos (base en x, y)
function dibujarCactus(x, y, k)
{
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.fillStyle = '#5f8a4a';
  ctx.strokeStyle = '#2f4a25';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  const forma = new Path2D();
  forma.roundRect(-8, -78, 16, 78, 8);
  forma.roundRect(-26, -54, 10, 30, 5);
  forma.roundRect(-26, -30, 22, 9, 4.5);
  forma.roundRect(16, -64, 10, 30, 5);
  forma.roundRect(4, -40, 22, 9, 4.5);
  ctx.fill(forma);
  ctx.stroke(forma);
  ctx.strokeStyle = 'rgba(30, 60, 25, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -72);
  ctx.lineTo(0, -4);
  ctx.stroke();
  ctx.restore();
}

function dibujarLibretaVieja()
{
  if (!imgLibretaLista) return;
  const e = estadoLibreta();
  const w = imgLibreta.naturalWidth,
    h = imgLibreta.naturalHeight;
  ctx.save();
  ctx.globalAlpha = clamp01(e.entra * 1.6);
  ctx.translate(e.x, e.y);
  ctx.rotate(-0.012);
  ctx.scale(LIBRETA_ESCALA, LIBRETA_ESCALA);
  // Sombra de la libreta sobre el cuaderno
  ctx.shadowColor = 'rgba(40,30,20,0.35)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 8;
  ctx.drawImage(imgLibreta, -LIBRETA_ORIGEN.x, -LIBRETA_ORIGEN.y, w, h);
  ctx.restore();
}

// La mano que escribe entra en arco desde abajo a la derecha, sigue la punta
// del trazo con pequeños vaivenes de escritura y se retira al terminar
const ESCALA_MANO = 0.55;

function dibujarManoDibujando()
{
  const ENTRADA = 300,
    SALIDA = 420;
  for (let i = 0; i < FALLOS_DIBUJO && i < errores; i++)
  {
    const dt = ahora - tiempoEtapa[i];
    if (dt < 0 || dt > DURACION_DIBUJO + SALIDA) continue;
    const entra = ease.outCubic(clamp01(dt / ENTRADA));
    const sale = ease.inCubic(clamp01((dt - DURACION_DIBUJO) / SALIDA));
    const visibilidad = entra * (1 - sale);
    const punta = puntaLapiz[i];
    if (!punta || visibilidad <= 0) continue;

    // Mientras escribe: vaivenes cortos (como rasgueando) y leve presión
    const escribiendo = clamp01(dt / ENTRADA) * (1 - clamp01((dt - DURACION_DIBUJO) / 120));
    const vaiven = Math.sin(dt * 0.045) * 1.8 * escribiendo;
    const roce = Math.cos(dt * 0.07) * 1.1 * escribiendo;

    // Arco de entrada y salida: viene de abajo a la derecha, curvándose
    const arcoIn = 1 - entra;
    const arcoOut = sale;
    const dx = arcoIn * 150 + arcoOut * 170;
    const dy = arcoIn * 130 + arcoOut * 150 - Math.sin(arcoIn * Math.PI) * 26 - Math.sin(arcoOut * Math.PI) * 20;

    // Se inclina un poco al llegar y al irse (muñeca que gira)
    const giro = arcoIn * 0.22 - arcoOut * 0.18 + Math.sin(dt * 0.012) * 0.015 * escribiendo;

    ctx.save();
    ctx.globalAlpha = clamp01(visibilidad * 1.6);
    dibujarManoLapiz(punta.x + dx + vaiven, punta.y + dy + roce, ESCALA_MANO, giro);
    ctx.restore();
  }
}

// Tablón de madera con veta
function tablon(x1, y1, x2, y2, p, grosor, sem)
{
  if (p <= 0) return;
  trazo(x1, y1, x2, y2, p, COLOR.madera, grosor, sem, 0.8);
  trazo(x1, y1, x2, y2, p, COLOR.maderaClara, grosor * 0.4, sem + 1, 0.8);
}

// Banquito de madera bajo los pies del muñeco. Aparece en la última vida (cuando
// ya está dibujado entero) y, si falla esa última vida, el banco se vuelca hacia
// un lado y el muñeco cae y queda ahorcado. Devuelve true si el muñeco está
// parado sobre él.
const BANCO_APARECE = 500; // ms que tarda en deslizarse bajo los pies
function dibujarBanco()
{
  if (errores < FALLOS_DIBUJO) return false;
  const tListo = tiempoEtapa[FALLOS_DIBUJO - 1] + DURACION_DIBUJO;
  const pa = progreso(tListo, BANCO_APARECE);
  if (pa <= 0) return false;

  // Al perder la última vida: se vuelca durante DURACION_AHORQUE_INICIO
  const pateado = resultado === 'perdio' && errores >= VIDAS;
  const pv = pateado ? progreso(tiempoAhorque, DURACION_AHORQUE_INICIO) : 0;

  ctx.save();
  ctx.globalAlpha *= clamp01(pa * 2);
  // Entra deslizándose desde la derecha
  ctx.translate((1 - ease.outBack(pa)) * 90, 0);
  if (pv > 0)
  {
    // Gira sobre su pata derecha hasta quedar tumbado y se aleja un poco
    const giro = ease.outBounce(pv);
    ctx.translate(302 + pv * 26, 478);
    ctx.rotate(giro * Math.PI / 2);
    ctx.translate(-302, -478);
  }
  const s = 31; // semilla del trazo (siempre igual para que no "tiemble")
  tablon(240, 466, 300, 466, 1, 5, s); // travesaño
  tablon(244, 404, 238, 478, 1, 6, s + 2); // pata izquierda
  tablon(296, 404, 302, 478, 1, 6, s + 4); // pata derecha
  tablon(230, 402, 310, 402, 1, 9, s + 6); // asiento
  ctx.restore();

  if (!pateado) return pa >= 1;
  return pv <= 0;
}

function dibujarHorca()
{
  dibujarLibreta();
  // Todo el dibujo (horca y muñeco) va sobre el papel de la libreta
  ctx.save();
  aplicarSistemaLibreta();

  // La estructura se dibuja al iniciar la partida
  const p = ease.outCubic(progreso(inicioPartida, 1400));
  tablon(124, 480, 304, 480, tramo(p, 0, 0.3), 9, 21); // base
  tablon(156, 480, 156, 92, tramo(p, 0.2, 0.55), 9, 23); // poste
  tablon(150, 92, 280, 92, tramo(p, 0.5, 0.78), 9, 25); // viga
  tablon(156, 150, 206, 92, tramo(p, 0.72, 0.9), 6, 27); // refuerzo

  // Sombra del muñeco en el suelo
  if (errores > 0)
  {
    ctx.beginPath();
    ctx.ellipse(270 + Math.sin(ahora * 0.0016) * 5, 472, 20 + errores * 4, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(40,30,20,0.18)';
    ctx.fill();
  }

  // Banquito de la última vida (se patea al perderla)
  const sobreBanco = dibujarBanco();

  // El muñeco se balancea colgado de la viga
  let ang = Math.sin(ahora * 0.0016) * 0.03;
  // Mientras la mano dibuja no se balancea, para que la punta coincida con el trazo;
  // parado en el banco tampoco se balancea (tiene los pies apoyados)
  if (dibujandoMuneco() || sobreBanco) ang = 0;
  let caida = 0; // cuánto se estira la cuerda al ahorcarse
  if (resultado === 'perdio')
  {
    const d = ahora - tFin;
    if (d > 0)
    {
      ang += Math.sin(d * 0.005) * 0.22 * Math.exp(-d / 2600);
      caida = ease.outBack(clamp01(d / 420)) * 16;
    }
    else
    {
      ang = 0;
    }
  }
  ctx.save();
  ctx.translate(270, 92);
  ctx.rotate(ang);
  ctx.translate(-270, -92);

  trazo(270, 92, 270, 144 + caida, tramo(p, 0.88, 1), COLOR.cuerda, 3, 29, 0.8); // cuerda
  // nudo
  if (p > 0.95)
  {
    ctx.beginPath();
    ctx.arc(270, 144 + caida, 3, 0, Math.PI * 2);
    ctx.fillStyle = COLOR.cuerda;
    ctx.fill();
  }

  // El muñeco cuelga más abajo cuando la cuerda se tensa al ahorcarse
  const pose = poseMuneco();
  pose.salto += caida;
  const puntas = [];
  // El muñeco se contornea con su propio color (de noche la tinta es clara)
  const tintaGuardada = COLOR.tinta;
  COLOR.tinta = COLOR.contorno;
  for (let i = 0; i < Math.min(errores, FALLOS_DIBUJO); i++)
  {
    const pp = clamp01((ahora - tiempoEtapa[i]) / DURACION_DIBUJO);
    // Cada parte se dibuja en su propio tramo; con varias partes en una etapa
    // se trazan a la vez y la mano sigue la primera.
    ETAPAS[i].forEach((parte, k) =>
    {
      const punta = dibujarParte(parte, pp, pose);
      if (k === 0) puntas[i] = punta;
    });
  }
  COLOR.tinta = tintaGuardada;
  // La punta se guarda en coordenadas de la hoja (con el balanceo ya aplicado)
  puntaLapiz = puntas.map(pt =>
  {
    if (!pt) return null;
    const c = Math.cos(ang),
      s = Math.sin(ang);
    const dx = pt.x - 270,
      dy = pt.y - 92;
    return {
      x: 270 + dx * c - dy * s,
      y: 92 + dx * s + dy * c
    };
  });
  ctx.restore();
  ctx.restore();

  dibujarVidas();
}

// La mano que escribe se dibuja al final, por encima de letras, teclado y globo,
// con la misma inclinación de la hoja para que la punta caiga sobre el trazo
function dibujarManoEncima()
{
  ctx.save();
  aplicarSistemaLibreta();
  dibujarManoDibujando();
  ctx.restore();
}

// Las vidas son rayitas de conteo: se tachan al fallar
function dibujarVidas()
{
  texto('Intentos', 112, 546, 24, COLOR.lapiz, FUENTE_MANO, 'left', 700);
  for (let i = 0; i < VIDAS; i++)
  {
    const x = 212 + i * 26;
    const y1 = 534,
      y2 = 560;
    trazo(x, y1, x + 1, y2, progreso(inicioPartida + 800 + i * 120, 300), COLOR.azul, 3, 80 + i, 1);
  }
  // Tachón diagonal sobre las rayas perdidas
  for (let i = 0; i < errores; i++)
  {
    const xi = 212 + (VIDAS - 1 - i) * 26;
    // las vidas se pierden de derecha a izquierda
    const pt = ease.outCubic(progreso(tacheTiempo[i], 300));
    trazo(xi - 9, 558, xi + 10, 536, pt, COLOR.rojo, 3, 90 + i, 1);
  }
}

// ---------- Panel derecho ----------
function dibujarTitulo()
{
  const pe = ease.outCubic(progreso(inicioPartida, 700));
  ctx.save();
  ctx.globalAlpha = pe;
  ctx.translate(598, 72 + (1 - pe) * -14);
  ctx.rotate(-0.012);
  texto('El Ahorcado', -16, 0, 34, COLOR.titulo, FUENTE_OESTE, 'center', 400);
  // subrayado a mano
  const w = 232;
  trazo(-w / 2, 34, w / 2, 31, tramo(pe, 0.3, 1), COLOR.rojo, 3, 101, 1.6);
  trazo(-w / 2 + 14, 41, w / 2 - 20, 39, tramo(pe, 0.5, 1), COLOR.rojo, 2, 103, 1.4);
  ctx.restore();
}

function dibujarBotonSonido()
{
  const b = botonSonido;
  b.hover += ((encima(b) ? 1 : 0) - b.hover) * 0.2;
  const cx = b.x + b.w / 2,
    cy = b.y + b.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.05);
  ctx.beginPath();
  ctx.arc(0, 0, 16 + b.hover * 1.5, 0, Math.PI * 2);
  ctx.fillStyle = b.hover > 0.3 ? COLOR.papelSombra : COLOR.ficha;
  ctx.fill();
  ctx.strokeStyle = COLOR.lapiz;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Altavoz dibujado a mano
  ctx.strokeStyle = COLOR.tinta;
  ctx.fillStyle = COLOR.tinta;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -3);
  ctx.lineTo(-4, -3);
  ctx.lineTo(1, -7);
  ctx.lineTo(1, 7);
  ctx.lineTo(-4, 3);
  ctx.lineTo(-8, 3);
  ctx.closePath();
  ctx.fill();
  if (sonidoActivo)
  {
    ctx.beginPath();
    ctx.arc(2, 0, 5, -0.9, 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(2, 0, 9, -0.9, 0.9);
    ctx.stroke();
  }
  else
  {
    trazo(5, -5, 12, 5, 1, COLOR.rojo, 2, 111, 0.3);
    trazo(12, -5, 5, 5, 1, COLOR.rojo, 2, 113, 0.3);
  }
  ctx.restore();
}

// ---------- Pantalla completa ----------
function enPantallaCompleta()
{
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}

function alternarPantallaCompleta()
{
  const d = document.documentElement;
  try
  {
    if (enPantallaCompleta())
    {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    }
    else
    {
      const pedir = d.requestFullscreen || d.webkitRequestFullscreen;
      const r = pedir && pedir.call(d);
      // En celular, ya en pantalla completa, se fija la orientación horizontal
      if (r && r.then) r.then(bloquearHorizontal, () => sonido('error'));
      else bloquearHorizontal();
    }
  }
  catch (err)
  {
    sonido('error');
  }
}
// Fija el juego en horizontal para que no gire al voltear el teléfono.
// Los navegadores solo lo permiten en pantalla completa o con el juego instalado como app
// (Safari de iPhone no lo permite nunca; ahí queda el aviso de "Gira tu celular").
function bloquearHorizontal()
{
  try
  {
    const o = screen.orientation;
    if (!o || !o.lock || !esPantallaTactil()) return;
    const p = o.lock('landscape');
    if (p && p.catch) p.catch(() => {});
  }
  catch (e) {}
}
// Instalado como app: se bloquea con el primer toque
function esAppInstalada()
{
  return !!(window.matchMedia && (window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: standalone)').matches));
}
document.addEventListener('click', function bloquearAlInicio()
{
  if (esAppInstalada()) bloquearHorizontal();
},
{
  once: true,
  capture: true
});
document.addEventListener('fullscreenchange', ajustarTamano);
document.addEventListener('webkitfullscreenchange', ajustarTamano);

// Botón redondo con cuatro esquinas: hacia fuera para ampliar, hacia dentro para salir
function dibujarBotonPantalla()
{
  const b = botonPantalla;
  b.hover += ((encima(b) ? 1 : 0) - b.hover) * 0.2;
  ctx.save();
  ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
  ctx.rotate(0.04);
  ctx.beginPath();
  ctx.arc(0, 0, 16 + b.hover * 1.5, 0, Math.PI * 2);
  ctx.fillStyle = b.hover > 0.3 ? COLOR.papelSombra : COLOR.ficha;
  ctx.fill();
  ctx.strokeStyle = COLOR.lapiz;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  const dentro = enPantallaCompleta();
  const a = 7,
    l = 4; // distancia de la esquina al centro y largo de cada brazo
  ctx.strokeStyle = COLOR.tinta;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1]
  ].forEach(([sx, sy]) =>
  {
    const x = sx * a,
      y = sy * a;
    // Hacia fuera: el vértice en la esquina. Hacia dentro: el vértice apunta al centro.
    const dx = dentro ? sx * l : -sx * l,
      dy = dentro ? sy * l : -sy * l;
    const vx = dentro ? x - sx * l : x,
      vy = dentro ? y - sy * l : y;
    ctx.beginPath();
    ctx.moveTo(vx + dx, vy);
    ctx.lineTo(vx, vy);
    ctx.lineTo(vx, vy + dy);
    ctx.stroke();
  });
  ctx.restore();
}

// Engranaje que abre la pantalla de configuración (config.js)
function dibujarBotonConfig()
{
  const b = botonConfig;
  b.hover += ((encima(b) ? 1 : 0) - b.hover) * 0.2;
  ctx.save();
  ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
  ctx.beginPath();
  ctx.arc(0, 0, 16 + b.hover * 1.5, 0, Math.PI * 2);
  ctx.fillStyle = b.hover > 0.3 ? COLOR.papelSombra : COLOR.ficha;
  ctx.fill();
  ctx.strokeStyle = COLOR.lapiz;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.rotate(b.hover * 0.6);
  ctx.fillStyle = COLOR.tinta;
  for (let i = 0; i < 8; i++)
  {
    ctx.save();
    ctx.rotate(i * Math.PI / 4);
    ctx.fillRect(-1.8, -10, 3.6, 4.5);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 6.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = b.hover > 0.3 ? COLOR.papelSombra : COLOR.ficha;
  ctx.fill();
  ctx.restore();
}

// Botones redondos de la esquina superior derecha (todas las pantallas)
function dibujarBotonesEsquina()
{
  dibujarBotonConfig();
  dibujarBotonPantalla();
  dibujarBotonSonido();
}

function dibujarInfo()
{
  const pe = ease.outCubic(progreso(inicioRonda, 500));
  ctx.save();
  ctx.globalAlpha = pe;

  // Línea de datos al estilo de apuntes
  texto(`Ronda ${ronda} de ${RONDAS}`, 440, 120, 22, COLOR.lapiz, FUENTE_TEXTO, 'left');
  texto(`${modo === 'revueltas' ? 'Revueltas' : 'Clásico'} · ${NOMBRE_NIVEL[nivel]}`, 840, 120, 22, COLOR_NIVEL[nivel], FUENTE_TEXTO, 'right');
  texto(`Aciertos ${puntos.ganadas}   Perdidas ${puntos.perdidas} (máx. ${MAX_PERDIDAS})${racha >= 2 ? `   Racha ${racha}` : ''}`, 440, 164, 20, COLOR.suave, FUENTE_TEXTO, 'left');

  // Barra de progreso: casillitas de lápiz, una por ronda
  const bx = 440,
    by = 146,
    tamC = 400 / RONDAS;
  for (let i = 0; i < RONDAS; i++)
  {
    const hecha = i < ronda - 1 || (i === ronda - 1 && resultado);
    const x = bx + i * tamC;
    ctx.strokeStyle = hecha ? COLOR.azul : hexA(COLOR.lapiz, 0.45);
    ctx.lineWidth = hecha ? 3 : 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 2, by + (ruido(i) - 0.5) * 1.2);
    ctx.lineTo(x + tamC - 3, by + (ruido(i + 40) - 0.5) * 1.2);
    ctx.stroke();
  }

  // Categoría, como si fuera un rótulo subrayado
  const cy = 196;
  texto('Categoría:', 560, cy, 26, COLOR.suave, FUENTE_MANO, 'right', 700);
  texto(categoria, 572, cy, 30, COLOR.azul, FUENTE_MANO, 'left', 700);
  ctx.font = `700 30px ${FUENTE_MANO}`;
  const wc = ctx.measureText(categoria).width;
  trazo(568, cy + 17, 576 + wc, cy + 16, 1, hexA(COLOR.azul, 0.6), 1.8, 121, 0.8);
  ctx.restore();
}

function dibujarPalabra()
{
  const
  {
    letras,
    tam,
    inicio
  } = geometriaPalabra();

  // Sacudida horizontal al fallar
  let dx = 0;
  const ps = progreso(sacudidaPalabra, 450);
  if (ps < 1) dx = Math.sin(ps * Math.PI * 7) * 7 * (1 - ps);

  letras.forEach((letra, i) =>
  {
    const pe = ease.outCubic(progreso(inicioRonda + 100 + i * 45, 400));
    const x = inicio + i * tam + tam / 2 + dx;
    const r = revelado[i];
    const visible = r && ahora >= r.t;
    let off = (1 - pe) * 14;
    if (!visible && !resultado)
    {
      // Las rayas vacías se mecen suavemente esperando su letra
      off += Math.sin(ahora * 0.004 - i * 0.7) * 1.6;
    }
    else if (resultado === 'gano')
    {
      // Al ganar, las letras hacen la ola
      off -= Math.max(0, Math.sin((ahora - tFin) * 0.009 - i * 0.6)) ** 2 * 12;
    }

    ctx.save();
    ctx.globalAlpha = clamp01(pe);

    // Raya donde va la letra
    const colorRaya = visible ? hexA(r.color, 0.85) : hexA(COLOR.tinta, 0.7);
    trazo(x - tam / 2 + 5, 262 + off, x + tam / 2 - 5, 262 + off + (ruido(i + 5) - 0.5) * 2, 1, colorRaya, 2.6, 140 + i, 1);

    if (visible)
    {
      const p = progreso(r.t, 420);
      // La letra se estampa: crece con rebote y deja chispas de tinta
      if (!r.chispa)
      {
        r.chispa = true;
        if (r.color === COLOR.tinta)
        {
          salpicar(x, 240, COLOR.ocre, 7, 2.4);
          salpicar(x, 240, COLOR.verde, 4, 1.6);
        }
      }
      const s = 0.3 + 0.7 * ease.outBack(p);
      ctx.save();
      ctx.translate(x, 238 + off + (1 - ease.outCubic(p)) * 8);
      ctx.rotate((ruido(i + 17) - 0.5) * 0.14 + (1 - p) * 0.4);
      ctx.scale(s, s);
      ctx.globalAlpha *= clamp01(p * 2);
      texto(letra, 0, 0, tam * 1.05, r.color, FUENTE_MANO, 'center', 700);
      ctx.restore();
    }
    ctx.restore();
  });
}

function dibujarTeclado()
{
  const bloqueado = !!(resultado || partidaTerminada);

  teclas.forEach((t, i) =>
  {
    const usada = usadas.has(t.letra);
    const activa = !usada && !bloqueado;
    t.hover += ((activa && encima(t) ? 1 : 0) - t.hover) * 0.3;

    // Las fichas caen desde arriba en cascada al empezar cada ronda
    const pe = ease.outBack(progreso(inicioRonda + 200 + (i % COLUMNAS) * 30 + Math.floor(i / COLUMNAS) * 60, 450));
    const pp = progreso(t.pulso, 260);
    const pa = progreso(t.pulso, 600); // animación más larga de acierto / fallo
    const hundida = usada ? 1 : 0;
    const ok = usada && palabra.includes(t.letra);

    let cx = t.x + t.w / 2;
    let cy = t.y + t.h / 2 - t.hover * 3 + hundida * 2 - (1 - pe) * 26;
    let giroExtra = activa ? Math.sin(ahora * 0.018 + i) * 0.05 * t.hover : 0;
    let escala = pp < 1 ? 1 - Math.sin(pp * Math.PI) * 0.1 : 1; // rebote al presionar
    if (pa < 1 && usada)
    {
      if (ok)
      {
        // Acierto: la ficha da un salto y crece un poco
        cy -= Math.sin(pa * Math.PI) * 12;
        escala = 1 + Math.sin(pa * Math.PI) * 0.18;
        giroExtra += Math.sin(pa * Math.PI * 2) * 0.12;
      }
      else
      {
        // Fallo: la ficha tiembla de lado a lado
        cx += Math.sin(pa * Math.PI * 8) * 6 * (1 - pa);
        giroExtra += Math.sin(pa * Math.PI * 8) * 0.08 * (1 - pa);
      }
    }

    ctx.save();
    ctx.globalAlpha = clamp01(pe) * (bloqueado && !usada ? 0.55 : 1);
    ctx.translate(cx, cy);
    ctx.rotate(t.giro + giroExtra);
    ctx.scale(escala, escala);

    const x0 = -t.w / 2,
      y0 = -t.h / 2;

    // Resplandor verde detrás de la ficha acertada
    if (ok && pa < 1)
    {
      ctx.save();
      ctx.globalAlpha *= 0.5 * (1 - pa);
      ctx.fillStyle = COLOR.verde;
      ctx.beginPath();
      ctx.roundRect(x0 - 5 * pa - 2, y0 - 5 * pa - 2, t.w + 10 * pa + 4, t.h + 10 * pa + 4, 8);
      ctx.fill();
      ctx.restore();
    }

    // Sombra de la ficha
    if (!usada)
    {
      ctx.fillStyle = 'rgba(70,50,20,0.22)';
      ctx.beginPath();
      ctx.roundRect(x0 + 1, y0 + 4, t.w, t.h, 5);
      ctx.fill();
    }

    // Ficha de cartulina
    ctx.beginPath();
    ctx.roundRect(x0, y0, t.w, t.h, 5);
    ctx.fillStyle = usada ? COLOR.papelSombra : (t.hover > 0.1 ? COLOR.claro : COLOR.ficha);
    ctx.fill();
    ctx.strokeStyle = usada ? 'rgba(120,105,70,0.5)' : COLOR.fichaBorde;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (usada)
    {
      texto(t.letra, 0, 1, 26, hexA(COLOR.tinta, 0.35), FUENTE_MANO, 'center', 700);
      if (ok)
      {
        // Círculo verde alrededor de la letra acertada
        circuloMano(0, 0, 16, ease.outCubic(pp), COLOR.verde, 2.4, i + 200);
      }
      else
      {
        // Tachón rojo sobre la letra fallada
        trazo(-14, 12, 14, -12, ease.outCubic(pp), COLOR.rojo, 3, i + 300, 1);
        trazo(-12, -12, 13, 13, tramo(ease.outCubic(pp), 0.4, 1), COLOR.rojo, 2.4, i + 400, 1);
      }
    }
    else
    {
      texto(t.letra, 0, 1, 28, COLOR.tinta, FUENTE_MANO, 'center', 700);
    }
    ctx.restore();
  });
}

function dibujarHistorial()
{
  // En revueltas no se muestran las letras desordenadas (no dan pista)
  if (modo === 'revueltas') return;
  // Letras correctas e incorrectas, como anotaciones al margen
  const correctas = [...usadas].filter(l => palabra.includes(l));
  const incorrectas = [...usadas].filter(l => !palabra.includes(l));
  const fila = (etiqueta, lista, y, color) =>
  {
    texto(etiqueta, 440, y, 22, COLOR.suave, FUENTE_MANO, 'left', 700);
    if (lista.length === 0)
    {
      texto('-', 566, y, 22, hexA(COLOR.lapiz, 0.4), FUENTE_TEXTO, 'left');
      return;
    }
    lista.forEach((l, i) =>
    {
      const tecla = teclas.find(t => t.letra === l);
      const p = ease.outCubic(progreso(tecla.pulso + 150, 300));
      ctx.save();
      ctx.globalAlpha = p;
      ctx.translate(570 + i * 24, y + (1 - p) * 6);
      ctx.rotate((ruido(i + y) - 0.5) * 0.2);
      texto(l, 0, 0, 26, color, FUENTE_MANO, 'center', 700);
      ctx.restore();
    });
  };
  fila('Correctas:', correctas, 478, COLOR.verde);
  fila('Incorrectas:', incorrectas, 504, COLOR.rojo);
}

// Revueltas: fichas con las letras desordenadas; se tachan al irse usando
function dibujarRevueltas()
{
  const gastada = revuelta.map(l => usadas.has(l));
  texto('Revueltas:', 440, 482, 22, COLOR.suave, FUENTE_MANO, 'left', 700);
  const n = revuelta.length;
  const paso = Math.min(30, 300 / n),
    tam = Math.min(30, paso * 1.15);
  revuelta.forEach((l, i) =>
  {
    const p = ease.outCubic(progreso(inicioRonda + 300 + i * 60, 400));
    const x = 552 + i * paso + paso / 2;
    ctx.save();
    ctx.globalAlpha = p * (gastada[i] ? 0.35 : 1);
    ctx.translate(x, 482 + (1 - p) * 8 + Math.sin(ahora * 0.003 + i) * (gastada[i] ? 0 : 1.5));
    ctx.rotate((ruido(i + 70) - 0.5) * 0.35);
    texto(l, 0, 0, tam, gastada[i] ? COLOR.suave : COLOR.ocre, FUENTE_MANO, 'center', 700);
    if (gastada[i]) trazo(-tam * 0.35, tam * 0.1, tam * 0.35, -tam * 0.1, 1, COLOR.verde, 2, i + 500, 0.6);
    ctx.restore();
  });
  texto('Elige las letras en cualquier orden', 440, 508, 18, hexA(COLOR.lapiz, 0.7), FUENTE_TEXTO, 'left');
}

function dibujarBoton(b, ox = 0, oy = 0, principal = false)
{
  b.hover += ((encima(b) ? 1 : 0) - b.hover) * 0.25;
  const x = b.x - ox,
    y = b.y - oy;
  ctx.save();
  ctx.translate(x + b.w / 2, y + b.h / 2 - b.hover * 2);
  ctx.rotate(principal ? -0.015 + Math.sin(ahora * 0.02) * 0.012 * b.hover : 0.01);
  // El botón principal "respira" para llamar la atención
  if (principal)
  {
    const r = 1 + Math.sin(ahora * 0.004) * 0.018 + b.hover * 0.03;
    ctx.scale(r, r);
  }
  const x0 = -b.w / 2,
    y0 = -b.h / 2;

  // Sombra tipo recorte de papel
  ctx.fillStyle = 'rgba(60,40,10,0.28)';
  ctx.beginPath();
  ctx.roundRect(x0 + 2, y0 + 4, b.w, b.h, 4);
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(x0, y0, b.w, b.h, 4);
  ctx.fillStyle = principal ? (b.hover > 0.3 ? '#c9473f' : COLOR.rojo) : (b.hover > 0.3 ? COLOR.claro : COLOR.ficha);
  ctx.fill();
  ctx.strokeStyle = principal ? '#7d241e' : COLOR.lapiz;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Destello que cruza el botón principal cada pocos segundos
  if (principal)
  {
    const ciclo = (ahora % 3400) / 900;
    if (ciclo < 1)
    {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x0, y0, b.w, b.h, 4);
      ctx.clip();
      const bx = x0 - 60 + ciclo * (b.w + 120);
      const g = ctx.createLinearGradient(bx - 30, 0, bx + 30, 0);
      g.addColorStop(0, 'rgba(255,240,210,0)');
      g.addColorStop(0.5, 'rgba(255,240,210,0.45)');
      g.addColorStop(1, 'rgba(255,240,210,0)');
      ctx.fillStyle = g;
      ctx.transform(1, 0, -0.4, 1, 0, 0);
      ctx.fillRect(bx - 30, y0, 60 + b.h, b.h);
      ctx.restore();
    }
  }

  // El texto se achica si no cabe en el botón (con flecha, se deja sitio para ella)
  const colorTexto = principal ? '#fff7ea' : COLOR.tinta;
  const FLECHA = b.flecha ? 26 : 0;
  let tam = principal ? 28 : 24;
  ctx.font = `700 ${tam}px ${FUENTE_MANO}`;
  let anchoTexto = ctx.measureText(b.texto).width;
  if (anchoTexto > b.w - 16 - FLECHA)
  {
    tam = Math.max(14, Math.floor(tam * (b.w - 16 - FLECHA) / anchoTexto));
    ctx.font = `700 ${tam}px ${FUENTE_MANO}`;
    anchoTexto = ctx.measureText(b.texto).width;
  }
  if (b.flecha)
  {
    // Texto + flecha ▶ que se mueve un poquito invitando a pulsar
    const x0t = -(anchoTexto + FLECHA) / 2;
    texto(b.texto, x0t + anchoTexto / 2, 2, tam, colorTexto, FUENTE_MANO, 'center', 700);
    const fx = x0t + anchoTexto + 10 + Math.sin(ahora * 0.008) * 2 + b.hover * 3;
    ctx.beginPath();
    ctx.moveTo(fx, -9);
    ctx.lineTo(fx + 15, 1);
    ctx.lineTo(fx, 11);
    ctx.closePath();
    ctx.fillStyle = colorTexto;
    ctx.fill();
  }
  else
  {
    texto(b.texto, 0, 2, tam, colorTexto, FUENTE_MANO, 'center', 700);
  }
  ctx.restore();
}

// Botón con dibujo + palabra debajo (para que un niño lo entienda sin leer).
// b.icono: 'casa' | 'repetir' | 'categorias'; b.color: color propio del botón.
function dibujarBotonIcono(b, ox = 0, oy = 0)
{
  b.hover += ((encima(b) ? 1 : 0) - b.hover) * 0.25;
  ctx.save();
  ctx.translate(b.x - ox + b.w / 2, b.y - oy + b.h / 2 - b.hover * 3);
  ctx.rotate(0.01);
  const s = 1 + b.hover * 0.05;
  ctx.scale(s, s);
  const x0 = -b.w / 2,
    y0 = -b.h / 2;

  // Sombra, fondo claro teñido del color del botón y borde grueso del mismo color
  ctx.fillStyle = 'rgba(60,40,10,0.28)';
  ctx.beginPath();
  ctx.roundRect(x0 + 2, y0 + 4, b.w, b.h, 10);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x0, y0, b.w, b.h, 10);
  ctx.fillStyle = COLOR.ficha;
  ctx.fill();
  ctx.fillStyle = hexA(b.color, 0.14 + 0.16 * b.hover);
  ctx.fill();
  ctx.strokeStyle = b.color;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Dibujo arriba
  const iy = -b.h / 2 + 17;
  ctx.save();
  ctx.translate(0, iy);
  ctx.strokeStyle = b.color;
  ctx.fillStyle = b.color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  dibujarIcono(b.icono);
  ctx.restore();

  // Palabra abajo
  let tam = 17;
  ctx.font = `700 ${tam}px ${FUENTE_MANO}`;
  const an = ctx.measureText(b.texto).width;
  if (an > b.w - 8) tam = Math.max(12, Math.floor(tam * (b.w - 8) / an));
  texto(b.texto, 0, b.h / 2 - 11, tam, COLOR.tinta, FUENTE_MANO, 'center', 700);
  ctx.restore();
}

// Dibujos de los botones, centrados en (0,0) y de unos 22 px
function dibujarIcono(icono)
{
  if (icono === 'casa')
  {
    // Tejado, paredes y puerta
    ctx.beginPath();
    ctx.moveTo(-12, -1);
    ctx.lineTo(0, -11);
    ctx.lineTo(12, -1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -3);
    ctx.lineTo(-8, 10);
    ctx.lineTo(8, 10);
    ctx.lineTo(8, -3);
    ctx.stroke();
    ctx.fillRect(-2.5, 3, 5, 7);
  }
  else if (icono === 'repetir')
  {
    // Flecha que da la vuelta
    const r = 9,
      a0 = -Math.PI * 0.35,
      a1 = Math.PI * 1.3;
    ctx.beginPath();
    ctx.arc(0, 0, r, a0, a1);
    ctx.stroke();
    // Punta de flecha al final del arco, en la dirección del giro
    const ex = Math.cos(a1) * r,
      ey = Math.sin(a1) * r;
    const tx = -Math.sin(a1),
      ty = Math.cos(a1); // tangente
    const nx = Math.cos(a1),
      ny = Math.sin(a1); // hacia fuera
    ctx.beginPath();
    ctx.moveTo(ex + tx * 7, ey + ty * 7);
    ctx.lineTo(ex + nx * 5, ey + ny * 5);
    ctx.lineTo(ex - nx * 5, ey - ny * 5);
    ctx.closePath();
    ctx.fill();
  }
  else if (icono === 'categorias')
  {
    // Cuatro cuadritos de colores (cada uno es un tema)
    const colores = [COLOR.rojo, COLOR.azul, COLOR.verde, COLOR.ocre];
    colores.forEach((c, i) =>
    {
      const x = (i % 2) * 12 - 11,
        y = Math.floor(i / 2) * 12 - 11;
      ctx.beginPath();
      ctx.roundRect(x, y, 10, 10, 2.5);
      ctx.fillStyle = c;
      ctx.fill();
    });
  }
}

// Botón de comodín: tres estrellitas que se apagan al usarlas
function dibujarBotonComodin()
{
  const b = botonComodin;
  const bloqueado = !!(resultado || partidaTerminada) || comodines <= 0;
  b.hover += ((!bloqueado && encima(b) ? 1 : 0) - b.hover) * 0.25;
  const pulso = progreso(tiempoComodin, 450);

  ctx.save();
  ctx.translate(b.x + b.w / 2, b.y + b.h / 2 - b.hover * 2);
  ctx.rotate(-0.012);
  const s = pulso < 1 ? 1 + Math.sin(pulso * Math.PI) * 0.1 : 1;
  ctx.scale(s, s);
  ctx.globalAlpha = comodines <= 0 ? 0.5 : 1;
  const x0 = -b.w / 2,
    y0 = -b.h / 2;

  ctx.fillStyle = 'rgba(60,40,10,0.28)';
  ctx.beginPath();
  ctx.roundRect(x0 + 2, y0 + 4, b.w, b.h, 4);
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(x0, y0, b.w, b.h, 4);
  ctx.fillStyle = bloqueado ? COLOR.papelSombra : (b.hover > 0.3 ? COLOR.claroAzul : COLOR.azulSuave);
  ctx.fill();
  ctx.strokeStyle = COLOR.azul;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  texto('Comodín', -24, 2, 22, COLOR.tinta, FUENTE_MANO, 'center', 700);
  // Estrellitas: llenas = disponibles (si hay más de 3 por premios, se juntan)
  const estrellas = Math.max(COMODINES_INICIALES, comodines);
  const paso = estrellas > 3 ? 13 : 18,
    radio = estrellas > 3 ? 6 : 7;
  for (let i = 0; i < estrellas; i++)
  {
    const llena = i < comodines;
    ctx.save();
    ctx.translate((estrellas > 3 ? 20 : 32) + i * paso, 1);
    ctx.scale(radio / 7, radio / 7);
    ctx.beginPath();
    for (let k = 0; k < 10; k++)
    {
      const a = -Math.PI / 2 + k * Math.PI / 5;
      const r = k % 2 === 0 ? 7 : 3;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = COLOR.ocre;
    ctx.strokeStyle = llena ? '#8a6414' : hexA(COLOR.lapiz, 0.45);
    ctx.lineWidth = 1.3;
    if (llena) ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function dibujarModal()
{
  if (!modalVisible()) return;
  const p = progreso(modalInicio, 600);
  const final = partidaTerminada;
  const gano = resultado === 'gano';

  // Fondo oscurecido
  ctx.fillStyle = `rgba(30,20,10,${0.55 * ease.outCubic(p)})`;
  ctx.fillRect(0, 0, ANCHO, ALTO);

  const fin = resultadoPartida;
  const sig = final && fin !== 'perdio' ? etapaSiguiente() : null;
  const color = final ?
    (fin === 'perdio' ? COLOR.rojo : fin === 'perfecto' ? COLOR.verde : COLOR.ocre) :
    gano ? COLOR.verde : COLOR.rojo;
  const titulo = final ?
    (fin === 'perdio' ? '¡Perdiste!' : fin === 'perfecto' ? '¡Felicidades!' : '¡Etapa superada!') :
    gano ? '¡Muy bien!' : 'Perdiste';

  // Al final la hoja es más alta para que quepa la tabla de jugadores
  const CX = ANCHO / 2,
    CY = final ? 300 : 310;
  const H = final ? 235 : 150; // media altura de la hoja
  const tablero = final ? tablaJugadores() : [];
  const victoria = final ? fin !== 'perdio' : gano;

  // Al ganar, rayos de sol giran detrás de la hoja
  if (victoria && typeof dibujarRayos === 'function') dibujarRayos(CX, CY, p, final ? COLOR.ocre : '#f3d27a');

  ctx.save();
  if (victoria)
  {
    // La hoja aparece de golpe con un rebote elástico
    const pv = progreso(modalInicio, 800);
    ctx.translate(CX, CY);
    const s = 0.55 + 0.45 * ease.outElastic(pv);
    ctx.scale(s, s);
    ctx.rotate((1 - ease.outCubic(pv)) * 0.15 - 0.012);
  }
  else
  {
    // Al perder, la hoja cae desde arriba, rebota y queda balanceándose como un cartel colgado
    const pc = progreso(modalInicio, 900);
    ctx.translate(CX, CY - (1 - ease.outBounce(pc)) * 340);
    const vaiven = Math.sin((ahora - modalInicio) * 0.0035) * 0.025 * (0.35 + 0.65 * Math.exp(-(ahora - modalInicio) / 2500));
    ctx.rotate(vaiven - 0.012);
  }
  ctx.globalAlpha = clamp01(p * 2);

  // Hoja arrancada de cuaderno
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  const W = 250; // media anchura de la hoja
  ctx.fillStyle = COLOR.hoja;
  ctx.fillRect(-W, -H, W * 2, H * 2);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Renglones de la hoja
  ctx.strokeStyle = COLOR.renglon;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = -H + 40; y < H; y += 28)
  {
    ctx.moveTo(-W, y + 0.5);
    ctx.lineTo(W, y + 0.5);
  }
  ctx.stroke();
  ctx.strokeStyle = COLOR.margen;
  ctx.beginPath();
  ctx.moveTo(-W + 44.5, -H);
  ctx.lineTo(-W + 44.5, H);
  ctx.stroke();

  // Borde roto arriba (espiral arrancada)
  ctx.fillStyle = COLOR.hoja;
  for (let i = 0; i < 30; i++)
  {
    ctx.beginPath();
    ctx.arc(-W + 10 + i * 19.6, -H, 4, 0, Math.PI, false);
    ctx.fill();
  }

  const yTitulo = -H + 58;
  if (typeof textoLetras === 'function')
  {
    // Ganar: las letras saltan en ola; perder: tiemblan de miedo
    textoLetras(titulo, 0, yTitulo, 38, color, FUENTE_OESTE, 400, modalInicio + 150,
      victoria ?
      {
        onda: 7
      } :
      {
        tiembla: 1.2,
        caida: 60
      });
  }
  else
  {
    texto(titulo, 0, yTitulo, 38, color, FUENTE_OESTE, 'center', 400);
  }
  trazo(-120, yTitulo + 30, 120, yTitulo + 27, tramo(p, 0.3, 1), hexA(color, 0.7), 2.4, 160, 1.4);

  if (final)
  {
    // El resumen va justo debajo del título (la hoja final es más alta)
    ctx.save();
    ctx.translate(0, yTitulo + 92); // primera línea a 62 px del título
    let linea1, linea2;
    if (fin === 'perdio')
    {
      linea1 = `Fallaste ${puntos.perdidas} rondas (máximo ${MAX_PERDIDAS})`;
      linea2 = '¡No te rindas, inténtalo otra vez!';
    }
    else if (fin === 'perfecto')
    {
      linea1 = `¡${RONDAS} de ${RONDAS}! ¡Eres un crack!`;
      linea2 = sig ? `Siguiente: ${textoEtapa(sig)}` : '¡Eres el campeón del ahorcado!';
    }
    else
    {
      linea1 = `Adivinaste ${puntos.ganadas} de ${RONDAS} palabras`;
      linea2 = sig ? `Siguiente: ${textoEtapa(sig)}` : '¡Completaste todas las etapas!';
    }
    texto(linea1, 0, -30, 30, COLOR.tinta, FUENTE_MANO, 'center', 700);
    texto(linea2, 0, 4, 22, COLOR.suave, FUENTE_TEXTO, 'center');
    // Estrellitas: una por palabra adivinada
    for (let i = 0; i < RONDAS; i++)
    {
      const llena = i < puntos.ganadas;
      const pe = ease.outBack(tramo(p, 0.3 + i * 0.1, 0.6 + i * 0.1));
      ctx.save();
      ctx.translate((i - (RONDAS - 1) / 2) * 34, 38);
      ctx.scale(pe * 1.6, pe * 1.6);
      ctx.rotate(fin === 'perfecto' ? Math.sin(ahora * 0.004 + i) * 0.2 : 0);
      ctx.beginPath();
      for (let k = 0; k < 10; k++)
      {
        const a = -Math.PI / 2 + k * Math.PI / 5;
        const r = k % 2 === 0 ? 7 : 3;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = COLOR.ocre;
      ctx.strokeStyle = llena ? '#8a6414' : hexA(COLOR.lapiz, 0.45);
      ctx.lineWidth = 1;
      if (llena) ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    dibujarTablaJugadores(tablero, -10);
  }
  else if (gano || palabraMostrada)
  {
    ctx.font = `700 30px ${FUENTE_MANO}`;
    const pre = 'La palabra era: ';
    const wPre = ctx.measureText(pre).width;
    const wPal = ctx.measureText(palabra).width;
    const x0 = -(wPre + wPal) / 2;
    texto(pre, x0, -22, 30, COLOR.tinta, FUENTE_MANO, 'left', 700);
    texto(palabra, x0 + wPre, -22, 30, color, FUENTE_MANO, 'left', 700);
    trazo(x0 + wPre, -5, x0 + wPre + wPal, -7, 1, hexA(color, 0.7), 2, 170, 1);
  }
  else
  {
    // Perdió la ronda: la palabra solo se ve si pulsa el botón
    dibujarBoton(botonMostrar, CX, CY);
  }
  if (!final)
  {
    texto(`Ronda ${ronda} de ${RONDAS}${gano && racha >= 2 ? `  -  racha de ${racha}` : ''}`, 0, 22, 24, COLOR.suave, FUENTE_TEXTO, 'center');
  }

  botonModal.texto = final ?
    (fin === 'perdio' ? 'Reintentar' : sig ? 'Siguiente etapa' : 'Volver al menú') :
    (ronda >= RONDAS || puntos.perdidas > MAX_PERDIDAS) ? 'Ver resultados' : 'Siguiente ronda';
  botonModal.y = botonModalSalir.y = botonModalRepetir.y = CY + H - 94;
  dibujarBotonIcono(botonModalSalir, CX, CY);
  if (!final) dibujarBotonIcono(botonModalRepetir, CX, CY); // al final ya no hay ronda que repetir
  dibujarBoton(botonModal, CX, CY, true);

  const ap = 0.6 + 0.25 * Math.sin(ahora * 0.004);
  texto(final ? 'Esc = inicio  ·  Enter = seguir' : 'Esc = inicio  ·  R = repetir  ·  Enter = seguir', 0, H - 16, 18, hexA(COLOR.lapiz, ap), FUENTE_TEXTO, 'center');
  ctx.restore();
}

// Tabla de jugadores del modal final (como en los juegos): puesto, nombre,
// partidas jugadas y total de palabras descubiertas. Muestra los 5 mejores y,
// si el jugador actual no está entre ellos, ocupa el último renglón.
function dibujarTablaJugadores(lista, y0)
{
  const MAX = 5;
  let filas = lista.slice(0, MAX).map((j, i) => (
  {
    ...j,
    puesto: i + 1
  }));
  const mio = lista.findIndex(j => j.nombre === usuario);
  if (mio >= MAX) filas[MAX - 1] = {
    ...lista[mio],
    puesto: mio + 1
  };

  texto('Tabla de jugadores', 0, y0, 26, COLOR.tinta, FUENTE_MANO, 'center', 700);
  const yCab = y0 + 26;
  texto('#', -168, yCab, 18, COLOR.suave, FUENTE_TEXTO, 'center');
  texto('Jugador', -140, yCab, 18, COLOR.suave, FUENTE_TEXTO, 'left');
  texto('Partidas', 100, yCab, 18, COLOR.suave, FUENTE_TEXTO, 'right');
  texto('Palabras', 205, yCab, 18, COLOR.suave, FUENTE_TEXTO, 'right');
  trazo(-200, yCab + 12, 210, yCab + 11, 1, hexA(COLOR.lapiz, 0.35), 1.2, 175, 0.6);

  if (filas.length === 0)
  {
    texto('Todavía no hay partidas', 0, yCab + 40, 20, COLOR.suave, FUENTE_TEXTO, 'center');
    return;
  }
  const MEDALLA = [COLOR.ocre, '#8f96a3', '#b0703a'];
  filas.forEach((j, i) =>
  {
    const y = yCab + 32 + i * 21;
    const esYo = j.nombre === usuario;
    if (esYo)
    {
      ctx.fillStyle = hexA(COLOR.ocre, 0.22);
      ctx.fillRect(-205, y - 11, 418, 22);
    }
    const col = esYo ? COLOR.rojo : COLOR.tinta;
    texto(String(j.puesto), -168, y, 22, j.puesto <= 3 ? MEDALLA[j.puesto - 1] : COLOR.suave, FUENTE_MANO, 'center', 700);
    texto(j.nombre, -140, y, 22, col, FUENTE_MANO, 'left', 700);
    texto(String(j.partidas), 100, y, 22, col, FUENTE_MANO, 'right', 700);
    texto(String(j.palabras), 205, y, 22, col, FUENTE_MANO, 'right', 700);
  });
}

function dibujarParticulas()
{
  ctx.save();
  particulas.forEach(p =>
  {
    const a = 1 - p.vida / p.max;
    if (p.tipo === 'papel')
    {
      ctx.globalAlpha = Math.min(1, a * 2);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const w = p.tam * Math.abs(Math.cos(p.rot * 1.7));
      ctx.fillStyle = p.color;
      ctx.fillRect(-w / 2, -p.tam / 4, w, p.tam / 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 0.6;
      ctx.strokeRect(-w / 2, -p.tam / 4, w, p.tam / 2);
      ctx.restore();
    }
    else
    {
      ctx.globalAlpha = a * 0.8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.tam * (0.5 + a * 0.5), 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
  });
  ctx.restore();
}

function dibujarFlotantes()
{
  flotantes.forEach(f =>
  {
    const p = clamp01((ahora - f.t) / 1400);
    ctx.save();
    ctx.globalAlpha = 1 - p * p;
    ctx.translate(f.x, f.y - 30 * ease.outCubic(p));
    ctx.rotate(f.giro);
    texto(f.txt, 0, 0, f.tam, f.color, FUENTE_MANO, 'center', 700);
    ctx.restore();
  });
}

// Globo de diálogo del muñeco: pide cuidado al fallar y se alegra al acertar
const DURACION_DIALOGO = 2600;

function dibujarDialogoMuneco()
{
  const dt = ahora - dialogo.t;
  if (!dialogo.txt || dt < 0 || dt > DURACION_DIALOGO) return;
  const entra = ease.outBack(clamp01(dt / 260));
  const sale = clamp01((dt - (DURACION_DIALOGO - 350)) / 350);
  const esError = dialogo.tipo === 'error';
  const color = esError ? COLOR.rojo : COLOR.verde;

  // Se agita cuando suplica y rebota cuando está contento
  const agita = esError ? Math.sin(dt * 0.05) * 2.2 * (1 - clamp01(dt / 900)) : 0;
  const bota = esError ? 0 : -Math.abs(Math.sin(dt * 0.012)) * 5 * (1 - clamp01(dt / 1200));

  // Dos líneas si la frase es larga
  const palabras = dialogo.txt.split(' ');
  let lineas = [dialogo.txt];
  if (dialogo.txt.length > 20)
  {
    const mitad = Math.ceil(palabras.length / 2);
    lineas = [palabras.slice(0, mitad).join(' '), palabras.slice(mitad).join(' ')];
  }
  const tam = 22;
  ctx.font = `700 ${tam}px ${FUENTE_MANO}`;
  const ancho = Math.max(...lineas.map(l => ctx.measureText(l).width)) + 30;
  const alto = lineas.length * 26 + 14;

  ctx.save();
  // Junto a la cabeza del muñeco, a la derecha de la hoja
  ctx.translate(430 + agita, 178 + bota);
  ctx.scale(entra, entra);
  ctx.globalAlpha = (1 - sale) * clamp01(entra);
  ctx.rotate(esError ? -0.03 : 0.03);

  ctx.shadowColor = 'rgba(60,40,10,0.25)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = COLOR.claro;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(0, -alto / 2, ancho, alto, 12);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.stroke();
  // Cola del globo apuntando hacia la cabeza (a la izquierda)
  ctx.beginPath();
  ctx.moveTo(1, -6);
  ctx.lineTo(-20, 6);
  ctx.lineTo(1, 10);
  ctx.closePath();
  ctx.fillStyle = COLOR.claro;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLOR.claro;
  ctx.fillRect(0, -4, 4, 16);

  lineas.forEach((l, i) =>
  {
    texto(l, ancho / 2, (i - (lineas.length - 1) / 2) * 26, tam, color, FUENTE_MANO, 'center', 700);
  });
  ctx.restore();
}

// ================================
//   PANTALLA DE INTRODUCCIÓN
// ================================
const ICONO_CATEGORIA = {
  'Animales': 'huella',
  'Frutas': 'fruta',
  'Países': 'mundo',
  'Tecnología': 'chip',
  'Deportes': 'balon',
  'Colores y Comida': 'plato',
  'Profesiones': 'maletin',
  'Cuerpo Humano': 'corazon',
  'Ciudades': 'edificio',
  'Naturaleza': 'hoja'
};

// Iconos sencillos dibujados con trazo a mano
function iconoCategoria(tipo, x, y, color)
{
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (tipo === 'huella')
  {
    ctx.beginPath();
    ctx.ellipse(0, 4, 6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    [
      [-8, -4],
      [-3, -9],
      [3, -9],
      [8, -4]
    ].forEach(([dx, dy]) =>
    {
      ctx.beginPath();
      ctx.arc(dx, dy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  else if (tipo === 'fruta')
  {
    ctx.beginPath();
    ctx.arc(0, 2, 8, 0, Math.PI * 2);
    ctx.stroke();
    trazo(0, -6, 3, -11, 1, color, 2, 501, 0.3);
    ctx.beginPath();
    ctx.ellipse(6, -9, 4, 2, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  else if (tipo === 'mundo')
  {
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 4, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    trazo(-9, 0, 9, 0, 1, color, 1.6, 502, 0.2);
  }
  else if (tipo === 'chip')
  {
    ctx.strokeRect(-6, -6, 12, 12);
    for (let i = -1; i <= 1; i++)
    {
      trazo(i * 4, -6, i * 4, -10, 1, color, 1.6, 510 + i, 0.1);
      trazo(i * 4, 6, i * 4, 10, 1, color, 1.6, 520 + i, 0.1);
      trazo(-6, i * 4, -10, i * 4, 1, color, 1.6, 530 + i, 0.1);
      trazo(6, i * 4, 10, i * 4, 1, color, 1.6, 540 + i, 0.1);
    }
  }
  else if (tipo === 'balon')
  {
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    trazo(0, -9, 0, -3.5, 1, color, 1.6, 550, 0.1);
    trazo(8.5, -2.5, 3, -1, 1, color, 1.6, 551, 0.1);
    trazo(-8.5, -2.5, -3, -1, 1, color, 1.6, 552, 0.1);
  }
  else if (tipo === 'plato')
  {
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    trazo(-13, -8, -13, 8, 1, color, 1.6, 553, 0.1);
  }
  else if (tipo === 'maletin')
  {
    ctx.strokeRect(-9, -4, 18, 12);
    ctx.beginPath();
    ctx.moveTo(-3.5, -4);
    ctx.lineTo(-3.5, -8);
    ctx.lineTo(3.5, -8);
    ctx.lineTo(3.5, -4);
    ctx.stroke();
    trazo(-9, 1, 9, 1, 1, color, 1.4, 554, 0.1);
  }
  else if (tipo === 'corazon')
  {
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-13, -1, -8, -10, 0, -4);
    ctx.bezierCurveTo(8, -10, 13, -1, 0, 8);
    ctx.stroke();
  }
  else if (tipo === 'edificio')
  {
    ctx.strokeRect(-8, -9, 9, 18);
    ctx.strokeRect(1, -3, 8, 12);
    [
      [-6, -6],
      [-3, -6],
      [-6, -2],
      [-3, -2],
      [3, 0],
      [6, 0],
      [3, 4],
      [6, 4]
    ].forEach(([dx, dy]) =>
    {
      ctx.fillRect(dx - 0.8, dy - 0.8, 1.6, 1.6);
    });
  }
  else if (tipo === 'hoja')
  {
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.bezierCurveTo(-10, -4, 0, -10, 9, -9);
    ctx.bezierCurveTo(10, 0, 3, 9, -8, 8);
    ctx.stroke();
    trazo(-8, 8, 3, -3, 1, color, 1.6, 555, 0.1);
  }
  ctx.restore();
}

// Muñeco pequeño y animado que saluda en el menú
function dibujarMunecoMenu(cx, cy, globo = 'izq')
{
  const t = ahora / 1000;
  const p = ease.outCubic(progreso(inicioMenu + 300, 900));
  ctx.save();
  ctx.globalAlpha = p;
  ctx.translate(cx, cy + (1 - p) * 20);
  ctx.rotate(Math.sin(t * 1.4) * 0.04);
  const tintaGuardada = COLOR.tinta;
  COLOR.tinta = COLOR.contorno;
  const c = COLOR.tinta;
  const salto = -Math.abs(Math.sin(t * 2.4)) * 5;
  // cuerda
  trazo(0, -64, 0, -41 + salto, 1, COLOR.cuerda, 2.6, 601, 0.6);

  // El mismo vaquero del juego, en pequeño: se reutilizan sus piezas
  // (coordenadas del muñeco grande, con la cabeza en 270,172), reducido para que
  // ocupe lo mismo que el muñeco anterior (de la cuerda a los pies)
  const k = 0.42;
  ctx.save();
  ctx.translate(0, -29 + salto);
  ctx.scale(k, k);
  ctx.translate(-270, -172);
  const cxG = 270,
    cyG = 172;
  // Brazo que saluda y brazo suelto, piernas con un pasito
  const saludo = Math.sin(t * 6) * 0.35;
  const paso = Math.sin(t * 2.4) * 0.06;
  dibujarTorso(cxG, 200, 320, 1);
  extremidad(cxG - 18, 216, cxG - 46, 280, 0.12, 1, 'brazo', 606);
  extremidad(cxG + 18, 216, cxG + 46, 280, -2.3 + saludo, 1, 'brazo', 605);
  extremidad(cxG - 9, 321, cxG - 34, 394, paso, 1, 'pierna', 607);
  extremidad(cxG + 9, 321, cxG + 34, 394, -paso, 1, 'pierna', 608);
  // Cabeza color piel
  ctx.beginPath();
  ctx.arc(cxG, cyG, 28, 0, Math.PI * 2);
  ctx.fillStyle = ROPA.piel;
  ctx.fill();
  circuloMano(cxG, cyG, 28, 1, c, 3.6, 602);
  // Cara contenta que parpadea
  ctx.fillStyle = c;
  ctx.strokeStyle = c;
  ctx.lineWidth = 3;
  const parpadeo = (ahora % 3000) < 120;
  [-9, 9].forEach(ox =>
  {
    if (parpadeo)
    {
      trazo(cxG + ox - 4, cyG - 5, cxG + ox + 4, cyG - 5, 1, c, 2.6, 603, 0.1);
    }
    else
    {
      ctx.beginPath();
      ctx.arc(cxG + ox, cyG - 5, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.beginPath();
  ctx.arc(cxG, cyG + 5, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  dibujarBigote(cxG, cyG + 1);
  dibujarSombrero(cxG, cyG, 28);
  ctx.restore();
  ctx.restore();
  COLOR.tinta = tintaGuardada;

  // Globo de diálogo que aparece de vez en cuando con una frase distinta.
  // globo = 'izq' (arriba a la izquierda) o 'arriba' (sobre la cabeza, sin salirse del canvas;
  // se usa en el menú, donde a la izquierda están los botones)
  const FRASES = globo === 'arriba' ?
    ['¡Howdy, vaquero!', '¡Yiijaa!', '¡Ensilla tu caballo!', '¿Un duelo de palabras?', '¡A cabalgar!', '¡Que no te agarre el sheriff!'] :
    ['¡Howdy, forastero!', '¡Yiijaa!', '¿Un duelo de palabras?', '¡Ensilla tu caballo!', 'No me cuelgues, compadre', '¡Este pueblo es tuyo!'];
  const ciclo = 4200;
  const n = Math.floor((ahora - inicioMenu) / ciclo);
  const f = ((ahora - inicioMenu) % ciclo) / ciclo;
  if (ahora - inicioMenu > 1400 && f < 0.62)
  {
    const ap = ease.outBack(tramo(f, 0, 0.12)) * (1 - tramo(f, 0.54, 0.62));
    const frase = FRASES[n % FRASES.length];
    ctx.font = `700 22px ${FUENTE_MANO}`;
    const w = ctx.measureText(frase).width + 26;
    let bx = cx - 64,
      by = cy - 78,
      colaX = w / 2 - 22;
    if (globo === 'arriba')
    {
      bx = Math.min(cx, ANCHO - 6 - w / 2);
      by = cy - 104;
      colaX = Math.max(-w / 2 + 16, Math.min(w / 2 - 16, cx - bx));
    }
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(ap, ap);
    ctx.rotate(-0.05);
    ctx.fillStyle = COLOR.claro;
    ctx.strokeStyle = COLOR.lapiz;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -18, w, 34, 12);
    ctx.fill();
    ctx.stroke();
    // colita del globo
    ctx.beginPath();
    ctx.moveTo(colaX, 15);
    ctx.lineTo(colaX + (globo === 'arriba' ? 0 : 14), 30);
    ctx.lineTo(colaX - 14, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLOR.claro;
    ctx.fillRect(colaX - 13, 13, 26, 4);
    texto(frase, 0, 0, 22, COLOR.tinta, FUENTE_MANO, 'center', 700);
    ctx.restore();
  }
}

// ---------- Animaciones extra del menú ----------

// Garabatos que se dibujan solos en los márgenes del cuaderno y se borran en bucle
const GARABATOS = [
{
  tipo: 'craneo',
  x: 52,
  y: 150,
  t0: 0.0,
  ciclo: 7000,
  color: '#6e5a46'
},
{
  tipo: 'herradura',
  x: 56,
  y: 400,
  t0: 1.6,
  ciclo: 8000,
  color: COLOR.madera
},
{
  tipo: 'espuela',
  x: 842,
  y: 120,
  t0: 0.8,
  ciclo: 7500,
  color: '#5d636e'
},
{
  tipo: 'cactus',
  x: 848,
  y: 300,
  t0: 2.4,
  ciclo: 8500,
  color: COLOR.verde
},
{
  tipo: 'bota',
  x: 846,
  y: 520,
  t0: 3.2,
  ciclo: 7200,
  color: COLOR.madera
},
{
  tipo: 'lazo',
  x: 54,
  y: 540,
  t0: 4.0,
  ciclo: 7800,
  color: COLOR.cuerda
}];

// Devuelve los puntos del garabato (de 0 a 1 en el trazado).
// Un null en la lista levanta el lápiz (empieza un trazo nuevo).
function puntosGarabato(tipo)
{
  const pts = [];
  if (tipo === 'craneo')
  {
    // Cráneo de vaca: cuernos, cabeza que se angosta hacia el hocico, ojos y fosas
    pts.push([-24, -20], [-20, -12], [-10, -9], [10, -9], [20, -12], [24, -20],
      [22, -9], [12, -4], [8, 8], [6, 16], [-6, 16], [-8, 8], [-12, -4], [-22, -9], [-24, -20]);
    pts.push(null, [-9, 0], [-6, -3], [-3, 0], [-6, 3], [-9, 0]);
    pts.push(null, [9, 0], [6, -3], [3, 0], [6, 3], [9, 0]);
    pts.push(null, [-3, 11], [-2, 13]);
    pts.push(null, [3, 11], [2, 13]);
  }
  else if (tipo === 'espuela')
  {
    // Espuela: banda del talón, vástago y rueda con picos
    pts.push([-20, -12], [-20, -2], [-14, 5], [-2, 5], [4, 0], [12, 0]);
    pts.push(null);
    for (let i = 0; i <= 16; i++)
    {
      const a = (i / 16) * Math.PI * 2;
      const r = i % 2 === 0 ? 9 : 3.5;
      pts.push([17 + Math.cos(a) * r, Math.sin(a) * r]);
    }
  }
  else if (tipo === 'bota')
  {
    // Bota vaquera con tacón y costura
    pts.push([-7, -20], [6, -20], [5, 4], [16, 7], [20, 12], [19, 15], [-4, 15], [-4, 18], [-10, 18], [-10, 8], [-7, -20]);
    pts.push(null, [-7, -14], [6, -14]);
    pts.push(null, [-6, -4], [0, -8], [5, -4]);
  }
  else if (tipo === 'estrella')
  {
    const orden = [0, 2, 4, 1, 3, 0];
    orden.forEach(k =>
    {
      const a = -Math.PI / 2 + k * Math.PI * 2 / 5;
      pts.push([Math.cos(a) * 15, Math.sin(a) * 15]);
    });
  }
  else if (tipo === 'espiral')
  {
    for (let i = 0; i <= 36; i++)
    {
      const a = i * 0.45,
        r = 2 + i * 0.42;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }
  else if (tipo === 'flecha')
  {
    pts.push([-22, 8], [-8, -6], [6, 6], [20, -10]);
    pts.push([20, -10], [10, -10]);
    pts.push([20, -10], [18, 0]);
  }
  else if (tipo === 'corazon')
  {
    for (let i = 0; i <= 28; i++)
    {
      const a = (i / 28) * Math.PI * 2;
      pts.push([16 * Math.pow(Math.sin(a), 3) * 0.95,
        -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 0.95
      ]);
    }
  }
  else if (tipo === 'herradura')
  {
    // U abierta hacia arriba con las puntas un poco hacia afuera
    // Herradura: anillo con la abertura arriba y dos trazos para el grosor
    const desde = -Math.PI / 2 + 0.55,
      hasta = Math.PI * 1.5 - 0.55;
    for (let i = 0; i <= 26; i++)
    {
      const a = desde + (i / 26) * (hasta - desde);
      pts.push([Math.cos(a) * 15, Math.sin(a) * 16]);
    }
    for (let i = 26; i >= 0; i--)
    {
      const a = desde + (i / 26) * (hasta - desde);
      pts.push([Math.cos(a) * 9, Math.sin(a) * 10]);
    }
    pts.push(pts[0]);
  }
  else if (tipo === 'cactus')
  {
    pts.push([-4, 20], [-4, -16], [0, -20], [4, -16], [4, 20]);
    pts.push([4, 2], [12, 2], [12, -10], [15, -12], [17, -10], [17, 4], [4, 8]);
    pts.push([-4, 10], [-14, 8], [-14, -4], [-11, -6], [-9, -4], [-9, 4], [-4, 4]);
  }
  else if (tipo === 'lazo')
  {
    // Lazo de vaquero: lazada ovalada y la cuerda que cuelga
    for (let i = 0; i <= 26; i++)
    {
      const a = (i / 26) * Math.PI * 2;
      pts.push([Math.cos(a) * 14, Math.sin(a) * 7 - 8]);
    }
    pts.push([10, -2], [6, 8], [10, 16], [4, 22]);
  }
  else if (tipo === 'rayo')
  {
    pts.push([-4, -18], [-10, 2], [0, 2], [-6, 20], [12, -4], [2, -4], [8, -18], [-4, -18]);
  }
  return pts;
}

function dibujarGarabatos()
{
  if (!CONFIG.fondoAnimado) return;
  GARABATOS.forEach((g, gi) =>
  {
    const fase = ((ahora - inicioMenu) - g.t0 * 1000) / g.ciclo;
    if (fase < 0) return;
    const f = fase - Math.floor(fase); // 0..1 dentro del ciclo
    const dibuja = tramo(f, 0.0, 0.35); // se dibuja
    const borra = tramo(f, 0.8, 1.0); // se desvanece
    if (dibuja <= 0) return;

    const pts = puntosGarabato(g.tipo);
    const total = pts.length - 1;
    const hasta = dibuja * total;
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(((gi * 37) % 9 - 4) * 0.05 + Math.sin(ahora * 0.001 + gi) * 0.04);
    ctx.globalAlpha = (1 - borra) * 0.8;
    ctx.strokeStyle = g.color;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i <= Math.floor(hasta); i++)
    {
      if (!pts[i]) continue; // null = levantar el lápiz
      if (i === 0 || !pts[i - 1]) ctx.moveTo(pts[i][0], pts[i][1]);
      else ctx.lineTo(pts[i][0], pts[i][1]);
    }
    const resto = hasta - Math.floor(hasta);
    const k = Math.floor(hasta);
    if (k < total && pts[k] && pts[k + 1])
    {
      ctx.lineTo(pts[k][0] + (pts[k + 1][0] - pts[k][0]) * resto,
        pts[k][1] + (pts[k + 1][1] - pts[k][1]) * resto);
    }
    ctx.stroke();
    ctx.restore();
  });
}

// Letras sueltas que suben y bailan despacio por el fondo, como garabatos de clase
const LETRAS_FLOTANTES = Array.from(
{
  length: 14
}, (_, i) => (
{
  letra: 'AHORCADOXPLMNZ' [i],
  x: 120 + ruido(i * 3 + 1) * 660,
  fase: ruido(i * 5 + 2) * 10,
  vel: 0.018 + ruido(i * 7 + 3) * 0.022,
  tam: 26 + ruido(i * 11 + 4) * 26,
  giro: (ruido(i * 13 + 5) - 0.5) * 0.7
}));

function dibujarLetrasFlotantes()
{
  if (!CONFIG.fondoAnimado) return;
  ctx.save();
  LETRAS_FLOTANTES.forEach((l, i) =>
  {
    const ciclo = ((ahora * l.vel * 0.001) + l.fase) % 1;
    const y = ALTO + 30 - ciclo * (ALTO + 60);
    const x = l.x + Math.sin(ahora * 0.0012 + l.fase * 5) * 18;
    const alfa = Math.sin(ciclo * Math.PI) * 0.16;
    ctx.globalAlpha = alfa;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(l.giro + Math.sin(ahora * 0.001 + i) * 0.2);
    texto(l.letra, 0, 0, l.tam, i % 3 === 0 ? COLOR.rojo : COLOR.azul, FUENTE_MANO, 'center', 700);
    ctx.restore();
  });
  ctx.restore();
}

// Título: cada letra cae con rebote y luego se mece como si fuera escrita a mano
function dibujarTituloAnimado(cx, cy, tam)
{
  const frase = 'El Ahorcado';
  tam = Math.round(tam * 0.72); // la letra del Oeste es más ancha
  ctx.font = `400 ${tam}px ${FUENTE_OESTE}`;
  const anchos = [...frase].map(l => ctx.measureText(l).width);
  const total = anchos.reduce((a, b) => a + b, 0);
  let x = cx - total / 2;
  [...frase].forEach((l, i) =>
  {
    const entrada = progreso(inicioMenu + 150 + i * 70, 700);
    const caida = (1 - ease.outBack(entrada)) * -70;
    const mece = Math.sin(ahora * 0.003 + i * 0.7) * 2.2 * entrada;
    const brillo = Math.max(0, Math.sin(ahora * 0.0021 - i * 0.55));
    ctx.save();
    ctx.globalAlpha = clamp01(entrada * 2);
    ctx.translate(x + anchos[i] / 2, cy + caida + mece);
    ctx.rotate(Math.sin(ahora * 0.002 + i) * 0.035 * entrada + (1 - entrada) * 0.5);
    texto(l, 0, 0, tam, brillo > 0.93 ? COLOR.rojo : COLOR.titulo, FUENTE_OESTE, 'center', 400);
    ctx.restore();
    x += anchos[i];
  });
}

// Lápiz que sube y baja dibujando el subrayado del título, y lo vuelve a escribir en bucle
function dibujarLapizSubrayado(cx, y)
{
  // Ciclo largo: la mano pasa rápido (~2,6 s) y el subrayado se queda visible el resto
  const ciclo = 10400;
  const f = ((ahora - inicioMenu - 900) % ciclo) / ciclo;
  if (ahora - inicioMenu < 900) return;
  const p1 = ease.outCubic(tramo(f, 0.0, 0.15));
  const p2 = ease.outCubic(tramo(f, 0.15, 0.25));
  const alfa = 1 - tramo(f, 0.92, 1);
  ctx.save();
  ctx.globalAlpha = alfa;
  trazo(cx - 150, y + 40, cx + 150, y + 37, p1, COLOR.rojo, 3.2, 801, 1.6);
  trazo(cx + 120, y + 48, cx - 120, y + 46, p2, COLOR.rojo, 2, 803, 1.4);
  ctx.restore();

  // La mano con el lápiz acompaña el trazo mientras se dibuja. Se guarda dónde está para
  // dibujarla al final del menú, por encima de las letras y los botones
  const activo = f < 0.25;
  manoMenu = null;
  if (activo)
  {
    let px, py;
    if (f < 0.15)
    {
      px = cx - 150 + 300 * p1;
      py = y + 40 - 3 * p1;
    }
    else
    {
      px = cx + 120 - 240 * p2;
      py = y + 48 - 2 * p2;
    }
    const sale = ease.outCubic(tramo(f, 0.22, 0.25));
    manoMenu = {
      x: px + sale * 40,
      y: py - sale * 30,
      alfa: 1 - sale
    };
  }
}

// Posición de la mano del menú (en las coordenadas del título); null si no está en pantalla
let manoMenu = null;

// Planta rodadora que cruza el fondo rebotando de vez en cuando
function dibujarPapelitoVolando()
{
  if (!CONFIG.fondoAnimado) return;
  const ciclo = 9000;
  const f = ((ahora - inicioMenu) % ciclo) / ciclo;
  if (f > 0.5) return;
  const p = f / 0.5;
  const x = -30 + p * (ANCHO + 60);
  const y = 566 - Math.abs(Math.sin(p * Math.PI * 5)) * 26;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(p * 22);
  ctx.strokeStyle = 'rgba(140, 106, 60, 0.85)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 7; i++)
  {
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 7 + (i % 3) * 1.5, (i * Math.PI) / 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// Herraduritas que aparecen y se apagan alrededor del botón de jugar
function dibujarDestellosJugar()
{
  const cx = botonJugar.x + botonJugar.w / 2,
    cy = botonJugar.y + botonJugar.h / 2;
  for (let i = 0; i < 6; i++)
  {
    const f = ((ahora * 0.0007) + i / 6) % 1;
    const a = i * 1.1 + Math.floor(((ahora * 0.0007) + i / 6)) * 0.9;
    const rx = 150 + (i % 2) * 14,
      ry = 46 + (i % 3) * 6;
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
    const r = Math.sin(f * Math.PI) * 6;
    if (r <= 0.3) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(f * 1.5);
    // Herradurita (abertura hacia arriba)
    ctx.strokeStyle = i % 2 ? COLOR.ocre : COLOR.madera;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI / 2 + 0.6, Math.PI * 1.5 - 0.6, false);
    ctx.stroke();
    ctx.restore();
  }
}

function dibujarBotonMenu(b, seleccionado, color, titulo, detalle)
{
  b.hover += ((encima(b) ? 1 : 0) - b.hover) * 0.25;
  ctx.save();
  ctx.translate(b.x + b.w / 2, b.y + b.h / 2 - b.hover * 2 - (seleccionado ? 2 : 0));
  ctx.rotate(((b.x * 7) % 5 - 2) * 0.004);
  const x0 = -b.w / 2,
    y0 = -b.h / 2;

  ctx.fillStyle = 'rgba(60,40,10,0.25)';
  ctx.beginPath();
  ctx.roundRect(x0 + 2, y0 + 4, b.w, b.h, 6);
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(x0, y0, b.w, b.h, 6);
  // Base opaca primero: si el tinte fuera translúcido, la sombra de abajo lo pondría gris
  ctx.fillStyle = b.hover > 0.3 ? COLOR.claro : COLOR.ficha;
  ctx.fill();
  if (seleccionado)
  {
    ctx.fillStyle = hexA(color, b.hover > 0.3 ? 0.2 : 0.14);
    ctx.fill();
  }
  ctx.strokeStyle = seleccionado ? color : COLOR.fichaBorde;
  ctx.lineWidth = seleccionado ? 2.4 : 1.5;
  ctx.stroke();

  if (detalle)
  {
    texto(titulo, 0, -12, 34, seleccionado ? color : COLOR.tinta, FUENTE_MANO, 'center', 700);
    texto(detalle, 0, 18, 18, COLOR.suave, FUENTE_TEXTO, 'center');
  }
  ctx.restore();
  return {
    x0,
    y0
  };
}

// ---------- Reglas del juego (ventana que se abre desde el menú) ----------
const reglasJuego = () => [
  ['Objetivo', 'Adivina la palabra antes de que se ahorque.'],
  ['Intentos', `${VIDAS} por palabra: ${FALLOS_DIBUJO} fallos dibujan el muñeco y el último lo ahorca.`],
  ['Partida', `${RONDAS} rondas. Si pierdes más de ${MAX_PERDIDAS}, pierdes. ¡Si ganas las ${RONDAS}, felicidades!`],
  ['Etapas', 'Al ganar pasas a Palabras revueltas (letras en cualquier orden) y luego subes de nivel.'],
  ['Comodines', `Tienes ${COMODINES_INICIALES}: revelan una letra pero cuentan como fallo. Ganar sin fallar da +1.`],
  ['Categorías', 'Clic = solo esa. Ctrl + clic = sumar o quitar varias.'],
  ['Teclado', 'Espacio = comodín · Enter = seguir · Esc = menú']
];
const HOJA_REGLAS = {
  x: ANCHO / 2 - 300,
  y: 58,
  w: 600,
  h: 500
};

function abrirReglas()
{
  reglasAbiertas = true;
  inicioReglas = ahora;
  sonido('click');
}

function cerrarReglas()
{
  reglasAbiertas = false;
  sonido('click');
}

function dentroHojaReglas()
{
  const h = HOJA_REGLAS;
  return mouse.x >= h.x && mouse.x <= h.x + h.w && mouse.y >= h.y && mouse.y <= h.y + h.h;
}

// Parte un texto en líneas que quepan en el ancho dado
function partirLineas(txt, ancho, tam, fuente)
{
  ctx.font = `400 ${tam}px ${fuente}`;
  const lineas = [];
  let actual = '';
  txt.split(' ').forEach(p =>
  {
    const prueba = actual ? actual + ' ' + p : p;
    if (ctx.measureText(prueba).width > ancho && actual)
    {
      lineas.push(actual);
      actual = p;
    }
    else actual = prueba;
  });
  if (actual) lineas.push(actual);
  return lineas;
}

function dibujarBotonReglas()
{
  const b = botonReglas;
  b.hover += ((encima(b) && !reglasAbiertas ? 1 : 0) - b.hover) * 0.25;
  ctx.save();
  ctx.translate(b.x + b.w / 2, b.y + b.h / 2 - b.hover * 2);
  ctx.rotate(0.01);
  ctx.fillStyle = 'rgba(60,40,10,0.22)';
  ctx.beginPath();
  ctx.roundRect(-b.w / 2 + 2, -b.h / 2 + 3, b.w, b.h, 15);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 15);
  ctx.fillStyle = b.hover > 0.3 ? COLOR.claroAzul : COLOR.ficha;
  ctx.fill();
  ctx.strokeStyle = COLOR.azul;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Círculo con signo de interrogación
  ctx.beginPath();
  ctx.arc(-b.w / 2 + 18, 0, 9, 0, Math.PI * 2);
  ctx.fillStyle = COLOR.azul;
  ctx.fill();
  texto('?', -b.w / 2 + 18, 1, 15, '#fffdf2', FUENTE_TEXTO, 'center', 700);
  texto('Ver reglas', 10, 1, 21, COLOR.azul, FUENTE_MANO, 'center', 700);
  ctx.restore();
}

function dibujarReglas()
{
  if (!reglasAbiertas) return;
  const p = ease.outCubic(progreso(inicioReglas, 350));
  const h = HOJA_REGLAS;

  // Fondo oscurecido
  ctx.save();
  ctx.fillStyle = `rgba(30,22,12,${0.45 * p})`;
  ctx.fillRect(0, 0, ANCHO, ALTO);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = clamp01(p * 1.5);
  ctx.translate(ANCHO / 2, h.y + h.h / 2 + (1 - p) * 30);
  ctx.rotate(-0.008 + (1 - p) * 0.04);
  ctx.translate(-ANCHO / 2, -(h.y + h.h / 2));

  // Hoja de cuaderno
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = COLOR.hoja;
  ctx.fillRect(h.x, h.y, h.w, h.h);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = COLOR.renglon;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = h.y + 86; y < h.y + h.h - 10; y += 26)
  {
    ctx.moveTo(h.x, y + 0.5);
    ctx.lineTo(h.x + h.w, y + 0.5);
  }
  ctx.stroke();
  ctx.strokeStyle = COLOR.margen;
  ctx.beginPath();
  ctx.moveTo(h.x + 44.5, h.y);
  ctx.lineTo(h.x + 44.5, h.y + h.h);
  ctx.stroke();
  // Cinta adhesiva
  ctx.fillStyle = 'rgba(224, 196, 120, 0.8)';
  ctx.save();
  ctx.translate(ANCHO / 2, h.y);
  ctx.rotate(-0.03);
  ctx.fillRect(-46, -11, 92, 22);
  ctx.restore();

  texto('Reglas del juego', ANCHO / 2, h.y + 44, 44, COLOR.tinta, FUENTE_MANO, 'center', 700);
  trazo(ANCHO / 2 - 130, h.y + 70, ANCHO / 2 + 130, h.y + 68, tramo(p, 0.3, 1), COLOR.rojo, 2.4, 901, 1.4);

  // Cada regla: etiqueta a la izquierda y texto partido en líneas
  const xEtiqueta = h.x + 58,
    xTexto = h.x + 170,
    anchoTexto = h.x + h.w - 24 - xTexto;
  let y = h.y + 100;
  reglasJuego().forEach(([titulo, cuerpo], i) =>
  {
    const lineas = partirLineas(cuerpo, anchoTexto, 17, FUENTE_TEXTO);
    texto(titulo, xEtiqueta, y, 21, i % 2 ? COLOR.verde : COLOR.azul, FUENTE_MANO, 'left', 700);
    lineas.forEach((l, k) => texto(l, xTexto, y + k * 21, 17, COLOR.lapiz, FUENTE_TEXTO, 'left'));
    y += Math.max(1, lineas.length) * 21 + 12;
  });

  botonCerrarReglas.y = h.y + h.h - 58;
  dibujarBoton(botonCerrarReglas, 0, 0, true);
  ctx.restore();
}

// Botón pequeño para volver a la pantalla de inicio desde el menú de nivel
function dibujarBotonAtras()
{
  if (reglasAbiertas) return;
  dibujarBoton(botonVolverNueva);
}

// Rebote elástico cuando un botón del menú cambia de estado (se elige o se quita).
// Deja el contexto escalado alrededor del centro del botón.
function rebotarSeleccion(b, sel, color)
{
  if (b.selAntes !== undefined && b.selAntes !== sel && ahora - inicioMenu > 300)
  {
    b.pop = ahora;
    if (sel) salpicar(b.x + b.w / 2, b.y + b.h / 2, color, 12, 3.2);
  }
  b.selAntes = sel;
  const pp = progreso(b.pop || -1e9, 550);
  const s = pp < 1 ? 1 + Math.sin(pp * Math.PI * 3) * (sel ? 0.09 : 0.05) * (1 - pp) : 1;
  const cx = b.x + b.w / 2,
    cy = b.y + b.h / 2;
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.translate(-cx, -cy);
}

function dibujarMenu()
{
  const p = ease.outCubic(progreso(inicioMenu, 600));

  // Fondo animado: garabatos en los márgenes del cuaderno y un papelito que vuela
  dibujarGarabatos();
  dibujarPapelitoVolando();

  // Hoja central que contiene todo el menú
  ctx.save();
  ctx.translate(ANCHO / 2, ALTO / 2);
  ctx.rotate(-0.006);
  ctx.translate(-ANCHO / 2, -ALTO / 2);
  ctx.shadowColor = 'rgba(60,40,10,0.35)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = COLOR.hojaMenu;
  ctx.fillRect(110, 26, 680, 548);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = 'rgba(224, 196, 120, 0.75)';
  ctx.save();
  ctx.translate(450, 24);
  ctx.rotate(0.03);
  ctx.fillRect(-46, -11, 92, 22);
  ctx.restore();
  ctx.restore();

  // Letras que suben despacio por la hoja
  dibujarLetrasFlotantes();

  ctx.save();
  ctx.globalAlpha = p;

  // Título: letras que caen con rebote y un lápiz que escribe el subrayado
  ctx.save();
  ctx.translate(ANCHO / 2, 78);
  ctx.rotate(-0.012);
  ctx.globalAlpha = 1;
  dibujarTituloAnimado(0, 0, 74);
  dibujarLapizSubrayado(0, 0);
  ctx.restore();

  // Introducción
  texto('Adivina la palabra antes de que se complete el dibujo.', ANCHO / 2, 138, 21, COLOR.lapiz, FUENTE_TEXTO);
  dibujarBotonReglas();

  // Nivel
  texto('1. Elige el nivel', MENU_X, 204, 28, COLOR.azul, FUENTE_MANO, 'left', 700);
  botonesNivel.forEach((b, i) =>
  {
    const sel = nivelElegido === b.nivel;
    const pe = ease.outBack(progreso(inicioMenu + 250 + i * 90, 450));
    ctx.save();
    ctx.globalAlpha = clamp01(pe);
    rebotarSeleccion(b, sel, COLOR_NIVEL[b.nivel]);
    dibujarBotonMenu(b, sel, COLOR_NIVEL[b.nivel], NOMBRE_NIVEL[b.nivel], DETALLE_NIVEL[b.nivel]);
    if (sel)
    {
      // Marca de lápiz que subraya el nivel elegido (se vuelve a trazar al elegirlo)
      const pt = ease.outCubic(progreso(b.pop || -1e9, 400));
      trazo(b.x + 24, b.y + b.h - 8, b.x + b.w - 24, b.y + b.h - 10, pt, COLOR_NIVEL[b.nivel], 2.4, 710 + i, 1);
    }
    ctx.restore();
  });

  // Categorías
  texto('2. Elige la categoría', MENU_X, 322, 28, COLOR.azul, FUENTE_MANO, 'left', 700);

  // "Todas": activa cuando están las cuatro categorías
  {
    const sel = todasLasCategorias();
    const pe = ease.outBack(progreso(inicioMenu + 400, 450));
    ctx.save();
    ctx.globalAlpha = clamp01(pe);
    rebotarSeleccion(botonTodas, sel, COLOR.azul);
    dibujarBotonMenu(botonTodas, sel, COLOR.azul, '', '');
    const dy = botonTodas.y + botonTodas.h / 2 + 1 - (sel ? 2 : 0);
    texto('Todas', botonTodas.x + botonTodas.w / 2, dy, 20, sel ? COLOR.azul : COLOR.suave, FUENTE_MANO, 'center', 700);
    if (sel)
    {
      trazo(botonTodas.x + botonTodas.w - 14, botonTodas.y + 6, botonTodas.x + botonTodas.w - 10, botonTodas.y + 11, 1, COLOR.azul, 2.2, 715, 0.2);
      trazo(botonTodas.x + botonTodas.w - 10, botonTodas.y + 11, botonTodas.x + botonTodas.w - 4, botonTodas.y + 3, 1, COLOR.azul, 2.2, 716, 0.2);
    }
    ctx.restore();
  }

  botonesCategoria.forEach((b, i) =>
  {
    const sel = categoriasActivas.has(b.categoria);
    const pe = ease.outBack(progreso(inicioMenu + 450 + i * 80, 450));
    ctx.save();
    ctx.globalAlpha = clamp01(pe);
    rebotarSeleccion(b, sel, COLOR.verde);
    dibujarBotonMenu(b, sel, COLOR.verde, '', '');
    const colorTxt = sel ? COLOR.verde : COLOR.suave;
    iconoCategoria(ICONO_CATEGORIA[b.categoria], b.x + 17, b.y + b.h / 2 - (sel ? 2 : 0), colorTxt);
    // Todas las etiquetas usan el mismo tamaño: el mayor con el que cabe la más larga
    const libre = b.w - 32 - 16;
    let tam = 16;
    ctx.font = `400 ${tam}px ${FUENTE_TEXTO}`;
    const masLarga = Math.max(...CATEGORIAS.map(c => ctx.measureText(c).width));
    if (masLarga > libre) tam = Math.max(11, tam * libre / masLarga);
    texto(b.categoria, b.x + 32, b.y + b.h / 2 + 1 - (sel ? 2 : 0), tam, sel ? COLOR.verdeTexto : COLOR.suave, FUENTE_TEXTO, 'left', sel ? 700 : 400);
    if (sel)
    {
      // Visto bueno en la esquina
      trazo(b.x + b.w - 14, b.y + 6, b.x + b.w - 10, b.y + 11, 1, COLOR.verde, 2.2, 720 + i, 0.2);
      trazo(b.x + b.w - 10, b.y + 11, b.x + b.w - 4, b.y + 3, 1, COLOR.verde, 2.2, 730 + i, 0.2);
    }
    ctx.restore();
  });

  // Cuántas palabras entran en la selección
  const n = palabrasDisponibles().length;
  const nuevas = palabrasNuevas().length;
  texto(n > 0 ? `${nuevas} de ${n} palabras sin jugar con esta selección` : 'Ninguna palabra disponible',
    ANCHO / 2, CAT_FIN + 24, 17, n > 0 ? COLOR.suave : COLOR.rojo, FUENTE_TEXTO);

  // Botón jugar
  // (dibujarBoton ya hace que el botón principal respire y brille)
  // Si con esta selección hay una partida a medias, el botón la retoma
  const aMedias = MODOS.some(m => partidasGuardadas()[clavePartida(m)]);
  botonJugar.texto = aMedias ? 'Continuar' : 'Jugar';
  dibujarBoton(botonJugar, 0, 0, true);
  dibujarDestellosJugar();

  // Aviso si falta elegir algo
  const pa = progreso(avisoMenu.t, 1800);
  if (pa < 1)
  {
    ctx.save();
    ctx.globalAlpha = 1 - pa * pa;
    texto(avisoMenu.txt, ANCHO / 2, CAT_FIN + 24 - pa * 8, 24, COLOR.rojo, FUENTE_MANO, 'center', 700);
    ctx.restore();
  }
  ctx.restore();

  // Muñeco saludando a la derecha
  dibujarMunecoMenu(850, 400, 'arriba');

  // La mano con el lápiz va al final para pasar por encima de las letras y los botones;
  // usa la misma colocación que el título (centrado en 450, 78 y algo inclinado)
  if (manoMenu && ahora - inicioMenu > 900)
  {
    ctx.save();
    ctx.translate(ANCHO / 2, 78);
    ctx.rotate(-0.012);
    ctx.globalAlpha = clamp01(manoMenu.alfa);
    dibujarManoLapiz(manoMenu.x, manoMenu.y, 0.2, -0.35);
    ctx.restore();
  }
}

// ================================
//   PANTALLAS: LOGIN, INICIO E HISTORIAL
// ================================
const HOJA = {
  x: 150,
  y: 40,
  w: 600,
  h: 520
};
const botonEntrar = {
  x: ANCHO / 2 - 110,
  y: 410,
  w: 220,
  h: 52,
  texto: 'Entrar',
  hover: 0
};
const CAJA_NOMBRE = {
  x: ANCHO / 2 - 210,
  y: 300,
  w: 420,
  h: 62
};
// Pestañas de modo en el login. "Administrador" abre el acceso con PIN (admin.js)
const botonModoJugador = {
  x: ANCHO / 2 - 160,
  y: 146,
  w: 160,
  h: 38,
  hover: 0
};
const botonModoAdmin = {
  x: ANCHO / 2,
  y: 146,
  w: 160,
  h: 38,
  hover: 0
};

function dibujarSelectorModo()
{
  const opciones = [
    [botonModoJugador, 'Jugador', true],
    [botonModoAdmin, 'Administrador', false]
  ];
  // Marco común de las dos pestañas
  const x = botonModoJugador.x,
    y = botonModoJugador.y,
    w = 320,
    h = 38;
  ctx.save();
  ctx.fillStyle = 'rgba(60,40,10,0.2)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 3, w, h, 19);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 19);
  ctx.fillStyle = COLOR.ficha;
  ctx.fill();
  ctx.strokeStyle = COLOR.lapiz;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  opciones.forEach(([b, nombre, activo]) =>
  {
    b.hover += ((encima(b) ? 1 : 0) - b.hover) * 0.25;
    const cx = b.x + b.w / 2,
      cy = b.y + b.h / 2;
    if (activo)
    {
      ctx.beginPath();
      ctx.roundRect(b.x + 3, b.y + 3, b.w - 6, b.h - 6, 16);
      ctx.fillStyle = COLOR.azul;
      ctx.fill();
    }
    else if (b.hover > 0.05)
    {
      ctx.beginPath();
      ctx.roundRect(b.x + 3, b.y + 3, b.w - 6, b.h - 6, 16);
      ctx.fillStyle = `rgba(185,130,44,${0.18 * b.hover})`;
      ctx.fill();
    }
    const col = activo ? '#fffdf2' : (b.hover > 0.3 ? COLOR.ocre : COLOR.lapiz);
    // Icono: persona para el jugador, candado para el administrador
    const ix = cx - (activo ? 40 : 58);
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = 1.8;
    if (activo)
    {
      ctx.beginPath();
      ctx.arc(ix, cy - 4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ix, cy + 9, 7.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
    else
    {
      ctx.beginPath();
      ctx.arc(ix, cy - 2, 4.2, Math.PI, 0);
      ctx.stroke();
      ctx.fillRect(ix - 6.5, cy - 2, 13, 10);
    }
    texto(nombre, cx + 10, cy + 1, 22, col, FUENTE_MANO, 'center', 700);
  });
  ctx.restore();
}
// Pantalla de inicio en dos columnas: dibujo a la izquierda, botones a la derecha
const COL_DER = 572;
const botonContinuar = {
  x: COL_DER - 135,
  y: 196,
  w: 270,
  h: 54,
  texto: 'Continuar partida',
  hover: 0
};
const botonNueva = {
  x: COL_DER - 135,
  y: 290,
  w: 270,
  h: 54,
  texto: 'Nueva partida',
  hover: 0
};
const botonPartidas = {
  x: COL_DER - 135,
  y: 362,
  w: 270,
  h: 54,
  texto: 'Partidas jugadas',
  hover: 0
};
const botonCambiar = {
  x: COL_DER - 100,
  y: 448,
  w: 200,
  h: 40,
  texto: 'Cambiar usuario',
  hover: 0
};
const botonVolverMenu = {
  x: ANCHO / 2 - 190,
  y: 496,
  w: 180,
  h: 42,
  texto: 'Volver',
  hover: 0
};
const botonAnterior = {
  x: ANCHO / 2 + 10,
  y: 496,
  w: 84,
  h: 42,
  texto: '<',
  hover: 0
};
const botonSiguiente = {
  x: ANCHO / 2 + 106,
  y: 496,
  w: 84,
  h: 42,
  texto: '>',
  hover: 0
};
const botonVolverNueva = {
  x: 132,
  y: 536,
  w: 120,
  h: 30,
  texto: 'Atrás',
  hover: 0
};

// Hoja de cuaderno con renglones, margen y cinta (fondo común de estas pantallas)
function dibujarHojaPantalla(p)
{
  const h = HOJA;
  ctx.save();
  ctx.globalAlpha = clamp01(p * 1.4);
  ctx.translate(ANCHO / 2, ALTO / 2 + (1 - p) * 24);
  ctx.rotate(-0.006);
  ctx.translate(-ANCHO / 2, -ALTO / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 7;
  ctx.fillStyle = COLOR.hoja;
  ctx.fillRect(h.x, h.y, h.w, h.h);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = COLOR.renglon;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = h.y + 96; y < h.y + h.h - 8; y += 28)
  {
    ctx.moveTo(h.x, y + 0.5);
    ctx.lineTo(h.x + h.w, y + 0.5);
  }
  ctx.stroke();
  ctx.strokeStyle = COLOR.margen;
  ctx.beginPath();
  ctx.moveTo(h.x + 46.5, h.y);
  ctx.lineTo(h.x + 46.5, h.y + h.h);
  ctx.stroke();
  ctx.fillStyle = 'rgba(224, 196, 120, 0.8)';
  ctx.save();
  ctx.translate(ANCHO / 2, h.y);
  ctx.rotate(0.03);
  ctx.fillRect(-46, -11, 92, 22);
  ctx.restore();
}

function dibujarTituloPantalla(txt, sub)
{
  if (typeof textoLetras === 'function')
  {
    textoLetras(txt, ANCHO / 2, HOJA.y + 62, 40, COLOR.rojo, FUENTE_OESTE, 400, inicioPantalla + 150,
    {
      onda: 5
    });
  }
  else
  {
    texto(txt, ANCHO / 2, HOJA.y + 62, 40, COLOR.rojo, FUENTE_OESTE, 'center', 400);
  }
  // El subrayado se dibuja con el lápiz después de que caen las letras
  const ps = ease.outCubic(progreso(inicioPantalla + 650, 600));
  trazo(ANCHO / 2 - 150, HOJA.y + 92, ANCHO / 2 + 150, HOJA.y + 90, ps, COLOR.verde, 2.6, 951, 1.4);
  if (sub) texto(sub, ANCHO / 2, HOJA.y + 122, 22, COLOR.lapiz, FUENTE_TEXTO);
}

// ---------- Login ----------
function dibujarLogin()
{
  const p = ease.outCubic(progreso(inicioPantalla, 600));
  dibujarGarabatos();
  dibujarHojaPantalla(p);
  ctx.globalAlpha = 1;
  dibujarTituloPantalla('¡Bienvenido, vaquero!', null);
  dibujarSelectorModo();
  texto('Escribe tu nombre para jugar y guardar tus partidas', ANCHO / 2, 210, 19, COLOR.lapiz, FUENTE_TEXTO);

  // Fichas de letras "HOLA", como las del teclado del juego, saltando por turnos
  const PALABRA_LOGIN = 'HOLA';
  const tf = 34,
    gapF = 10;
  const x0f = ANCHO / 2 - (PALABRA_LOGIN.length * tf + (PALABRA_LOGIN.length - 1) * gapF) / 2;
  [...PALABRA_LOGIN].forEach((l, i) =>
  {
    const entra = ease.outBack(progreso(inicioPantalla + 200 + i * 110, 500));
    const salto = Math.max(0, Math.sin(ahora * 0.004 - i * 0.9)) ** 6 * 10;
    const x = x0f + i * (tf + gapF),
      y = 236 - salto + (1 - entra) * 30;
    ctx.save();
    ctx.globalAlpha = clamp01(entra);
    ctx.translate(x + tf / 2, y + tf / 2);
    ctx.rotate((i % 2 ? 1 : -1) * 0.05);
    ctx.fillStyle = 'rgba(60,40,10,0.25)';
    ctx.beginPath();
    ctx.roundRect(-tf / 2 + 2, -tf / 2 + 4, tf, tf, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-tf / 2, -tf / 2, tf, tf, 7);
    ctx.fillStyle = COLOR.ficha;
    ctx.fill();
    ctx.strokeStyle = [COLOR.rojo, COLOR.azul, COLOR.verde, COLOR.ocre][i % 4];
    ctx.lineWidth = 2;
    ctx.stroke();
    texto(l, 0, 2, 23, ctx.strokeStyle, FUENTE_MANO, 'center', 700);
    ctx.restore();
  });
  // Caja de texto estilo ficha
  const c = CAJA_NOMBRE;
  ctx.fillStyle = 'rgba(60,40,10,0.22)';
  ctx.beginPath();
  ctx.roundRect(c.x + 2, c.y + 4, c.w, c.h, 6);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(c.x, c.y, c.w, c.h, 6);
  ctx.fillStyle = COLOR.ficha;
  ctx.fill();
  ctx.strokeStyle = COLOR.azul;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  const vacio = nombreEscrito.length === 0;
  // Cada letra escrita aparece con un saltito y una gotita de tinta
  while (tiemposNombre.length > nombreEscrito.length) tiemposNombre.pop();
  while (tiemposNombre.length < nombreEscrito.length) tiemposNombre.push(
  {
    t: ahora,
    salpico: false
  });
  if (vacio)
  {
    const pl = 0.4 + 0.12 * Math.sin(ahora * 0.003);
    texto('Tu nombre', c.x + c.w / 2, c.y + c.h / 2 + 2, 38, hexA(COLOR.lapiz, pl), FUENTE_MANO, 'center', 700);
  }
  else
  {
    ctx.font = `700 38px ${FUENTE_MANO}`;
    const letrasN = [...nombreEscrito];
    let lx = c.x + c.w / 2 - ctx.measureText(nombreEscrito).width / 2;
    letrasN.forEach((l, i) =>
    {
      ctx.font = `700 38px ${FUENTE_MANO}`;
      const w = ctx.measureText(l).width;
      const pl = progreso(tiemposNombre[i].t, 320);
      const s = 0.4 + 0.6 * ease.outBack(pl);
      ctx.save();
      ctx.translate(lx + w / 2, c.y + c.h / 2 + 2 - (1 - ease.outCubic(pl)) * 10);
      ctx.rotate((1 - pl) * 0.3 * (i % 2 ? 1 : -1));
      ctx.scale(s, s);
      texto(l, 0, 0, 38, COLOR.tinta, FUENTE_MANO, 'center', 700);
      ctx.restore();
      if (!tiemposNombre[i].salpico && l !== ' ')
      {
        tiemposNombre[i].salpico = true;
        salpicar(lx + w / 2, c.y + c.h / 2, COLOR.azul, 5, 1.8);
      }
      lx += w;
    });
  }
  // Cursor parpadeante
  if (Math.floor(ahora / 500) % 2 === 0)
  {
    ctx.font = `700 38px ${FUENTE_MANO}`;
    const ancho = vacio ? 0 : ctx.measureText(nombreEscrito).width;
    ctx.fillStyle = COLOR.tinta;
    ctx.fillRect(c.x + c.w / 2 + ancho / 2 + 3, c.y + 14, 2.5, c.h - 28);
  }
  texto(`${nombreEscrito.length}/${MAX_NOMBRE}`, c.x + c.w - 8, c.y + c.h + 14, 15, COLOR.suave, FUENTE_TEXTO, 'right');

  // Aviso
  const pa = progreso(avisoLogin.t, 1800);
  if (pa < 1)
  {
    ctx.save();
    ctx.globalAlpha = 1 - pa * pa;
    texto(avisoLogin.txt, ANCHO / 2, 384, 24, COLOR.rojo, FUENTE_MANO, 'center', 700);
    ctx.restore();
  }

  // Usuarios ya guardados: se puede tocar uno para entrar con él
  const nombres = Object.keys(datosGuardados.usuarios).filter(n => !estaBloqueado(n)).slice(0, 5);
  if (nombres.length)
  {
    texto('o elige uno guardado:', ANCHO / 2, 486, 18, COLOR.suave, FUENTE_TEXTO);
    botonesUsuarios = nombres.map((n, i) =>
    {
      const w = 108,
        gap = 10;
      const total = nombres.length * w + (nombres.length - 1) * gap;
      return {
        nombre: n,
        x: ANCHO / 2 - total / 2 + i * (w + gap),
        y: 502,
        w,
        h: 32,
        hover: 0
      };
    });
    botonesUsuarios.forEach(b =>
    {
      b.hover += ((encima(b) ? 1 : 0) - b.hover) * 0.25;
      ctx.save();
      ctx.translate(b.x + b.w / 2, b.y + b.h / 2 - b.hover * 2);
      ctx.beginPath();
      ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 14);
      ctx.fillStyle = b.hover > 0.3 ? COLOR.claroAzul : COLOR.ficha;
      ctx.fill();
      ctx.strokeStyle = COLOR.azul;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      texto(b.nombre, 0, 1, 19, COLOR.azul, FUENTE_MANO, 'center', 700);
      ctx.restore();
    });
  }
  else
  {
    botonesUsuarios = [];
  }
  botonEntrar.y = 410;
  dibujarBoton(botonEntrar, 0, 0, true);
  ctx.restore();
}
let botonesUsuarios = [];
let tiemposNombre = []; // por letra del nombre: { t: cuándo se escribió, salpico }

// ---------- Inicio: continuar / nueva / partidas ----------
function dibujarInicio()
{
  const p = ease.outCubic(progreso(inicioPantalla, 600));
  dibujarGarabatos();
  dibujarHojaPantalla(p);
  ctx.globalAlpha = 1;
  dibujarTituloPantalla('El Ahorcado', null);
  texto(`Hola, ${usuario}`, ANCHO / 2, HOJA.y + 122, 34, COLOR.azul, FUENTE_MANO, 'center', 700);

  // ---- Columna izquierda: horca con el muñequito saludando ----
  const cxM = 300;
  const pd = ease.outCubic(progreso(inicioPantalla + 150, 900));
  trazo(205, 372, 395, 370, pd, COLOR.madera, 3.4, 971, 1); // suelo
  trazo(372, 371, 372, 220, pd, COLOR.madera, 3.6, 972, 1); // poste
  trazo(380, 222, cxM - 8, 222, pd, COLOR.madera, 3.6, 973, 0.8); // viga
  trazo(372, 254, 340, 223, pd, COLOR.madera, 2.6, 974, 0.6); // refuerzo
  trazo(352, 371, 372, 350, pd, COLOR.madera, 2.2, 975, 0.5);
  dibujarMunecoMenu(cxM, 286);

  // ---- Nota adhesiva con las estadísticas ----
  const e = estadisticas();
  const pct = e.total ? Math.round(e.victorias / e.total * 100) : 0;
  ctx.save();
  ctx.translate(cxM, 444);
  ctx.rotate(-0.025);
  ctx.fillStyle = 'rgba(60,40,10,0.22)';
  ctx.fillRect(-96, -40, 196, 88);
  ctx.fillStyle = COLOR.nota;
  ctx.fillRect(-98, -44, 196, 88);
  ctx.fillStyle = 'rgba(224, 196, 120, 0.75)';
  ctx.fillRect(-26, -52, 52, 16);
  texto('Tus números', 0, -24, 20, COLOR.rojo, FUENTE_MANO, 'center', 700);
  [
    [e.total, 'jugadas', COLOR.azul],
    [e.victorias, 'ganadas', COLOR.verde],
    [`${pct}%`, 'éxito', COLOR.ocre]
  ]
  .forEach(([v, t, col], i) =>
  {
    const x = -64 + i * 64;
    texto(String(v), x, 6, 28, col, FUENTE_MANO, 'center', 700);
    texto(t, x, 30, 15, COLOR.suave, FUENTE_TEXTO);
  });
  ctx.restore();

  // ---- Columna derecha: botones ----
  // Separador vertical a lápiz entre las dos columnas
  ctx.save();
  ctx.globalAlpha = 0.35;
  trazo(418, 196, 416, 486, pd, COLOR.lapiz, 1.4, 976, 1.2);
  ctx.restore();

  // Continuar: solo activo si hay partida guardada. El botón rojo (principal) es
  // "Continuar" si hay partida, y si no, "Nueva partida".
  const hay = hayPartidaGuardada();
  ctx.save();
  ctx.globalAlpha = hay ? 1 : 0.45;
  dibujarBoton(botonContinuar, 0, 0, hay);
  ctx.restore();
  const yNota = botonContinuar.y + botonContinuar.h + 20;
  if (hay)
  {
    const g = perfil().partida;
    texto(`${usuario}, quedaste en la ronda ${Math.min(RONDAS, g.actual ? g.ronda : g.ronda + 1)} del modo ${NOMBRE_MODO[g.modo]}`,
      COL_DER, yNota, 16, COLOR.suave, FUENTE_TEXTO);
  }
  else
  {
    texto('No hay partida guardada', COL_DER, yNota, 16, COLOR.suave, FUENTE_TEXTO);
  }
  dibujarBoton(botonNueva, 0, 0, !hay);
  dibujarBoton(botonPartidas);
  dibujarBoton(botonCambiar);
  ctx.restore();
}

// ---------- Historial ----------
const NOMBRE_RESULTADO = {
  perfecto: 'Perfecta',
  paso: 'Superada',
  perdio: 'Perdida'
};
const COLOR_RESULTADO = {
  perfecto: COLOR.ocre,
  paso: COLOR.verde,
  perdio: COLOR.rojo
};

function paginasHistorial()
{
  return Math.max(1, Math.ceil((perfil().historial.length) / FILAS_HISTORIAL));
}

function dibujarHistorialPantalla()
{
  const p = ease.outCubic(progreso(inicioPantalla, 600));
  dibujarGarabatos();
  dibujarHojaPantalla(p);
  ctx.globalAlpha = 1;
  dibujarTituloPantalla('Partidas jugadas', null);

  const e = estadisticas();
  const fichas = [
    ['Jugadas', e.total, COLOR.azul],
    ['Ganadas', e.victorias, COLOR.verde],
    ['Perdidas', e.derrotas, COLOR.rojo],
    ['Perfectas', e.perfectas, COLOR.ocre],
    ['Mejor racha', e.mejorRacha, COLOR.azul]
  ];
  const fw = 96,
    gap = 10,
    x0 = ANCHO / 2 - (fichas.length * fw + (fichas.length - 1) * gap) / 2;
  fichas.forEach(([t, v, col], i) =>
  {
    const x = x0 + i * (fw + gap),
      y = 144;
    ctx.fillStyle = 'rgba(60,40,10,0.2)';
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 3, fw, 56, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(x, y, fw, 56, 6);
    ctx.fillStyle = COLOR.ficha;
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    texto(String(v), x + fw / 2, y + 22, 30, col, FUENTE_MANO, 'center', 700);
    texto(t, x + fw / 2, y + 44, 15, COLOR.suave, FUENTE_TEXTO);
  });

  const h = perfil().historial;
  const pags = paginasHistorial();
  paginaHistorial = Math.max(0, Math.min(pags - 1, paginaHistorial));
  if (h.length === 0)
  {
    texto('Todavía no has terminado ninguna partida.', ANCHO / 2, 330, 24, COLOR.suave, FUENTE_MANO, 'center', 700);
  }
  else
  {
    // Cabecera
    const cols = {
      fecha: 190,
      etapa: 340,
      res: 520,
      rondas: 620
    };
    const yc = 232;
    texto('Fecha', cols.fecha, yc, 19, COLOR.azul, FUENTE_MANO, 'left', 700);
    texto('Etapa', cols.etapa, yc, 19, COLOR.azul, FUENTE_MANO, 'left', 700);
    texto('Resultado', cols.res, yc, 19, COLOR.azul, FUENTE_MANO, 'left', 700);
    texto('Rondas', cols.rondas, yc, 19, COLOR.azul, FUENTE_MANO, 'left', 700);
    trazo(176, yc + 14, 724, yc + 13, 1, COLOR.azul, 1.6, 952, 0.8);
    h.slice(paginaHistorial * FILAS_HISTORIAL, (paginaHistorial + 1) * FILAS_HISTORIAL).forEach((x, i) =>
    {
      const y = yc + 38 + i * 32;
      if (i % 2 === 0)
      {
        ctx.fillStyle = 'rgba(44, 93, 158, 0.06)';
        ctx.beginPath();
        ctx.roundRect(178, y - 14, 544, 28, 5);
        ctx.fill();
      }
      texto(fechaCorta(x.fecha), cols.fecha, y, 17, COLOR.lapiz, FUENTE_TEXTO, 'left');
      texto(`${NOMBRE_MODO[x.modo] || x.modo} (${NOMBRE_NIVEL[x.nivel] || x.nivel})`.replace('Palabras revueltas', 'Revueltas'),
        cols.etapa, y, 17, COLOR.lapiz, FUENTE_TEXTO, 'left');
      texto(NOMBRE_RESULTADO[x.resultado] || x.resultado, cols.res, y, 19, COLOR_RESULTADO[x.resultado] || COLOR.tinta, FUENTE_MANO, 'left', 700);
      texto(`${x.ganadas}-${x.perdidas}`, cols.rondas, y, 17, COLOR.lapiz, FUENTE_TEXTO, 'left');
    });
  }
  texto(`Página ${paginaHistorial + 1} de ${pags}`, ANCHO / 2, 484, 16, COLOR.suave, FUENTE_TEXTO);

  dibujarBoton(botonVolverMenu);
  ctx.save();
  ctx.globalAlpha = paginaHistorial > 0 ? 1 : 0.4;
  dibujarBoton(botonAnterior);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = paginaHistorial < pags - 1 ? 1 : 0.4;
  dibujarBoton(botonSiguiente);
  ctx.restore();
  ctx.restore();
}

// ================================
//   PREGUNTA: PASAR AL SIGUIENTE NIVEL
//   Sale cuando ya se jugaron todas las palabras del nivel.
// ================================
let preguntaNivel = null; // { nivel, siguiente, t }
const botonPregSi = {
  x: ANCHO / 2 - 246,
  y: 360,
  w: 240,
  h: 48,
  texto: '',
  hover: 0
};
const botonPregNo = {
  x: ANCHO / 2 + 14,
  y: 360,
  w: 226,
  h: 48,
  texto: '',
  hover: 0
};

function abrirPreguntaNivel()
{
  const i = NIVELES.indexOf(nivelElegido);
  preguntaNivel = {
    nivel: nivelElegido,
    siguiente: NIVELES[i + 1] || null,
    t: ahora
  };
  callarMuneco();
  sonido('fin');
}

function responderPregunta(si)
{
  const q = preguntaNivel;
  preguntaNivel = null;
  sonido('click');
  modo = 'clasico';
  if (q.siguiente)
  {
    if (si) nivelElegido = q.siguiente; // pasa al siguiente nivel
    else reiniciarVistas(q.nivel); // se queda: las palabras vuelven a salir
    comenzarPartida();
  }
  else if (si)
  {
    // Terminó el difícil: empieza otra vez desde fácil con todas las palabras
    NIVELES.forEach(reiniciarVistas);
    nivelElegido = NIVELES[0];
    comenzarPartida();
  }
  else
  {
    irAlMenu();
  }
}

function dibujarPreguntaNivel()
{
  const q = preguntaNivel;
  const p = progreso(q.t, 500);
  ctx.fillStyle = `rgba(30,20,10,${0.6 * ease.outCubic(p)})`;
  ctx.fillRect(0, 0, ANCHO, ALTO);

  const CX = ANCHO / 2,
    CY = 300;
  ctx.save();
  ctx.translate(CX, CY);
  const s = 0.9 + 0.1 * ease.outBack(p);
  ctx.scale(s, s);
  ctx.rotate(-0.01);
  ctx.globalAlpha = clamp01(p * 2);

  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = COLOR.hoja;
  ctx.fillRect(-270, -145, 540, 290);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = COLOR.renglon;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = -105; y < 145; y += 28)
  {
    ctx.moveTo(-270, y + 0.5);
    ctx.lineTo(270, y + 0.5);
  }
  ctx.stroke();
  ctx.strokeStyle = COLOR.margen;
  ctx.beginPath();
  ctx.moveTo(-230.5, -145);
  ctx.lineTo(-230.5, 145);
  ctx.stroke();

  const nombre = NOMBRE_NIVEL[q.nivel];
  const color = COLOR_NIVEL[q.nivel];
  texto(q.siguiente ? '¡Nivel completado!' : '¡Lo jugaste todo!', 0, -92, 34, color, FUENTE_OESTE, 'center', 400);
  trazo(-130, -62, 130, -65, tramo(p, 0.3, 1), hexA(color, 0.7), 2.4, 191, 1.4);
  texto(`Ya jugaste todas las palabras de ${nombre}`, 0, -26, 25, COLOR.tinta, FUENTE_MANO, 'center', 700);
  texto(q.siguiente ?
    `¿Quieres pasar al nivel ${NOMBRE_NIVEL[q.siguiente]}?` :
    '¿Quieres empezar de nuevo desde Fácil?', 0, 8, 24, COLOR.suave, FUENTE_TEXTO, 'center');
  ctx.restore();

  botonPregSi.texto = q.siguiente ? `Pasar a ${NOMBRE_NIVEL[q.siguiente]}` : 'Empezar de nuevo';
  botonPregNo.texto = q.siguiente ? `Repetir ${nombre}` : 'Volver al menú';
  ctx.save();
  ctx.globalAlpha = clamp01(p * 2);
  dibujarBoton(botonPregSi, 0, 0, true);
  dibujarBoton(botonPregNo);
  const ap = 0.6 + 0.25 * Math.sin(ahora * 0.004);
  texto('Enter = sí   ·   Esc = no', CX, 428, 18, hexA(COLOR.lapiz, ap), FUENTE_TEXTO, 'center');
  ctx.restore();
}

function dibujar()
{
  ctx.save();
  if (temblor > 0 && CONFIG.temblor) ctx.translate(azar(-temblor, temblor), azar(-temblor, temblor));

  dibujarPapel();
  if (typeof dibujarAmbiente === 'function') dibujarAmbiente();
  if (pantalla === 'login')
  {
    dibujarLogin();
    dibujarBotonesEsquina();
  }
  else if (pantalla === 'inicio')
  {
    dibujarInicio();
    dibujarBotonesEsquina();
  }
  else if (pantalla === 'historial')
  {
    dibujarHistorialPantalla();
    dibujarBotonesEsquina();
  }
  else if (pantalla === 'menu')
  {
    dibujarMenu();
    dibujarBotonAtras();
    dibujarBotonesEsquina();
    dibujarReglas();
  }
  else
  {
    dibujarHorca();
    if (typeof dibujarBuitres === 'function') dibujarBuitres();
    dibujarTitulo();
    dibujarBotonesEsquina();
    dibujarInfo();
    dibujarPalabra();
    dibujarTeclado();
    dibujarHistorial();
    dibujarBotonIcono(botonReiniciar);
    dibujarBotonIcono(botonCategorias);
    dibujarBotonIcono(botonMenu);
    dibujarBotonComodin();
    dibujarFlotantes();
    dibujarDialogoMuneco();
    dibujarManoEncima();
    dibujarModal();
  }
  if (typeof dibujarEfectos === 'function') dibujarEfectos();
  dibujarParticulas();
  if (preguntaNivel) dibujarPreguntaNivel();

  ctx.restore();

  // Cambia el cursor si está sobre algo clicable
  let clicable = encima(botonSonido) || encima(botonPantalla) || encima(botonConfig);
  if (preguntaNivel)
  {
    clicable = clicable || encima(botonPregSi) || encima(botonPregNo);
  }
  else if (pantalla === 'login')
  {
    clicable = clicable || encima(botonEntrar) || encima(botonModoAdmin) || botonesUsuarios.some(encima);
  }
  else if (pantalla === 'inicio')
  {
    clicable = clicable || (hayPartidaGuardada() && encima(botonContinuar)) || encima(botonNueva) ||
      encima(botonPartidas) || encima(botonCambiar);
  }
  else if (pantalla === 'historial')
  {
    clicable = clicable || encima(botonVolverMenu) ||
      (paginaHistorial > 0 && encima(botonAnterior)) ||
      (paginaHistorial < paginasHistorial() - 1 && encima(botonSiguiente));
  }
  else if (pantalla === 'menu' && reglasAbiertas)
  {
    clicable = clicable || encima(botonCerrarReglas);
  }
  else if (pantalla === 'menu')
  {
    clicable = clicable || encima(botonJugar) || encima(botonReglas) || encima(botonTodas) ||
      encima(botonVolverNueva) || botonesNivel.some(encima) || botonesCategoria.some(encima);
  }
  else if (resultado || partidaTerminada)
  {
    clicable = clicable || (modalVisible() && (encima(botonModal) || encima(botonModalSalir) ||
      (!partidaTerminada && encima(botonModalRepetir)) || (puedeMostrarPalabra() && encima(botonMostrar))));
  }
  else
  {
    clicable = clicable || encima(botonReiniciar) || encima(botonMenu) || encima(botonCategorias) ||
      (comodines > 0 && encima(botonComodin)) ||
      teclas.some(t => !usadas.has(t.letra) && encima(t));
  }
  canvas.style.cursor = clicable ? 'pointer' : 'default';
}

// ================================
//      BUCLE DE ANIMACIÓN
// ================================
let ultimo = performance.now();

function bucle(t)
{
  const dt = Math.min(3, (t - ultimo) / 16.67); // 1 = un frame a 60 fps
  ultimo = t;
  ahora = t;
  actualizar(dt);
  dibujar();
  requestAnimationFrame(bucle);
}

// ================================
//          EVENTOS
// ================================
function posicionMouse(e)
{
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (ANCHO / r.width),
    y: (e.clientY - r.top) * (ALTO / r.height)
  };
}

function accionModal()
{
  sonido('click');
  if (!partidaTerminada) return siguienteRonda();
  if (resultadoPartida === 'perdio') comenzarPartida(); // reintenta la misma etapa
  else avanzarEtapa(); // pasa a la siguiente etapa
}

// Salir: vuelve al inicio (si la partida sigue a medias, queda guardada para continuarla)
function accionModalSalir()
{
  sonido('click');
  irAlMenu();
}

// Repetir: vuelve a empezar la partida de esta misma etapa desde la ronda 1
function accionModalRepetir()
{
  sonido('click');
  repetirRonda();
}

// Repetir: vuelve a jugar la misma ronda (misma palabra) desde cero, sin volver
// a la ronda 1. Puntos, racha y comodines quedan como estaban al empezarla.
let inicioRondaEstado = null;

function repetirRonda()
{
  const e = inicioRondaEstado;
  if (!e || partidaTerminada || ronda < 1) return;
  puntos = {
    ganadas: e.ganadas,
    perdidas: e.perdidas
  };
  racha = e.racha;
  mejorRachaPartida = e.mejorRachaPartida;
  comodines = e.comodines;
  // La palabra vuelve al final del mazo para que siguienteRonda la saque otra vez
  mazo = mazo.filter(b => b !== e.elegida);
  mazo.push(e.elegida);
  ronda--;
  palabra = null; // que no se guarde como ronda a medias
  resultado = null;
  particulas = [];
  flotantes = [];
  siguienteRonda();
}

function todasLasCategorias()
{
  return categoriasActivas.size === CATEGORIAS.length;
}

// Clic simple: queda solo esa categoría (si ya era la única, vuelven todas).
// Con Ctrl o Mayús se suma o se quita de la selección.
function alternarCategoria(c, sumar = false)
{
  if (sumar)
  {
    if (categoriasActivas.has(c))
    {
      // Siempre debe quedar al menos una categoría activa
      if (categoriasActivas.size === 1)
      {
        avisoMenu = {
          txt: 'Deja al menos una categoría',
          t: ahora
        };
        sonido('error');
        return;
      }
      categoriasActivas.delete(c);
    }
    else
    {
      categoriasActivas.add(c);
    }
  }
  else if (categoriasActivas.size === 1 && categoriasActivas.has(c))
  {
    categoriasActivas = new Set(CATEGORIAS);
  }
  else
  {
    categoriasActivas = new Set([c]);
  }
  sonido('click');
}

function elegirTodasCategorias()
{
  categoriasActivas = new Set(CATEGORIAS);
  sonido('click');
}

canvas.addEventListener('mousemove', e =>
{
  mouse = posicionMouse(e);
});
canvas.addEventListener('mouseleave', () =>
{
  mouse = {
    x: -1,
    y: -1
  };
});

canvas.addEventListener('click', e =>
{
  mouse = posicionMouse(e);
  ahora = performance.now();

  if (encima(botonConfig))
  {
    sonido('click');
    abrirConfig();
    return;
  }
  if (encima(botonPantalla))
  {
    sonido('click');
    alternarPantallaCompleta();
    return;
  }
  if (encima(botonSonido))
  {
    sonidoActivo = !sonidoActivo;
    if (!sonidoActivo) pararVoz();
    if (sonidoActivo)
    {
      musicaIniciadaPorUsuario = true;
      iniciarMusica();
    }
    else detenerMusica();
    sonido('click');
    return;
  }

  if (preguntaNivel)
  {
    if (encima(botonPregSi)) responderPregunta(true);
    else if (encima(botonPregNo)) responderPregunta(false);
    return;
  }

  if (pantalla === 'login')
  {
    if (encima(botonModoAdmin))
    {
      sonido('click');
      abrirAdmin();
      return;
    }
    if (encima(botonEntrar))
    {
      confirmarNombre();
      return;
    }
    const bu = botonesUsuarios.find(encima);
    if (bu)
    {
      nombreEscrito = bu.nombre;
      confirmarNombre();
      return;
    }
    // Tocar cualquier otra parte (la caja del nombre incluida) abre el teclado del celular
    abrirTecladoNombre();
    return;
  }
  if (pantalla === 'inicio')
  {
    if (encima(botonContinuar)) accionContinuar();
    else if (encima(botonNueva))
    {
      sonido('click');
      irA('menu');
    }
    else if (encima(botonPartidas))
    {
      sonido('click');
      irA('historial');
    }
    else if (encima(botonCambiar)) accionCambiarUsuario();
    return;
  }
  if (pantalla === 'historial')
  {
    if (encima(botonVolverMenu))
    {
      sonido('click');
      irA('inicio');
    }
    else if (encima(botonAnterior) && paginaHistorial > 0)
    {
      paginaHistorial--;
      sonido('click');
    }
    else if (encima(botonSiguiente) && paginaHistorial < paginasHistorial() - 1)
    {
      paginaHistorial++;
      sonido('click');
    }
    return;
  }
  if (pantalla === 'menu' && reglasAbiertas)
  {
    // Cualquier clic cierra las reglas (el botón "Entendido" o fuera de la hoja)
    if (encima(botonCerrarReglas) || !dentroHojaReglas()) cerrarReglas();
    return;
  }
  if (pantalla === 'menu')
  {
    if (encima(botonVolverNueva))
    {
      sonido('click');
      irA('inicio');
      return;
    }
    if (encima(botonReglas))
    {
      abrirReglas();
      return;
    }
    const bn = botonesNivel.find(encima);
    if (bn)
    {
      nivelElegido = bn.nivel;
      sonido('click');
      return;
    }
    const bc = botonesCategoria.find(encima);
    if (bc)
    {
      alternarCategoria(bc.categoria, e.ctrlKey || e.shiftKey || e.metaKey);
      return;
    }
    if (encima(botonTodas))
    {
      elegirTodasCategorias();
      return;
    }
    if (encima(botonJugar))
    {
      sonido('click');
      empezarJuego();
    }
    return;
  }

  if (resultado || partidaTerminada)
  {
    if (modalVisible() && puedeMostrarPalabra() && encima(botonMostrar))
    {
      palabraMostrada = true;
      sonido('click');
      return;
    }
    if (!modalVisible()) return;
    if (encima(botonModal)) accionModal();
    else if (encima(botonModalSalir)) accionModalSalir();
    else if (!partidaTerminada && encima(botonModalRepetir)) accionModalRepetir();
    return;
  }
  if (encima(botonCategorias))
  {
    // La partida se guarda tal como va (ronda a medias incluida) y se abre el
    // menú para elegir otras categorías. Al volver a elegir estas, se retoma.
    sonido('click');
    guardarPartida();
    return irA('menu');
  }
  if (encima(botonReiniciar))
  {
    sonido('click');
    return repetirRonda();
  }
  if (encima(botonMenu))
  {
    sonido('click');
    return irAlMenu();
  }
  if (encima(botonComodin)) return usarComodin();

  const t = teclas.find(t => encima(t));
  if (t) probarLetra(t.letra);
});

// ---- Evitar recargar la página a mitad de partida ----
// Ningún navegador deja quitar el botón de recargar, pero sí:
//  1) bloquear F5 / Ctrl+R / Cmd+R mientras se juega,
//  2) pedir confirmación si se pulsa la flecha de recargar o se cierra la pestaña,
//  3) guardar la partida justo antes, por si se confirma la salida.
function partidaEnCurso()
{
  return pantalla === 'juego' && !partidaTerminada && !!puntos;
}
let avisoRecarga = -1e9;
// Teclas de recargar: F5, Ctrl+F5, Ctrl+R, Ctrl+Shift+R (Cmd en Mac)
function esTeclaRecargar(e)
{
  const k = (e.key || '').toLowerCase();
  return e.key === 'F5' || e.keyCode === 116 || ((e.ctrlKey || e.metaKey) && (k === 'r' || e.keyCode === 82));
}
// La recarga está bloqueada en todo el juego, no solo en plena partida
window.addEventListener('keydown', e =>
{
  if (!esTeclaRecargar(e)) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  ahora = performance.now();
  if (ahora - avisoRecarga > 1200)
  {
    avisoRecarga = ahora;
    flotante('No se puede recargar el juego', ANCHO / 2, 250, COLOR.rojo, 26);
    sonido('error');
  }
}, true);
// Sin menú del clic derecho (trae la opción "Volver a cargar")
window.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('beforeunload', e =>
{
  if (pantalla === 'juego') guardarPartida();
  e.preventDefault();
  e.returnValue = ''; // el navegador muestra su propio aviso de "¿Salir del sitio?"
  return '';
});
// Respaldo para móviles, donde beforeunload no siempre se lanza
window.addEventListener('pagehide', () =>
{
  if (pantalla === 'juego') guardarPartida();
});

// También se puede jugar con el teclado físico (Enter = continuar)
document.addEventListener('keydown', e =>
{
  ahora = performance.now();
  // Mientras se editan palabras o está abierto el panel de administración, el juego no escucha el teclado
  if (editorAbierto() || (typeof adminAbierto === 'function' && adminAbierto()) ||
    (typeof configAbierta === 'function' && configAbierta())) return;
  if (preguntaNivel)
  {
    if (e.key === 'Enter') responderPregunta(true);
    else if (e.key === 'Escape') responderPregunta(false);
    return;
  }
  if (pantalla === 'login')
  {
    if (e.key === 'Enter')
    {
      e.preventDefault();
      confirmarNombre();
      return;
    }
    // Si se escribe en el campo oculto (teclado del celular), su evento 'input' ya actualiza el nombre
    if (e.target === entradaNombre) return;
    if (e.key === 'Backspace')
    {
      e.preventDefault();
      nombreEscrito = nombreEscrito.slice(0, -1);
      return;
    }
    // Solo caracteres imprimibles sueltos (sin Ctrl/Alt) y dentro del largo máximo
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && nombreEscrito.length < MAX_NOMBRE)
    {
      e.preventDefault();
      if (!(e.key === ' ' && (nombreEscrito.length === 0 || nombreEscrito.endsWith(' ')))) nombreEscrito += e.key;
    }
    return;
  }
  if (pantalla === 'inicio')
  {
    if (e.key === 'Enter')
    {
      if (hayPartidaGuardada()) accionContinuar();
      else
      {
        sonido('click');
        irA('menu');
      }
    }
    else if (e.key === 'n' || e.key === 'N')
    {
      sonido('click');
      irA('menu');
    }
    else if (e.key === 'p' || e.key === 'P')
    {
      sonido('click');
      irA('historial');
    }
    return;
  }
  if (pantalla === 'historial')
  {
    if (e.key === 'Escape' || e.key === 'Enter')
    {
      sonido('click');
      irA('inicio');
    }
    else if (e.key === 'ArrowLeft' && paginaHistorial > 0)
    {
      paginaHistorial--;
      sonido('click');
    }
    else if (e.key === 'ArrowRight' && paginaHistorial < paginasHistorial() - 1)
    {
      paginaHistorial++;
      sonido('click');
    }
    return;
  }
  if (pantalla === 'menu' && reglasAbiertas)
  {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')
    {
      e.preventDefault();
      cerrarReglas();
    }
    return;
  }
  if (pantalla === 'menu')
  {
    if (e.key === 'Escape')
    {
      sonido('click');
      irA('inicio');
      return;
    }
    if (e.key === 'r' || e.key === 'R' || e.key === '?')
    {
      abrirReglas();
      return;
    }
    if (e.key === 'Enter')
    {
      sonido('click');
      empezarJuego();
    }
    else if (e.key === '1') nivelElegido = 'corta';
    else if (e.key === '2') nivelElegido = 'mediana';
    else if (e.key === '3') nivelElegido = 'larga';
    else if (e.key === 't' || e.key === 'T') elegirTodasCategorias();
    return;
  }
  if (e.key === 'Escape')
  {
    irAlMenu();
    return;
  }
  if (resultado || partidaTerminada)
  {
    if (e.key === 'Enter' && modalVisible()) accionModal();
    else if ((e.key === 'r' || e.key === 'R') && modalVisible() && !partidaTerminada) accionModalRepetir();
    return;
  }
  if (e.key === ' ')
  {
    e.preventDefault();
    usarComodin();
    return;
  }
  const letra = e.key.toUpperCase();
  if (LETRAS.includes(letra)) probarLetra(letra);
});

// Espera a que carguen las tipografías para que el canvas no use la de reemplazo
const arrancar = () =>
{
  cargarDatos();
  // Si hay un jugador reciente se le recibe directamente; si no, se pide el nombre
  if (datosGuardados.ultimo && datosGuardados.usuarios[datosGuardados.ultimo] && !estaBloqueado(datosGuardados.ultimo)) usuario = datosGuardados.ultimo;
  irAlMenu();
  requestAnimationFrame(bucle);
};
if (document.fonts && document.fonts.load)
{
  Promise.all([
    document.fonts.load("700 30px 'Caveat'"),
    document.fonts.load("400 22px 'Patrick Hand'"),
    document.fonts.load("400 40px 'Rye'")
  ]).then(arrancar, arrancar);
}
else
{
  arrancar();
}
