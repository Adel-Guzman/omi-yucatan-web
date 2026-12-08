(function () {
  // 1. Fechas importantes: avanza automáticamente a la siguiente fecha cuando pasa la actual
  try {
    var items = document.querySelectorAll('#tl li');
    var nextBanner = document.getElementById('next-banner');

    if (items.length) {
      var now = new Date();
      var nextItem = null;

      items.forEach(function (li) {
        var dateStr = li.getAttribute('data-date');
        if (!dateStr) return;
        var d = new Date(dateStr + 'T23:59:59');
        var dSpan = li.querySelector('.d');

        if (d < now) {
          li.classList.add('past');
          if (dSpan) {
            var doneTag = document.createElement('span');
            doneTag.className = 'tag done';
            doneTag.textContent = 'Finalizada';
            dSpan.appendChild(doneTag);
          }
        } else if (!nextItem) {
          nextItem = li;
          li.classList.add('next-up');
          if (dSpan) {
            var nextTag = document.createElement('span');
            nextTag.className = 'tag';
            nextTag.textContent = 'Próxima etapa';
            dSpan.appendChild(nextTag);
          }
        }
      });

      if (nextBanner) {
        if (nextItem) {
          var fechaTxt = nextItem.querySelector('.d').childNodes[0].textContent.trim();
          var tituloTxt = nextItem.querySelector('b').textContent.trim();
          nextBanner.innerHTML =
            '<div><span class="nb-label">Siguiente fecha en el calendario</span><b>' + tituloTxt + '</b></div>' +
            '<span class="nb-date">' + fechaTxt + '</span>';
        } else {
          nextBanner.innerHTML =
            '<div><span class="nb-label">Calendario 2026–2027</span><b>Todas las etapas programadas han concluido</b></div>';
        }
      }
    }
  } catch (e) {}

  // 2. Galería limpia sin títulos (en galeria.html)
  var galleryEl = document.getElementById('gallery');
  if (galleryEl) {
    var PHOTOS = [
      { src: 'Galeria/2026/Imagen1.jpg', year: '2026' },
      { src: 'Galeria/2026/Imagen2.jpg', year: '2026' },
      { src: 'Galeria/2026/Imagen3.jpg', year: '2026' },
      { src: 'Galeria/2026/Imagen4.jpg', year: '2026' },
      { src: 'Galeria/2026/imagen5.jpg', year: '2026' },
      { src: 'Galeria/2025/Imagen1.jpg', year: '2025' },
      { src: 'Galeria/2025/Imagen2.jpg', year: '2025' },
      { src: 'Galeria/2025/Imagen3.jpg', year: '2025' },
      { src: 'Galeria/2025/Imagen4.jpg', year: '2025' },
      { src: 'Galeria/2025/Imagen5.jpg', year: '2025' },
      { src: 'Galeria/2025/Imagen6.jpg', year: '2025' },
      { src: 'Galeria/2025/Imagen7.jpg', year: '2025' }
    ];

    var lb = document.getElementById('lb');
    var lbi = document.getElementById('lbi');
    var lbx = document.getElementById('lbx');
    var tabBtns = document.querySelectorAll('.tab-btn');

    function openLightbox(src) {
      lbi.src = src;
      lb.classList.add('on');
    }

    function closeLightbox() {
      lb.classList.remove('on');
      lbi.src = '';
    }

    if (lb) {
      lb.addEventListener('click', function (e) {
        if (e.target !== lbi) closeLightbox();
      });
    }
    if (lbx) lbx.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLightbox();
    });

    function renderGallery(filterYear) {
      galleryEl.innerHTML = '';
      var list = filterYear === 'all'
        ? PHOTOS
        : PHOTOS.filter(function (p) { return p.year === filterYear; });

      list.forEach(function (p) {
        var btn = document.createElement('button');
        btn.className = 'tile';
        btn.type = 'button';
        btn.setAttribute('aria-label', 'Ampliar fotografía');

        var img = document.createElement('img');
        img.loading = 'lazy';
        img.src = p.src;
        img.alt = 'Fotografía OMI Yucatán ' + p.year;
        img.onerror = function () {
          btn.style.display = 'none';
        };

        btn.appendChild(img);
        btn.addEventListener('click', function () {
          openLightbox(p.src);
        });
        galleryEl.appendChild(btn);
      });
    }

    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        tabBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        renderGallery(btn.getAttribute('data-year'));
      });
    });

    renderGallery('2026');
  }

  // 3. Fondo Matrix en la portada (index.html)
  var canvas = document.getElementById('hero-graph');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var phrase = "OMI·YUCATÁN·";
    var cols = [];
    var colWidth = 17;
    var fontSize = 15;
    var rafId = null;

    function initMatrix() {
      var rect = canvas.parentElement.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var w = rect.width;
      var h = rect.height;
      var count = Math.ceil(w / colWidth);
      cols = [];
      for (var i = 0; i < count; i++) {
        cols.push({
          x: i * colWidth,
          y: Math.random() * -h,
          speed: 1.4 + Math.random() * 1.9,
          trail: 26 + Math.floor(Math.random() * 16),
          isWord: i % 3 === 0,
          offset: Math.floor(Math.random() * phrase.length)
        });
      }
    }

    function drawMatrix() {
      var rect = canvas.parentElement.getBoundingClientRect();
      var w = rect.width;
      var h = rect.height;
      ctx.fillStyle = 'rgba(6, 20, 46, 0.16)';
      ctx.fillRect(0, 0, w, h);
      ctx.font = '700 ' + fontSize + 'px "JetBrains Mono", monospace';

      for (var i = 0; i < cols.length; i++) {
        var c = cols[i];
        var headIdx = Math.floor(c.y / fontSize);
        for (var t = 0; t < c.trail; t++) {
          var row = headIdx - t;
          var py = row * fontSize;
          if (py < -fontSize || py > h + fontSize) continue;

          var alpha = Math.max(0, 1 - t / c.trail);
          var ch;
          if (c.isWord) {
            var idx = ((row + c.offset) % phrase.length + phrase.length) % phrase.length;
            ch = phrase[idx];
            ctx.fillStyle = t === 0
              ? 'rgba(255, 245, 200, 0.98)'
              : 'rgba(242, 183, 5, ' + (alpha * 0.85).toFixed(3) + ')';
          } else {
            ch = ((row + c.offset) & 1) === 0 ? '0' : '1';
            ctx.fillStyle = t === 0
              ? 'rgba(210, 255, 254, 0.95)'
              : 'rgba(60, 196, 194, ' + (alpha * 0.72).toFixed(3) + ')';
          }
          ctx.fillText(ch, c.x, py);
        }

        c.y += c.speed;
        if ((c.y - c.trail * fontSize) > h) {
          c.y = -Math.random() * 180;
        }
      }

      rafId = window.requestAnimationFrame(drawMatrix);
    }

    initMatrix();
    drawMatrix();
    window.addEventListener('resize', function () {
      if (rafId) window.cancelAnimationFrame(rafId);
      initMatrix();
      drawMatrix();
    });
  }

  // 4. Modal de Perfil en Salón de la Fama (salon-de-la-fama.html)
  var hofModal = document.getElementById('hof-modal');
  if (hofModal) {
    var hofClose = document.getElementById('hof-close');
    var hofAvatar = document.getElementById('hof-avatar');
    var hofName = document.getElementById('hof-name');
    var hofSchool = document.getElementById('hof-school');
    var hofState = document.getElementById('hof-state');
    var hofList = document.getElementById('hof-list');

    function closeHofModal() {
      hofModal.classList.remove('on');
    }

    document.querySelectorAll('.btn-profile').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-name') || '';
        var school = btn.getAttribute('data-school') || 'Yucatán';
        var state = btn.getAttribute('data-state') || 'Yucatán';
        var achievements = (btn.getAttribute('data-achievements') || '').split('|');

        var parts = name.trim().split(/\s+/);
        var initials = parts.length >= 2
          ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
          : name.slice(0, 2).toUpperCase();

        hofAvatar.textContent = initials;
        hofName.textContent = name;
        hofSchool.textContent = school;
        hofState.textContent = state;
        hofList.innerHTML = '';

        achievements.forEach(function (item) {
          if (!item.trim()) return;
          var li = document.createElement('li');
          li.textContent = item.trim();
          hofList.appendChild(li);
        });

        hofModal.classList.add('on');
      });
    });

    if (hofClose) hofClose.addEventListener('click', closeHofModal);
    hofModal.addEventListener('click', function (e) {
      if (e.target === hofModal) closeHofModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeHofModal();
    });
  }
})();
