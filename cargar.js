// Carga todas las fuentes, estilos y scripts del juego.
// Para cambiar versiones o agregar archivos, edita solo esta lista.
(function () 
{
  var head = document.head;

  function agregarLink(atributos) {
    var link = document.createElement('link');
    for (var k in atributos) link.setAttribute(k, atributos[k]);
    head.appendChild(link);
  }

  // Fuentes y estilos
  agregarLink({ rel: 'preconnect', href: 'https://fonts.googleapis.com' });
  agregarLink({ rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' });
  agregarLink({
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Patrick+Hand&family=Rye&family=Special+Elite&display=swap'
  });
  agregarLink({ rel: 'stylesheet', href: 'estilos.css?v=10' });

  // Scripts (se ejecutan en este orden)
  var scripts = [
    'palabras.js?v=3',
    'ahorcado.js?v=50',
    'animaciones.js?v=2',
    'escenarios.js?v=1',
    'editor.js?v=2',
    'admin.js?v=5',
    'config.js?v=3'
  ];

  scripts.forEach(function (src) {
    var s = document.createElement('script');
    s.src = src;
    s.async = false; // respeta el orden de la lista
    document.body.appendChild(s);
  });
})();
