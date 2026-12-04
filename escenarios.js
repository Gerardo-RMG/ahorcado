// ================================
//   ESCENARIOS POR TEMA
//   Paisaje del cuadro donde está la horca, decoración del fondo y
//   ambiente animado de cada tema (el Viejo Oeste es el desierto original).
//   Usa las utilidades de ahorcado.js (ctx, ahora, ruido, CONFIG, COLOR...).
// ================================

// ---------- Utilidades de dibujo ----------

// Pino de tres pisos. (x, base) = pie del tronco; h = alto total.
function pino(x, base, h, color, tronco, mece = 0)
{
  const w = h * 0.42;
  ctx.save();
  ctx.translate(x, base);
  if (tronco)
  {
    ctx.fillStyle = tronco;
    ctx.fillRect(-h * 0.03, -h * 0.14, h * 0.06, h * 0.14);
  }
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++)
  {
    const y0 = -h * 0.12 - i * h * 0.26; // base de este piso
    const ancho = w * (1 - i * 0.24);
    const dx = mece * (i + 1) * 0.6; // la copa se mece más arriba
    ctx.beginPath();
    ctx.moveTo(-ancho / 2 + dx * 0.4, y0);
    ctx.lineTo(dx, y0 - h * 0.42);
    ctx.lineTo(ancho / 2 + dx * 0.4, y0);
    ctx.quadraticCurveTo(dx * 0.4, y0 + h * 0.035, -ancho / 2 + dx * 0.4, y0);
    ctx.fill();
  }
  ctx.restore();
}

// Árbol frondoso: tronco y copa de varias bolas. colores = [oscuro, medio, claro]
function arbolFrondoso(x, base, k, tronco, colores, mece = 0)
{
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(k, k);
  // Tronco con dos ramas
  ctx.fillStyle = tronco;
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(-4, -60);
  ctx.lineTo(-14, -78);
  ctx.lineTo(-10, -80);
  ctx.lineTo(0, -66);
  ctx.lineTo(10, -84);
  ctx.lineTo(14, -81);
  ctx.lineTo(4, -60);
  ctx.lineTo(7, 0);
  ctx.closePath();
  ctx.fill();
  // Copa: tres capas de bolas, de la más oscura a la más clara
  const bolas = [
    [-24, -86, 24],
    [22, -90, 24],
    [0, -110, 28],
    [-10, -80, 20],
    [12, -78, 20],
    [-26, -104, 18],
    [26, -108, 18]
  ];
  colores.forEach((c, capa) =>
  {
    ctx.fillStyle = c;
    ctx.beginPath();
    bolas.forEach(([bx, by, r], i) =>
    {
      const m = mece * (1 - by / 200) * 0.6;
      const rr = r * (1 - capa * 0.22);
      const ox = -capa * 3,
        oy = -capa * 4;
      ctx.moveTo(bx + m + ox + rr, by + oy);
      ctx.arc(bx + m + ox, by + oy, rr, 0, Math.PI * 2);
    });
    ctx.fill();
  });
  ctx.restore();
}

// Hongo de sombrero rojo con puntitos
function hongo(x, y, k)
{
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.fillStyle = '#f3ead2';
  ctx.fillRect(-3, -10, 6, 10);
  ctx.beginPath();
  ctx.ellipse(0, -10, 10, 7, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#d0433a';
  ctx.fill();
  ctx.fillStyle = '#fff6e6';
  [
    [-5, -13],
    [2, -15],
    [5, -11]
  ].forEach(([a, b]) =>
  {
    ctx.beginPath();
    ctx.arc(a, b, 1.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

// Destello de cuatro puntas
function destello(x, y, r, color, alfa)
{
  ctx.save();
  ctx.globalAlpha *= alfa;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

// Corazón pequeño centrado en (x, y)
function corazon(x, y, r, color)
{
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.9);
  ctx.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.7, -r * 1.2, 0, -r * 0.45);
  ctx.bezierCurveTo(r * 0.7, -r * 1.2, r * 1.4, -r * 0.1, 0, r * 0.9);
  ctx.fill();
  ctx.restore();
}

// Puntos fijos (semilla) para estrellas, flores, etc.
function puntosFijos(n, sem, w, h, y0 = 0)
{
  return Array.from(
  {
    length: n
  }, (_, i) => (
  {
    x: ruido(sem + i * 5.1) * w,
    y: y0 + ruido(sem + i * 7.3 + 2) * h,
    r: ruido(sem + i * 3.7 + 9),
    f: ruido(sem + i * 1.9 + 4) * 6.28
  }));
}

// ================================
//   BOSQUE DE DÍA
// ================================
const FLORES_BOSQUE = puntosFijos(16, 300, 316, 40, 380);

function escenaBosque(W, H, SUELO)
{
  const t = ahora;
  // Cielo celeste que se aclara hacia el horizonte
  const cielo = ctx.createLinearGradient(0, 0, 0, SUELO);
  cielo.addColorStop(0, '#9fd3ea');
  cielo.addColorStop(0.65, '#d4eedf');
  cielo.addColorStop(1, '#eef6d8');
  ctx.fillStyle = cielo;
  ctx.fillRect(0, 0, W, SUELO);

  // Sol con halo
  const sol = ctx.createRadialGradient(262, 58, 6, 262, 58, 70);
  sol.addColorStop(0, 'rgba(255, 246, 200, 0.95)');
  sol.addColorStop(0.3, 'rgba(255, 236, 160, 0.5)');
  sol.addColorStop(1, 'rgba(255, 236, 160, 0)');
  ctx.fillStyle = sol;
  ctx.fillRect(180, 0, 140, 140);
  ctx.beginPath();
  ctx.arc(262, 58, 18, 0, Math.PI * 2);
  ctx.fillStyle = '#fff1b0';
  ctx.fill();

  // Nubes
  const nube = (x, y, k) =>
  {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(x, y, 24 * k, 8 * k, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 9 * k, y - 5 * k, 11 * k, 8 * k, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 8 * k, y - 7 * k, 13 * k, 9 * k, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  const dx = (t * 0.005) % (W + 120);
  nube(dx - 60, 40, 1);
  nube(((dx + 200) % (W + 120)) - 60, 96, 0.7);

  // Pájaros que cruzan el cielo
  const cb = (t % 14000) / 14000;
  if (cb < 0.6)
  {
    const bx = -20 + (cb / 0.6) * (W + 40);
    ctx.strokeStyle = 'rgba(40, 60, 50, 0.7)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    [
      [0, 0],
      [-16, 8],
      [-12, -7]
    ].forEach(([ox, oy], i) =>
    {
      const a = Math.sin(t * 0.015 + i * 2) * 3;
      const x = bx + ox,
        y = 120 + oy + Math.sin(cb * 20 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(x - 5, y - a);
      ctx.quadraticCurveTo(x - 2, y - 2, x, y);
      ctx.quadraticCurveTo(x + 2, y - 2, x + 5, y - a);
      ctx.stroke();
    });
  }

  // Montañas lejanas
  ctx.fillStyle = '#a9cbb4';
  ctx.beginPath();
  ctx.moveTo(0, 270);
  ctx.lineTo(50, 214);
  ctx.lineTo(96, 250);
  ctx.lineTo(150, 196);
  ctx.lineTo(214, 252);
  ctx.lineTo(262, 222);
  ctx.lineTo(W, 250);
  ctx.lineTo(W, SUELO);
  ctx.lineTo(0, SUELO);
  ctx.closePath();
  ctx.fill();

  // Rayos de luz que se cuelan entre los árboles
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++)
  {
    const a = 0.05 + 0.03 * Math.sin(t * 0.0008 + i * 1.7);
    ctx.fillStyle = `rgba(255, 240, 190, ${a})`;
    ctx.beginPath();
    const x0 = 230 + i * 26;
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + 18, 0);
    ctx.lineTo(x0 - 170 + i * 10, SUELO);
    ctx.lineTo(x0 - 210 + i * 10, SUELO);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Hilera de pinos lejanos y otra más cercana
  for (let i = 0; i < 14; i++) pino(i * 24 + (i % 2) * 6, 300 + (i % 3) * 3, 70 + ruido(i + 50) * 30, '#7fae86');
  ctx.fillStyle = '#7fae86';
  ctx.fillRect(0, 298, W, SUELO - 298);
  for (let i = 0; i < 10; i++)
  {
    const x = i * 34 + ruido(i + 80) * 12;
    if (x > 90 && x < 230) continue; // deja libre el centro (la horca)
    pino(x, 336, 90 + ruido(i + 90) * 30, '#4e8a5a', '#5a4630', Math.sin(t * 0.001 + i) * 1.5);
  }

  // Pasto
  const pasto = ctx.createLinearGradient(0, SUELO - 40, 0, H);
  pasto.addColorStop(0, '#86bf5e');
  pasto.addColorStop(1, '#4f8a3c');
  ctx.fillStyle = pasto;
  ctx.beginPath();
  ctx.moveTo(0, SUELO - 18);
  ctx.quadraticCurveTo(W * 0.5, SUELO - 32, W, SUELO - 14);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  // Matitas de pasto que se mecen
  ctx.strokeStyle = '#3f7a30';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 40; i++)
  {
    const x = ruido(i + 200) * W,
      y = SUELO - 10 + ruido(i + 210) * 50;
    const m = Math.sin(t * 0.002 + i) * 1.5;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2 + m, y - 7);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2 + m, y - 6);
  }
  ctx.stroke();
  // Florecitas
  FLORES_BOSQUE.forEach((f, i) =>
  {
    ctx.beginPath();
    ctx.arc(f.x, f.y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = ['#fff6e0', '#f7d04a', '#e98bb0'][i % 3];
    ctx.fill();
  });

  // Árboles grandes a los lados (se mecen con el viento)
  const viento = Math.sin(t * 0.0012) * 2.5;
  pino(18, SUELO + 6, 230, '#2f6a3c', '#5a4026', viento);
  arbolFrondoso(292, SUELO + 10, 1.25, '#6a4a2c', ['#2f6b35', '#43884a', '#5ea35c'], viento);
  // Arbustos y hongos
  ctx.fillStyle = '#3c7a3a';
  ctx.beginPath();
  [
    [58, SUELO + 4, 14],
    [74, SUELO + 2, 11],
    [250, SUELO + 12, 12]
  ].forEach(([x, y, r]) =>
  {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, Math.PI, 0);
  });
  ctx.fill();
  hongo(44, SUELO + 26, 1.1);
  hongo(56, SUELO + 30, 0.7);
  hongo(268, SUELO + 36, 0.9);

  // Mariposa que revolotea
  const mx = 60 + Math.sin(t * 0.0007) * 40,
    my = 300 + Math.sin(t * 0.0013) * 20;
  const ala = Math.abs(Math.sin(t * 0.02));
  ctx.save();
  ctx.translate(mx, my);
  ctx.fillStyle = '#f2a33a';
  ctx.beginPath();
  ctx.ellipse(-3 * ala, -2, 4 * ala + 0.5, 3.5, -0.3, 0, Math.PI * 2);
  ctx.ellipse(3 * ala, -2, 4 * ala + 0.5, 3.5, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(-0.6, -4, 1.2, 6);
  ctx.restore();
}

// ================================
//   NOCHE (bosque bajo la luna)
// ================================
const ESTRELLAS_CUADRO = puntosFijos(70, 500, 316, 260);
const LUCIERNAGAS_CUADRO = puntosFijos(12, 600, 316, 120, 280);

function escenaNoche(W, H, SUELO)
{
  const t = ahora;
  // Cielo nocturno
  const cielo = ctx.createLinearGradient(0, 0, 0, SUELO);
  cielo.addColorStop(0, '#040714');
  cielo.addColorStop(0.55, '#0e1838');
  cielo.addColorStop(1, '#1d2b5a');
  ctx.fillStyle = cielo;
  ctx.fillRect(0, 0, W, SUELO);

  // Estrellas que titilan
  ESTRELLAS_CUADRO.forEach((e, i) =>
  {
    const brillo = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.0008 + e.r * 0.0016) + e.f));
    ctx.globalAlpha = brillo;
    ctx.fillStyle = i % 9 === 0 ? '#ffe9b0' : '#ffffff';
    const r = 0.5 + e.r * 1.1;
    ctx.fillRect(e.x - r / 2, e.y - r / 2, r, r);
    if (e.r > 0.85) destello(e.x, e.y, 4 * brillo, '#ffffff', 0.8);
  });
  ctx.globalAlpha = 1;

  // Estrella fugaz de vez en cuando
  const cf = (t % 9000) / 900;
  if (cf < 1)
  {
    const x = 60 + cf * 150,
      y = 30 + cf * 60;
    const g = ctx.createLinearGradient(x - 50, y - 20, x, y);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, `rgba(255,255,255,${0.9 * (1 - cf)})`);
    ctx.strokeStyle = g;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 50, y - 20);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  // Luna llena con halo y cráteres
  const LX = 250,
    LY = 66,
    LR = 26;
  const halo = ctx.createRadialGradient(LX, LY, LR * 0.8, LX, LY, LR * 4);
  halo.addColorStop(0, 'rgba(255, 244, 210, 0.35)');
  halo.addColorStop(1, 'rgba(255, 244, 210, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(LX - LR * 4, LY - LR * 4, LR * 8, LR * 8);
  const luna = ctx.createRadialGradient(LX - 8, LY - 8, 4, LX, LY, LR);
  luna.addColorStop(0, '#fffbe8');
  luna.addColorStop(1, '#e9dcae');
  ctx.beginPath();
  ctx.arc(LX, LY, LR, 0, Math.PI * 2);
  ctx.fillStyle = luna;
  ctx.fill();
  ctx.fillStyle = 'rgba(170, 155, 110, 0.35)';
  [
    [-8, -6, 6],
    [9, 4, 4],
    [-2, 12, 3.5],
    [10, -11, 3]
  ].forEach(([a, b, r]) =>
  {
    ctx.beginPath();
    ctx.arc(LX + a, LY + b, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Nubes finas que pasan delante de la luna
  const dx = (t * 0.004) % (W + 160);
  [
    [dx - 80, 82, 1],
    [((dx + 210) % (W + 160)) - 80, 140, 0.8]
  ].forEach(([x, y, k]) =>
  {
    ctx.fillStyle = 'rgba(70, 85, 140, 0.55)';
    ctx.beginPath();
    ctx.ellipse(x, y, 34 * k, 6 * k, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 12 * k, y - 4 * k, 18 * k, 5 * k, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(220, 225, 255, 0.12)';
    ctx.beginPath();
    ctx.ellipse(x + 10 * k, y - 6 * k, 16 * k, 2 * k, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Montañas y bosque en silueta (tres capas, cada una más oscura)
  ctx.fillStyle = '#18234a';
  ctx.beginPath();
  ctx.moveTo(0, 262);
  ctx.lineTo(60, 206);
  ctx.lineTo(110, 244);
  ctx.lineTo(170, 190);
  ctx.lineTo(230, 246);
  ctx.lineTo(W, 214);
  ctx.lineTo(W, SUELO);
  ctx.lineTo(0, SUELO);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 15; i++) pino(i * 23 + (i % 2) * 5, 304 + (i % 3) * 3, 66 + ruido(i + 50) * 30, '#111a3a');
  ctx.fillStyle = '#111a3a';
  ctx.fillRect(0, 302, W, SUELO - 302);
  for (let i = 0; i < 10; i++)
  {
    const x = i * 34 + ruido(i + 80) * 12;
    if (x > 90 && x < 230) continue;
    pino(x, 338, 90 + ruido(i + 90) * 30, '#0b1229', null, Math.sin(t * 0.0008 + i) * 1.2);
  }

  // Suelo oscuro con brillo de luna
  const suelo = ctx.createLinearGradient(0, SUELO - 40, 0, H);
  suelo.addColorStop(0, '#16224a');
  suelo.addColorStop(1, '#070b1c');
  ctx.fillStyle = suelo;
  ctx.beginPath();
  ctx.moveTo(0, SUELO - 18);
  ctx.quadraticCurveTo(W * 0.5, SUELO - 32, W, SUELO - 14);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(160, 180, 255, 0.18)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let i = 0; i < 36; i++)
  {
    const x = ruido(i + 200) * W,
      y = SUELO - 10 + ruido(i + 210) * 50;
    const m = Math.sin(t * 0.0015 + i) * 1.2;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2 + m, y - 7);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2 + m, y - 6);
  }
  ctx.stroke();

  // Neblina que se arrastra sobre el suelo
  for (let i = 0; i < 3; i++)
  {
    const x = ((t * (0.008 + i * 0.004) + i * 140) % (W + 240)) - 120;
    const y = SUELO - 6 + i * 12;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 110);
    g.addColorStop(0, 'rgba(180, 195, 255, 0.16)');
    g.addColorStop(1, 'rgba(180, 195, 255, 0)');
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.25);
    ctx.translate(-x, -y);
    ctx.fillRect(x - 110, y - 110, 220, 220);
    ctx.restore();
  }

  // Árbol grande a la izquierda con un búho en la rama
  const viento = Math.sin(t * 0.001) * 1.5;
  ctx.fillStyle = '#060a18';
  ctx.beginPath();
  ctx.moveTo(-6, H);
  ctx.lineTo(4, 120);
  ctx.lineTo(16, 120);
  ctx.lineTo(24, H);
  ctx.closePath();
  ctx.fill();
  // rama
  ctx.beginPath();
  ctx.moveTo(14, 214);
  ctx.quadraticCurveTo(44, 204, 74, 210);
  ctx.lineTo(74, 214);
  ctx.quadraticCurveTo(44, 212, 16, 224);
  ctx.closePath();
  ctx.fill();
  pino(10, 180, 200, '#060a18', null, viento);
  // Búho
  const parpadea = (t % 4200) < 160;
  ctx.save();
  ctx.translate(58, 196);
  ctx.fillStyle = '#2a2f4a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-9, -8);
  ctx.lineTo(-7, -17);
  ctx.lineTo(-3, -11);
  ctx.lineTo(3, -11);
  ctx.lineTo(7, -17);
  ctx.lineTo(9, -8);
  ctx.fill();
  ctx.fillStyle = '#3c4266';
  ctx.beginPath();
  ctx.ellipse(0, 4, 6, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  [-4, 4].forEach(ox =>
  {
    ctx.save();
    ctx.translate(ox, -5);
    ctx.scale(1, parpadea ? 0.15 : 1);
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd35a';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = '#10131f';
    ctx.fill();
    ctx.restore();
  });
  ctx.fillStyle = '#e0a83a';
  ctx.beginPath();
  ctx.moveTo(-1.5, -2);
  ctx.lineTo(1.5, -2);
  ctx.lineTo(0, 1);
  ctx.fill();
  ctx.restore();

  // Árbol de la derecha (silueta)
  pino(298, H, 260, '#060a18', null, viento);

  // Luciérnagas
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  LUCIERNAGAS_CUADRO.forEach((l, i) =>
  {
    const x = l.x + Math.sin(t * 0.0006 + l.f) * 18;
    const y = l.y + Math.cos(t * 0.0009 + l.f * 1.3) * 12;
    const a = Math.max(0, Math.sin(t * 0.002 + l.f * 3));
    if (a <= 0.02) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 8);
    g.addColorStop(0, `rgba(230, 255, 140, ${0.9 * a})`);
    g.addColorStop(1, 'rgba(230, 255, 140, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 8, y - 8, 16, 16);
  });
  ctx.restore();

  // Luz de luna que baña la escena (un poco más clara arriba a la derecha)
  const bano = ctx.createRadialGradient(LX, LY, 20, LX, LY, 360);
  bano.addColorStop(0, 'rgba(200, 210, 255, 0.08)');
  bano.addColorStop(1, 'rgba(0, 0, 20, 0.18)');
  ctx.fillStyle = bano;
  ctx.fillRect(0, 0, W, H);
}

// ================================
//   ALGODÓN (tierra de dulces)
// ================================
const DESTELLOS_ALGODON = puntosFijos(18, 700, 316, 240);

function escenaAlgodon(W, H, SUELO)
{
  const t = ahora;
  const cielo = ctx.createLinearGradient(0, 0, 0, SUELO);
  cielo.addColorStop(0, '#f6b8d6');
  cielo.addColorStop(0.5, '#e3c8f5');
  cielo.addColorStop(1, '#fde6ee');
  ctx.fillStyle = cielo;
  ctx.fillRect(0, 0, W, SUELO);

  // Arcoíris pastel
  ['#ffb3c1', '#ffd6a5', '#fdffb6', '#caffbf', '#a0e7ff', '#cdb4ff'].forEach((c, i) =>
  {
    ctx.beginPath();
    ctx.arc(W / 2 + 20, SUELO + 20, 210 - i * 9, Math.PI, 0);
    ctx.strokeStyle = c;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 9;
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  // Destellos que titilan
  DESTELLOS_ALGODON.forEach(d =>
  {
    const a = Math.max(0, Math.sin(t * 0.0025 + d.f));
    destello(d.x, d.y, 3 + d.r * 4, '#ffffff', a * 0.9);
  });

  // Nubes de algodón de azúcar
  const nube = (x, y, k, color) =>
  {
    ctx.fillStyle = color;
    ctx.beginPath();
    [
      [0, 0, 16],
      [-16, 4, 12],
      [16, 4, 12],
      [-8, -8, 12],
      [9, -9, 13]
    ].forEach(([a, b, r]) =>
    {
      ctx.moveTo(x + a * k + r * k, y + b * k);
      ctx.arc(x + a * k, y + b * k, r * k, 0, Math.PI * 2);
    });
    ctx.fill();
  };
  const dx = (t * 0.006) % (W + 120);
  nube(dx - 60, 50, 1, 'rgba(255, 255, 255, 0.9)');
  nube(((dx + 170) % (W + 120)) - 60, 118, 0.75, 'rgba(255, 220, 238, 0.95)');

  // Colinas redondas
  ctx.fillStyle = '#bfeedd';
  ctx.beginPath();
  ctx.moveTo(0, SUELO);
  ctx.quadraticCurveTo(60, 250, 140, 300);
  ctx.quadraticCurveTo(220, 240, W, 290);
  ctx.lineTo(W, SUELO);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffc6dc';
  ctx.beginPath();
  ctx.moveTo(0, 320);
  ctx.quadraticCurveTo(110, 280, 200, 330);
  ctx.quadraticCurveTo(260, 300, W, 320);
  ctx.lineTo(W, SUELO);
  ctx.lineTo(0, SUELO);
  ctx.closePath();
  ctx.fill();

  // Suelo de menta con rayitas de caramelo
  const suelo = ctx.createLinearGradient(0, SUELO - 30, 0, H);
  suelo.addColorStop(0, '#c9f2df');
  suelo.addColorStop(1, '#9fdcc2');
  ctx.fillStyle = suelo;
  ctx.beginPath();
  ctx.moveTo(0, SUELO - 16);
  ctx.quadraticCurveTo(W * 0.5, SUELO - 30, W, SUELO - 12);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 150, 190, 0.5)';
  for (let i = 0; i < 14; i++)
  {
    ctx.beginPath();
    ctx.arc(ruido(i + 760) * W, SUELO + 6 + ruido(i + 770) * 40, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Árboles de algodón de azúcar
  const algodon = (x, base, k, color) =>
  {
    ctx.fillStyle = '#fff4f8';
    ctx.fillRect(x - 2 * k, base - 70 * k, 4 * k, 70 * k);
    const m = Math.sin(t * 0.0012 + x) * 2;
    nube(x + m, base - 82 * k, k * 1.1, color);
  };
  algodon(30, SUELO + 8, 1.3, '#ff9ec7');
  algodon(64, SUELO - 2, 0.8, '#c7a6ff');

  // Paletas (chupetines) de espiral que giran despacio
  const paleta = (x, base, k, c1, c2) =>
  {
    ctx.fillStyle = '#fffaf2';
    ctx.fillRect(x - 1.8 * k, base - 60 * k, 3.6 * k, 60 * k);
    ctx.save();
    ctx.translate(x, base - 70 * k);
    ctx.rotate(t * 0.0008);
    ctx.beginPath();
    ctx.arc(0, 0, 16 * k, 0, Math.PI * 2);
    ctx.fillStyle = c1;
    ctx.fill();
    ctx.strokeStyle = c2;
    ctx.lineWidth = 3.4 * k;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 6; a += 0.2)
    {
      const r = (a / (Math.PI * 6)) * 14 * k;
      if (a === 0) ctx.moveTo(0, 0);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.stroke();
    ctx.restore();
  };
  paleta(282, SUELO + 12, 1.3, '#fff0f6', '#ff6fa8');
  paleta(252, SUELO + 2, 0.8, '#f3fff9', '#5cc9a7');

  // Corazoncitos que suben
  for (let i = 0; i < 5; i++)
  {
    const ciclo = 6000 + i * 700;
    const f = ((t + i * 1300) % ciclo) / ciclo;
    const x = 20 + ruido(i + 800) * (W - 40) + Math.sin(f * 12 + i) * 6;
    const y = SUELO - f * 260;
    ctx.globalAlpha = Math.sin(f * Math.PI) * 0.6;
    corazon(x, y, 5 + (i % 3), '#ff7fb0');
  }
  ctx.globalAlpha = 1;
}

// ================================
//   DECORACIÓN DEL FONDO (todo el canvas)
//   Se dibuja encima del papel y debajo de todo lo demás.
// ================================
const ESTRELLAS_FONDO = puntosFijos(90, 900, 900, 600);
const PINOS_FONDO = Array.from(
{
  length: 26
}, (_, i) => (
{
  x: i * 36 + ruido(i + 950) * 20,
  h: 50 + ruido(i + 960) * 60
}));

function dibujarFondoTema()
{
  const tema = CONFIG.tema;
  if (tema === 'noche')
  {
    // Estrellas en todo el fondo
    ESTRELLAS_FONDO.forEach(e =>
    {
      const b = 0.15 + 0.55 * Math.abs(Math.sin(ahora * (0.0005 + e.r * 0.001) + e.f));
      ctx.globalAlpha = b;
      ctx.fillStyle = '#dfe6ff';
      const r = 0.6 + e.r * 1.2;
      ctx.fillRect(e.x, e.y, r, r);
    });
    ctx.globalAlpha = 1;
    // Luna creciente en la esquina superior izquierda
    const halo = ctx.createRadialGradient(54, 46, 10, 54, 46, 70);
    halo.addColorStop(0, 'rgba(255, 240, 200, 0.18)');
    halo.addColorStop(1, 'rgba(255, 240, 200, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 130, 120);
    ctx.save();
    // Recorte: todo menos el círculo que "muerde" la luna
    ctx.beginPath();
    ctx.rect(0, 0, 130, 120);
    ctx.arc(62, 40, 15, 0, Math.PI * 2);
    ctx.clip('evenodd');
    ctx.beginPath();
    ctx.arc(54, 46, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#f6ecc6';
    ctx.fill();
    ctx.restore();
    // Bosque en silueta a lo largo del borde inferior
    PINOS_FONDO.forEach((p, i) => pino(p.x, ALTO, p.h, 'rgba(4, 7, 16, 0.55)', null, Math.sin(ahora * 0.0007 + i) * 0.8));
  }
  else if (tema === 'bosque')
  {
    // Hilera de pinos suaves en el borde inferior
    PINOS_FONDO.forEach((p, i) => pino(p.x, ALTO, p.h, 'rgba(40, 80, 30, 0.16)', null, Math.sin(ahora * 0.0008 + i) * 1));
    // Enredaderas con hojitas en las esquinas de arriba
    [
      [14, 1],
      [ANCHO - 14, -1]
    ].forEach(([x0, l]) =>
    {
      ctx.strokeStyle = 'rgba(60, 100, 40, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0, 12);
      ctx.bezierCurveTo(x0 + l * 30, 60, x0 + l * 4, 110, x0 + l * 24, 170);
      ctx.stroke();
      for (let i = 0; i < 6; i++)
      {
        const y = 30 + i * 24,
          x = x0 + l * (12 + Math.sin(i * 1.7) * 10);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(l * (0.6 + Math.sin(ahora * 0.0015 + i) * 0.15));
        ctx.fillStyle = i % 2 ? 'rgba(70, 130, 50, 0.55)' : 'rgba(95, 155, 65, 0.55)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });
  }
  else if (tema === 'rosa')
  {
    // Lunares suaves y corazones fijos sobre el papel
    for (let i = 0; i < 26; i++)
    {
      const x = ruido(i + 1000) * ANCHO,
        y = ruido(i + 1010) * ALTO;
      if (i % 3 === 0)
      {
        ctx.globalAlpha = 0.14;
        corazon(x, y, 6 + ruido(i) * 4, '#c0507a');
      }
      else
      {
        ctx.beginPath();
        ctx.arc(x, y, 3 + ruido(i + 3) * 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
}

// ================================
//   AMBIENTE ANIMADO (sobre el papel, detrás de las pantallas)
//   Devuelve true si el tema tiene su propio ambiente.
// ================================
const HOJAS_CAEN = Array.from(
{
  length: 12
}, (_, i) => (
{
  x: ruido(i + 1100) * ANCHO,
  v: 0.018 + ruido(i + 1110) * 0.02,
  f: ruido(i + 1120) * 6.28,
  c: ['#5f9a3e', '#8bb34a', '#c9a23a', '#b9652e'][i % 4],
  k: 0.8 + ruido(i + 1130) * 0.6
}));
const LUCIERNAGAS_FONDO = puntosFijos(18, 1200, 900, 600);
const BURBUJAS = Array.from(
{
  length: 12
}, (_, i) => (
{
  x: ruido(i + 1300) * ANCHO,
  v: 0.012 + ruido(i + 1310) * 0.015,
  f: ruido(i + 1320) * 6.28,
  r: 4 + ruido(i + 1330) * 9
}));

function ambienteTema()
{
  const tema = CONFIG.tema;
  if (tema === 'bosque')
  {
    // Hojas que caen girando y meciéndose
    HOJAS_CAEN.forEach((h, i) =>
    {
      const y = ((ahora * h.v + h.f * 100) % (ALTO + 60)) - 30;
      const x = h.x + Math.sin(ahora * 0.0012 + h.f) * 30;
      ctx.save();
      ctx.globalAlpha = 0.75;
      ctx.translate(x, y);
      ctx.rotate(Math.sin(ahora * 0.002 + i) * 1.2);
      ctx.scale(h.k, h.k * (0.6 + 0.4 * Math.abs(Math.cos(ahora * 0.003 + i))));
      ctx.fillStyle = h.c;
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.quadraticCurveTo(6, 0, 0, 7);
      ctx.quadraticCurveTo(-6, 0, 0, -7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(40, 60, 20, 0.5)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(0, 8);
      ctx.stroke();
      ctx.restore();
    });
    return true;
  }
  if (tema === 'noche')
  {
    // Luciérnagas que flotan por todo el fondo
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    LUCIERNAGAS_FONDO.forEach(l =>
    {
      const x = l.x + Math.sin(ahora * 0.0004 + l.f) * 40;
      const y = l.y + Math.cos(ahora * 0.0005 + l.f * 1.7) * 26;
      const a = Math.max(0, Math.sin(ahora * 0.0018 + l.f * 3));
      if (a <= 0.02) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 10);
      g.addColorStop(0, `rgba(220, 255, 130, ${0.55 * a})`);
      g.addColorStop(1, 'rgba(220, 255, 130, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 10, y - 10, 20, 20);
    });
    ctx.restore();
    // Estrella fugaz que cruza el fondo de vez en cuando
    const f = (ahora % 13000) / 1100;
    if (f < 1)
    {
      const x = 620 + f * 240,
        y = 20 + f * 90;
      const g = ctx.createLinearGradient(x - 80, y - 30, x, y);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(1, `rgba(255,255,255,${0.8 * (1 - f)})`);
      ctx.strokeStyle = g;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 80, y - 30);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    return true;
  }
  if (tema === 'rosa')
  {
    // Burbujas de jabón que suben
    BURBUJAS.forEach((b, i) =>
    {
      const y = ALTO + 20 - ((ahora * b.v + b.f * 120) % (ALTO + 40));
      const x = b.x + Math.sin(ahora * 0.001 + b.f) * 20;
      ctx.beginPath();
      ctx.arc(x, y, b.r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 200, 230, 0.12)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - b.r * 0.35, y - b.r * 0.35, b.r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fill();
    });
    return true;
  }
  return false; // Viejo Oeste: polvo y planta rodadora (animaciones.js)
}

// Forma de las aves que rondan la horca según el tema
//   noche: murciélagos · bosque: cuervos · algodón: mariposas · oeste: buitres
function aveTema()
{
  return {
    noche:
    {
      forma: 'murcielago',
      color: '#04060c'
    },
    bosque:
    {
      forma: 'ave',
      color: '#141a12'
    },
    rosa:
    {
      forma: 'mariposa',
      color: '#e0609a'
    }
  } [CONFIG.tema] ||
  {
    forma: 'ave',
    color: '#2a2018'
  };
}
