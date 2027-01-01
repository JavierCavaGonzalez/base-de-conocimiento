// Lo que se mueve al leer. Nada de esto cambia la altura de la página: el texto no salta.
(() => {
  const raiz = document.documentElement;

  // Al ir a un apartado manda scroll-padding-top (tema.scss). El ajuste que trae Quarto lo sumaría otra vez.
  addEventListener('hashchange', (e) => e.stopImmediatePropagation(), true);

  document.addEventListener('DOMContentLoaded', () => {
    // Cada celda lleva el nombre de su columna: en el móvil las tablas se leen como fichas.
    document.querySelectorAll('main table').forEach((t) => {
      const nombres = [...t.querySelectorAll('thead th')].map((th) => th.textContent.trim());
      if (nombres.length < 2) return;
      t.querySelectorAll('tbody tr').forEach((tr) =>
        [...tr.children].forEach((c, i) => {
          c.dataset.dato = nombres[i] || '';
          // Un solo hijo por celda: así la etiqueta va a un lado y el dato al otro.
          const dentro = document.createElement('span');
          dentro.append(...c.childNodes);
          c.append(dentro);
        }),
      );
    });

    // «En esta página», plegado, donde no cabe a un lado.
    const indice = document.querySelector('#TOC > ul');
    const titulo = document.getElementById('title-block-header');
    if (indice && titulo) {
      const d = document.createElement('details');
      d.className = 'en-pagina';
      d.innerHTML = '<summary>En esta página</summary><ul></ul>';
      indice.querySelectorAll('a').forEach((a) => {
        const li = document.createElement('li');
        const copia = document.createElement('a');
        copia.href = a.getAttribute('href');
        copia.textContent = a.textContent;
        copia.addEventListener('click', (e) => {
          // Primero se pliega y luego se baja: al revés, la página cambia de alto a mitad de camino.
          e.preventDefault();
          d.open = false;
          history.pushState(null, '', copia.hash);
          document.getElementById(decodeURIComponent(copia.hash.slice(1)))?.scrollIntoView();
        });
        li.append(copia);
        d.lastChild.append(li);
      });
      titulo.append(d);
    }

    // Cuánto llevas leído, y la barra de arriba fuera al bajar en el móvil.
    const cab = document.getElementById('quarto-header');
    const texto = document.getElementById('quarto-document-content');
    const linea = document.createElement('div');
    linea.className = 'leido';
    if (cab && document.querySelector('.titulo-numero')) cab.append(linea);
    const estrecho = matchMedia('(max-width: 991.98px)');
    let antes = scrollY;
    let pedido = 0;
    const mirar = () => {
      pedido = 0;
      const y = Math.max(0, scrollY);
      if (linea.isConnected) {
        const fin = texto.offsetTop + texto.offsetHeight - innerHeight;
        linea.style.setProperty('--leido', fin > 0 ? Math.min(1, y / fin).toFixed(4) : 1);
      }
      const abierto = document.querySelector('#navbarCollapse.show, #quarto-sidebar.show');
      if (!estrecho.matches || y < 120) delete raiz.dataset.cab;
      else if (!abierto && Math.abs(y - antes) > 6) {
        if (y > antes) raiz.dataset.cab = 'fuera';
        else delete raiz.dataset.cab;
      }
      if (Math.abs(y - antes) > 6) antes = y;
    };
    addEventListener('scroll', () => { pedido ||= requestAnimationFrame(mirar); }, { passive: true });
    addEventListener('resize', mirar);
    mirar();
  });
})();
