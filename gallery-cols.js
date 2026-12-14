/*
 * Galeria em colunas com alturas equalizadas.
 * Cada foto entra na coluna mais curta (ordem de leitura por coluna). Depois, as
 * fotos de cada coluna são esticadas/recortadas em altura para que todas as colunas
 * terminem na mesma linha, deixando o desnível inferior mínimo.
 *
 * Uso: createColumnGallery(containerEl, [{ el: photoDiv, img: imgEl }, ...])
 */
(function () {
  var GAP = 14;

  function columnCount() {
    var w = window.innerWidth;
    if (w >= 1024) return 3;
    if (w >= 600) return 2;
    return 1;
  }

  function createColumnGallery(container, photos) {
    var items = photos.map(function (p) {
      var entry = { el: p.el, ratio: 1.5 };
      var img = p.img;
      if (img.complete && img.naturalWidth) {
        entry.ratio = img.naturalWidth / img.naturalHeight;
      }
      // Proporção real assim que a foto carregar; até lá usa 3:2.
      img.addEventListener('load', function () {
        if (img.naturalWidth && img.naturalHeight) {
          entry.ratio = img.naturalWidth / img.naturalHeight;
          scheduleLayout();
        }
      });
      return entry;
    });

    function layout() {
      var width = container.clientWidth;
      if (!width) return;
      var n = columnCount();
      var colW = (width - GAP * (n - 1)) / n;

      var cols = [];
      for (var c = 0; c < n; c++) cols.push({ items: [], natural: 0 });
      items.forEach(function (p) {
        var col = cols.reduce(function (a, b) { return b.natural < a.natural ? b : a; });
        var h = colW / p.ratio;
        col.natural += (col.items.length ? GAP : 0) + h;
        col.items.push({ p: p, h: h });
      });

      // Altura-alvo: média das alturas naturais (menos recorte no total).
      var used = cols.filter(function (col) { return col.items.length; });
      var target = used.reduce(function (s, col) { return s + col.natural; }, 0) / used.length;

      container.textContent = '';
      var wrap = document.createElement('div');
      wrap.className = 'gallery-cols';
      cols.forEach(function (col) {
        var colEl = document.createElement('div');
        colEl.className = 'gallery-col';
        if (col.items.length) {
          var gaps = GAP * (col.items.length - 1);
          var naturalSum = col.items.reduce(function (s, x) { return s + x.h; }, 0);
          var scale = (target - gaps) / naturalSum;
          col.items.forEach(function (x) {
            x.p.el.style.height = (x.h * scale) + 'px';
            colEl.appendChild(x.p.el);
          });
        }
        wrap.appendChild(colEl);
      });
      container.appendChild(wrap);
    }

    var frame = 0;
    function scheduleLayout() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(layout);
    }

    var lastWidth = container.clientWidth;
    window.addEventListener('resize', function () {
      if (container.clientWidth !== lastWidth) {
        lastWidth = container.clientWidth;
        scheduleLayout();
      }
    });

    container.classList.add('gallery--cols');
    layout();
  }

  window.createColumnGallery = createColumnGallery;
})();
