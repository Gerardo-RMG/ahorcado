// ================================
//   EDITOR DE PALABRAS
//   Ventana para cambiar, borrar y agregar palabras en cada categoría.
//   Los cambios se guardan en el navegador (ver guardarPalabras en ahorcado.js).
// ================================

const MIN_LETRAS = 3;
const MAX_LETRAS = 14;
const MAX_POR_NIVEL = 20; // 20 fáciles + 20 normales + 20 difíciles = 60 por categoría
let categoriaEditor = CATEGORIAS[0];
let editorEl = null;

function editorAbierto()
{
  return !!editorEl && !editorEl.hidden;
}

// Pasa a mayúsculas y quita tildes (la Ñ se respeta)
function normalizarPalabra(txt)
{
  return txt.trim().toUpperCase()
    .replace(/Ñ/g, '\u0001')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\u0001/g, 'Ñ');
}

// Devuelve un mensaje de error, o '' si la palabra sirve
function validarPalabra(p, lista, ignorar = -1)
{
  if (!p) return 'Escribe una palabra.';
  if (/\s/.test(p)) return 'Solo una palabra, sin espacios.';
  if (![...p].every(l => LETRAS.includes(l))) return 'Usa solo letras (A-Z y Ñ).';
  const n = [...p].length;
  if (n < MIN_LETRAS) return `Debe tener al menos ${MIN_LETRAS} letras.`;
  if (n > MAX_LETRAS) return `Máximo ${MAX_LETRAS} letras para que quepa en pantalla.`;
  if (lista.some((x, i) => x === p && i !== ignorar)) return `${p} ya está en esta categoría.`;
  // Cada nivel admite como máximo 20 palabras (60 por categoría)
  const nivel = nivelDe(p);
  const enNivel = lista.filter((x, i) => i !== ignorar && nivelDe(x) === nivel).length;
  if (enNivel >= MAX_POR_NIVEL)
  {
    return `${NOMBRE_NIVEL[nivel]} ya tiene ${MAX_POR_NIVEL} palabras. Borra una para poder meter ${p}.`;
  }
  return '';
}

function crearEditor()
{
  editorEl = document.createElement('div');
  editorEl.className = 'editor-fondo';
  editorEl.hidden = true;
  editorEl.innerHTML = `
    <div class="editor-hoja" role="dialog" aria-modal="true" aria-labelledby="editor-titulo">
      <button class="editor-cerrar" type="button" aria-label="Cerrar">×</button>
      <h2 id="editor-titulo">Editar palabras</h2>
      <div class="editor-cats" role="tablist"></div>
      <form class="editor-agregar">
        <input type="text" maxlength="${MAX_LETRAS + 4}" placeholder="Nueva palabra…" autocomplete="off" spellcheck="false">
        <button type="submit">Agregar</button>
      </form>
      <p class="editor-msg" aria-live="polite"></p>
      <p class="editor-ayuda">Máximo 20 palabras por nivel (60 por categoría). Si un nivel está lleno, borra una para agregar otra. Clic en una palabra para cambiarla · × para borrarla.</p>
      <div class="editor-columnas"></div>
      <div class="editor-pie">
        <button type="button" class="editor-restaurar">Restaurar originales de esta categoría</button>
        <button type="button" class="editor-listo">Listo</button>
      </div>
    </div>`;
  document.body.appendChild(editorEl);

  const form = editorEl.querySelector('.editor-agregar');
  const input = form.querySelector('input');
  form.addEventListener('submit', e =>
  {
    e.preventDefault();
    const lista = listasPalabras[categoriaEditor];
    const p = normalizarPalabra(input.value);
    const error = validarPalabra(p, lista);
    if (error) return mensaje(error, true);
    lista.push(p);
    aplicarCambios();
    input.value = '';
    mensaje(`${p} agregada a ${NOMBRE_NIVEL[nivelDe(p)]}.`);
  });

  editorEl.querySelector('.editor-cerrar').addEventListener('click', cerrarEditor);
  editorEl.querySelector('.editor-listo').addEventListener('click', cerrarEditor);
  editorEl.querySelector('.editor-restaurar').addEventListener('click', () =>
  {
    if (!confirm(`¿Volver a las palabras originales de "${categoriaEditor}"? Se pierden tus cambios en esta categoría.`)) return;
    listasPalabras[categoriaEditor] = [...ORIGINALES[categoriaEditor]];
    aplicarCambios();
    mensaje('Categoría restaurada.');
  });
  // Clic fuera de la hoja cierra
  editorEl.addEventListener('mousedown', e =>
  {
    if (e.target === editorEl) cerrarEditor();
  });
  editorEl.addEventListener('keydown', e =>
  {
    if (e.key === 'Escape' && !e.target.classList.contains('editor-edita')) cerrarEditor();
  });
}

function mensaje(txt, error = false)
{
  const m = editorEl.querySelector('.editor-msg');
  m.textContent = txt;
  m.classList.toggle('error', error);
}

function aplicarCambios()
{
  guardarPalabras();
  reconstruirBanco();
  pintarEditor();
}

function pintarEditor()
{
  // Pestañas de categorías
  const cats = editorEl.querySelector('.editor-cats');
  cats.innerHTML = '';
  CATEGORIAS.forEach(c =>
  {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', c === categoriaEditor);
    b.textContent = `${c} (${listasPalabras[c].length})`;
    b.addEventListener('click', () =>
    {
      categoriaEditor = c;
      mensaje('');
      pintarEditor();
    });
    cats.appendChild(b);
  });

  // Tres columnas: Fácil, Normal, Difícil
  const cols = editorEl.querySelector('.editor-columnas');
  cols.innerHTML = '';
  const lista = listasPalabras[categoriaEditor];
  NIVELES.forEach(n =>
  {
    const col = document.createElement('section');
    const indices = lista.map((p, i) => i).filter(i => nivelDe(lista[i]) === n);
    const lleno = indices.length >= MAX_POR_NIVEL;
    col.className = 'editor-col nivel-' + n + (lleno ? ' lleno' : '');
    col.innerHTML = `<h3>${NOMBRE_NIVEL[n]} <small>${DETALLE_NIVEL[n].split(': ')[1]} · ` +
      `<b>${indices.length}/${MAX_POR_NIVEL}</b>${lleno ? ' lleno' : ''}</small></h3>`;
    const ul = document.createElement('ul');
    if (!indices.length)
    {
      const vacio = document.createElement('li');
      vacio.className = 'editor-vacio';
      vacio.textContent = 'Sin palabras';
      ul.appendChild(vacio);
    }
    indices.forEach(i => ul.appendChild(fichaPalabra(i)));
    col.appendChild(ul);
    cols.appendChild(col);
  });
}

function fichaPalabra(i)
{
  const lista = listasPalabras[categoriaEditor];
  const li = document.createElement('li');
  li.className = 'editor-ficha';
  const txt = document.createElement('button');
  txt.type = 'button';
  txt.className = 'editor-texto';
  txt.textContent = lista[i];
  txt.title = 'Clic para cambiarla';
  txt.addEventListener('click', () => editarFicha(li, i));
  const borrar = document.createElement('button');
  borrar.type = 'button';
  borrar.className = 'editor-borrar';
  borrar.textContent = '×';
  borrar.setAttribute('aria-label', `Borrar ${lista[i]}`);
  borrar.addEventListener('click', () =>
  {
    const p = lista[i];
    lista.splice(i, 1);
    aplicarCambios();
    mensaje(`${p} borrada.`);
  });
  li.append(txt, borrar);
  return li;
}

// Cambia la ficha por un cuadro de texto para reescribir la palabra
function editarFicha(li, i)
{
  const lista = listasPalabras[categoriaEditor];
  const original = lista[i];
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'editor-edita';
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
    const p = normalizarPalabra(input.value);
    if (p === original)
    {
      terminado = true;
      return pintarEditor();
    }
    const error = validarPalabra(p, lista, i);
    if (error)
    {
      mensaje(error, true);
      input.focus();
      return;
    }
    terminado = true;
    lista[i] = p;
    aplicarCambios();
    mensaje(`${original} → ${p}` + (nivelDe(p) !== nivelDe(original) ? ` (ahora en ${NOMBRE_NIVEL[nivelDe(p)]})` : ''));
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
      terminado = true;
      mensaje('');
      pintarEditor();
    }
  });
  input.addEventListener('blur', () =>
  {
    if (!terminado) guardar();
    if (!terminado)
    {
      terminado = true;
      pintarEditor();
    }
  });
}

function abrirEditor()
{
  if (!editorEl) crearEditor();
  // Abre en la categoría elegida en el menú, si hay solo una
  if (categoriasActivas.size === 1) categoriaEditor = [...categoriasActivas][0];
  mensaje('');
  pintarEditor();
  editorEl.hidden = false;
  editorEl.querySelector('.editor-agregar input').focus();
}

function cerrarEditor()
{
  if (!editorEl) return;
  editorEl.hidden = true;
  sonido('click');
  canvas.focus && canvas.focus();
}
