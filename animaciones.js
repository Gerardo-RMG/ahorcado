// ================================
//   ANIMACIONES EXTRA
//   Ambiente del Oeste, efectos de juego y celebraciones.
//   Usa las utilidades de ahorcado.js (ctx, ahora, ease, progreso, texto...).
// ================================

// ---------- Texto letra por letra ----------
// Cada letra cae con rebote (escalonada) y después puede ondular o temblar.
//   onda: cuántos px sube y baja cada letra en una ola continua
//   tiembla: px de temblor nervioso (para "Perdiste")
function textoLetras(txt, x, y, tam, color, fuente, peso, inicio, op = {})
{
  const
  {
    onda = 0, tiembla = 0, retraso = 45, caida = 36, alinear = 'center'
  } = op;
  ctx.font = `${peso} ${tam}px ${fuente}`;
  const letras = [...txt];
  const anchos = letras.map(l => ctx.measureText(l).width);
  const total = anchos.reduce((a, b) => a + b, 0);
  let cx = alinear === 'center' ? x - total / 2 : alinear === 'right' ? x - total : x;
  letras.forEach((l, i) =>
  {
    const w = anchos[i];
    const pe = progreso(inicio + i * retraso, 520);
    if (pe <= 0)
    {
      cx += w;
      return;
    }
    const s = ease.outBack(pe);
    let dy = -(1 - ease.outBounce(pe)) * caida;
    if (onda) dy -= Math.max(0, Math.sin(ahora * 0.0045 - i * 0.55)) ** 3 * onda;
    let dx = 0,
      giro = (ruido(i + tam) - 0.5) * 0.06;
    if (tiembla)
    {
      dx = Math.sin(ahora * 0.05 + i * 2.1) * tiembla;
      giro += Math.sin(ahora * 0.03 + i) * 0.03;
    }
    ctx.save();
    ctx.globalAlpha *= clamp01(pe * 2.5);
    ctx.translate(cx + w / 2 + dx, y + dy);
    ctx.rotate(giro);
    ctx.scale(s, s);
    texto(l, 0, 0, tam, color, fuente, 'center', peso);
    ctx.restore();
    cx += w;
  });
}

// ---------- Ambiente: polvo flotando y planta rodadora ----------
const MOTAS = Array.from(
{
  length: 22
}, (_, i) => (
{
  x: ruido(i * 7 + 1) * ANCHO,
  y: ruido(i * 7 + 2) * ALTO,
  v: 0.004 + ruido(i * 7 + 3) * 0.01,
  fase: ruido(i * 7 + 4) * 6.28,
  r: 0.8 + ruido(i * 7 + 5) * 1.6
}));

function dibujarMotas()
{
  ctx.save();
  MOTAS.forEach((m, i) =>
  {
    const t = ahora * m.v;
    const x = (m.x + t * 6) % (ANCHO + 20) - 10;
    const y = m.y + Math.sin(t * 0.7 + m.fase) * 14;
    ctx.globalAlpha = 0.18 + 0.18 * Math.sin(ahora * 0.0015 + m.fase);
    ctx.beginPath();
    ctx.arc(x, y, m.r, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3d6';
    ctx.fill();
  });
  ctx.restore();
}

// La planta rodadora cruza la parte de abajo cada cierto tiempo, rebotando
let rodadora = {
  t: 4000,
  dir: 1,
  dur: 5200
};
let polvoRodadora = [];

function programarRodadora()
{
  rodadora = {
    t: ahora + azar(9000, 17000),
    dir: Math.random() < 0.5 ? 1 : -1,
    dur: azar(4200, 6000),
    ult: 0
  };
}

function dibujarRodadora()
{
  const p = (ahora - rodadora.t) / rodadora.dur;
  if (p > 1) programarRodadora();
  const R = 13;
  // Polvo que levanta al rebotar
  polvoRodadora = polvoRodadora.filter(d => ahora - d.t < 700);
  polvoRodadora.forEach(d =>
  {
    const q = (ahora - d.t) / 700;
    ctx.beginPath();
    ctx.arc(d.x - rodadora.dir * q * 10, d.y - q * 6, 3 + q * 7, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(150,110,60,${0.25 * (1 - q)})`;
    ctx.fill();
  });
  if (p < 0 || p > 1) return;
  const x = rodadora.dir > 0 ? -30 + p * (ANCHO + 60) : ANCHO + 30 - p * (ANCHO + 60);
  const fase = p * 9;
  const salto = Math.abs(Math.sin(fase * Math.PI)) * 16;
  const y = ALTO - 14 - R - salto;
  // Al tocar el suelo suelta una nube de polvo
  const toque = Math.floor(fase);
  if (toque !== rodadora.ult)
  {
    rodadora.ult = toque;
    polvoRodadora.push(
    {
      x,
      y: ALTO - 16,
      t: ahora
    });
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rodadora.dir * p * 22);
  ctx.strokeStyle = 'rgba(110,75,35,0.85)';
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let k = 0; k < 9; k++)
  {
    const a0 = k * 0.7,
      r0 = R * (0.5 + ruido(k) * 0.5);
    ctx.ellipse(0, 0, r0, r0 * (0.55 + ruido(k + 3) * 0.4), a0, 0, Math.PI * 2);
  }
  ctx.stroke();
  ctx.restore();
}

function dibujarAmbiente()
{
  // Bosque, noche y algodón tienen su propio ambiente (escenarios.js)
  if (typeof ambienteTema === 'function' && ambienteTema()) return;
  dibujarMotas();
  dibujarRodadora();
}

// ---------- Buitres que vuelan en círculo sobre la horca ----------
function dibujarBuitres()
{
  if (pantalla !== 'juego' || !palabra) return;
  const n = Math.min(3, errores - 2);
  if (n <= 0) return;
  const ave = typeof aveTema === 'function' ? aveTema() :
  {
    forma: 'ave',
    color: '#2a2018'
  };
  for (let i = 0; i < n; i++)
  {
    const t = ahora * 0.0009 + i * (Math.PI * 2 / 3);
    const x = 220 + Math.cos(t) * 75;
    const y = 128 + Math.sin(t) * 16;
    const k = 0.75 + Math.sin(t) * 0.18; // más grande cuando "se acerca"
    const aleteo = Math.sin(ahora * 0.012 + i * 2) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.8;
    ctx.translate(x, y);
    ctx.scale(k * (Math.cos(t) > 0 ? -1 : 1), k);
    if (ave.forma === 'murcielago')
    {
      // Murciélago: alas con puntas y orejitas
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = ave.color;
      const a = aleteo * 8;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(-3, -7);
      ctx.lineTo(-2, -2);
      ctx.quadraticCurveTo(-9, -8 - a, -18, -4 - a);
      ctx.quadraticCurveTo(-13, -1 - a / 2, -12, 3 - a / 3);
      ctx.quadraticCurveTo(-8, 0, -5, 4);
      ctx.quadraticCurveTo(-2, 2, 0, 5);
      ctx.quadraticCurveTo(2, 2, 5, 4);
      ctx.quadraticCurveTo(8, 0, 12, 3 - a / 3);
      ctx.quadraticCurveTo(13, -1 - a / 2, 18, -4 - a);
      ctx.quadraticCurveTo(9, -8 - a, 2, -2);
      ctx.lineTo(3, -7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      continue;
    }
    if (ave.forma === 'mariposa')
    {
      const s = Math.abs(aleteo) * 2 + 0.2;
      ctx.fillStyle = ave.color;
      ctx.beginPath();
      ctx.ellipse(-5 * s, -3, 6 * s, 5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(5 * s, -3, 6 * s, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5a2a40';
      ctx.fillRect(-0.8, -6, 1.6, 9);
      ctx.restore();
      continue;
    }
    ctx.strokeStyle = ave.color;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -4 - aleteo * 8);
    ctx.quadraticCurveTo(-7, -6 + aleteo * 3, 0, 0);
    ctx.quadraticCurveTo(7, -6 + aleteo * 3, 14, -4 - aleteo * 8);
    ctx.stroke();
    ctx.restore();
  }
}

// ---------- Efectos sobre toda la pantalla ----------
let tiempoFlashFallo = -1e9;
let fuegosDe = -1; // modalInicio de la partida que ya lanzó fuegos
let fuegos = []; // explosiones programadas { t, x, y, color }
const COLORES_FUEGO = ['#e8b23a', '#c4403a', '#2c5d9e', '#3d7a4a', '#f7ecd0'];

function vineta(color, alfa)
{
  const g = ctx.createRadialGradient(ANCHO / 2, ALTO / 2, ALTO * 0.35, ANCHO / 2, ALTO / 2, ANCHO * 0.7);
  g.addColorStop(0, hexA(color, 0));
  g.addColorStop(1, hexA(color, alfa));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ANCHO, ALTO);
}

function explotar(x, y, color)
{
  for (let i = 0; i < 34; i++)
  {
    const a = (i / 34) * Math.PI * 2 + azar(-0.08, 0.08);
    const v = azar(2.6, 4.4);
    particula(
    {
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      color,
      tam: azar(1.8, 3),
      max: azar(55, 80),
      g: 0.05,
      friccion: 0.965
    });
  }
  particula(
  {
    x,
    y,
    color: '#fff7e0',
    tam: 14,
    max: 10,
    g: 0,
    friccion: 1
  });
  tono(azar(140, 200), 0.3, 'triangle', 0.07, 0, 50);
}

function dibujarEfectos()
{
  if (pantalla === 'juego' && palabra)
  {
    // Destello rojo al fallar
    const pf = progreso(tiempoFlashFallo, 450);
    if (pf < 1) vineta(COLOR.rojo, 0.32 * (1 - pf));

    // Latido de peligro cuando solo queda un intento
    if (!resultado && !partidaTerminada && errores === VIDAS - 1)
    {
      const c = (ahora % 1100) / 1100;
      const latido = Math.max(Math.exp(-((c - 0.05) ** 2) / 0.002), 0.7 * Math.exp(-((c - 0.22) ** 2) / 0.002));
      vineta(COLOR.rojo, 0.1 + 0.22 * latido);
    }

    // Fuegos artificiales al ganar la partida
    if (partidaTerminada && resultadoPartida !== 'perdio' && modalVisible() && fuegosDe !== modalInicio)
    {
      fuegosDe = modalInicio;
      if (CONFIG.confeti)
      {
        const n = resultadoPartida === 'perfecto' ? 9 : 5;
        for (let i = 0; i < n; i++)
        {
          const izq = i % 2 === 0;
          fuegos.push(
          {
            t: ahora + 250 + i * azar(300, 480),
            x: izq ? azar(60, 200) : azar(700, 840),
            y: azar(80, 260),
            color: COLORES_FUEGO[i % COLORES_FUEGO.length]
          });
        }
      }
    }
  }
  fuegos = fuegos.filter(f =>
  {
    if (ahora < f.t) return true;
    explotar(f.x, f.y, f.color);
    return false;
  });
}

// Rayos de sol que giran detrás de la hoja del modal cuando se gana
function dibujarRayos(cx, cy, p, color)
{
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ahora * 0.00025);
  ctx.globalAlpha = 0.22 * ease.outCubic(p);
  ctx.fillStyle = color;
  const N = 16,
    R = 560;
  for (let i = 0; i < N; i++)
  {
    const a = (i / N) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R, a, a + Math.PI / N);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Engancha el destello al registro de fallos sin tocar la lógica del juego
const _registrarFalloOriginal = registrarFallo;
registrarFallo = function (tecla)
{
  tiempoFlashFallo = ahora;
  return _registrarFalloOriginal(tecla);
};
