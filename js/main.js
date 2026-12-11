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

  // 2. Galería visual dinámica: Mosaico Bento + Carrusel Panorámico + Lightbox con navegación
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

    var currentList = [];
    var currentIndex = 0;
    var currentYear = 'all';
    var currentView = 'bento';

    var stageEl = document.getElementById('gallery-stage');
    var stageImg = document.getElementById('stage-img');
    var stageThumbs = document.getElementById('stage-thumbs');
    var stagePrev = document.getElementById('stage-prev');
    var stageNext = document.getElementById('stage-next');

    var lb = document.getElementById('lb');
    var lbi = document.getElementById('lbi');
    var lbx = document.getElementById('lbx');
    var lbPrev = document.getElementById('lb-prev');
    var lbNext = document.getElementById('lb-next');

    var tabBtns = document.querySelectorAll('.tab-btn');
    var viewBtns = document.querySelectorAll('.view-btn');

    function setStageIndex(idx) {
      if (!currentList.length || !stageImg) return;
      currentIndex = (idx + currentList.length) % currentList.length;
      stageImg.style.opacity = '0.35';
      stageImg.src = currentList[currentIndex].src;
      stageImg.onload = function () {
        stageImg.style.opacity = '1';
      };
      if (stageThumbs) {
        stageThumbs.querySelectorAll('.stage-thumb').forEach(function (t, i) {
          t.classList.toggle('active', i === currentIndex);
        });
      }
    }

    function openLightbox(idx) {
      if (!currentList.length) return;
      currentIndex = (idx + currentList.length) % currentList.length;
      lbi.src = currentList[currentIndex].src;
      lb.classList.add('on');
    }

    function closeLightbox() {
      lb.classList.remove('on');
      lbi.src = '';
    }

    function stepLightbox(delta) {
      if (!lb || !lb.classList.contains('on') || !currentList.length) return;
      currentIndex = (currentIndex + delta + currentList.length) % currentList.length;
      lbi.src = currentList[currentIndex].src;
      setStageIndex(currentIndex);
    }

    if (lb) {
      lb.addEventListener('click', function (e) {
        if (e.target === lb) closeLightbox();
      });
    }
    if (lbx) lbx.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', function (e) { e.stopPropagation(); stepLightbox(-1); });
    if (lbNext) lbNext.addEventListener('click', function (e) { e.stopPropagation(); stepLightbox(1); });

    if (stagePrev) stagePrev.addEventListener('click', function () { setStageIndex(currentIndex - 1); });
    if (stageNext) stageNext.addEventListener('click', function () { setStageIndex(currentIndex + 1); });
    if (stageImg) stageImg.addEventListener('click', function () { openLightbox(currentIndex); });

    document.addEventListener('keydown', function (e) {
      if (lb && lb.classList.contains('on')) {
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        if (e.key === 'ArrowRight') stepLightbox(1);
      } else if (currentView === 'carousel' && stageEl && !stageEl.hidden) {
        if (e.key === 'ArrowLeft') setStageIndex(currentIndex - 1);
        if (e.key === 'ArrowRight') setStageIndex(currentIndex + 1);
      }
    });

    function applyViewMode() {
      if (!stageEl) return;
      if (currentView === 'carousel') {
        galleryEl.style.display = 'none';
        stageEl.hidden = false;
        setStageIndex(currentIndex);
      } else {
        stageEl.hidden = true;
        galleryEl.style.display = '';
      }
    }

    function renderGallery(filterYear) {
      currentYear = filterYear;
      currentIndex = 0;
      galleryEl.innerHTML = '';
      if (stageThumbs) stageThumbs.innerHTML = '';

      currentList = filterYear === 'all'
        ? PHOTOS.slice()
        : PHOTOS.filter(function (p) { return p.year === filterYear; });

      currentList.forEach(function (p, idx) {
        // Mosaico Bento card (sin texto encima)
        var btn = document.createElement('button');
        btn.className = 'tile';
        btn.type = 'button';
        btn.style.animationDelay = (idx * 55) + 'ms';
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
          openLightbox(idx);
        });
        galleryEl.appendChild(btn);

        // Miniatura para vista carrusel
        if (stageThumbs) {
          var th = document.createElement('button');
          th.className = 'stage-thumb' + (idx === 0 ? ' active' : '');
          th.type = 'button';
          th.setAttribute('aria-label', 'Ver fotografía ' + (idx + 1));

          var thImg = document.createElement('img');
          thImg.loading = 'lazy';
          thImg.src = p.src;
          thImg.alt = '';
          thImg.onerror = function () {
            th.style.display = 'none';
          };

          th.appendChild(thImg);
          th.addEventListener('click', function () {
            setStageIndex(idx);
          });
          stageThumbs.appendChild(th);
        }
      });

      applyViewMode();
    }

    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        tabBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        renderGallery(btn.getAttribute('data-year'));
      });
    });

    viewBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        viewBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        currentView = btn.getAttribute('data-view');
        applyViewMode();
      });
    });

    renderGallery('all');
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

  // 4. Desplegar perfil debajo de la fila en Salón de la Fama (salon-de-la-fama.html)
  document.querySelectorAll('.btn-profile').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-target');
      if (!targetId) return;
      var detailRow = document.getElementById(targetId);
      if (!detailRow) return;

      var isExpanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
      detailRow.hidden = isExpanded;
    });
  });

  // 5. Fondo animado de nodos y grafos en movimiento en la Galería (galeria.html)
  var gCanvas = document.getElementById('gallery-graph');
  if (gCanvas && gCanvas.getContext) {
    var gCtx = gCanvas.getContext('2d');
    var nodes = [];
    var gRaf = null;

    function initGalleryGraph() {
      var rect = gCanvas.parentElement.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      gCanvas.width = rect.width * dpr;
      gCanvas.height = rect.height * dpr;
      gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var w = rect.width;
      var h = rect.height;
      var count = Math.max(24, Math.min(54, Math.floor((w * h) / 22000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.75,
          vy: (Math.random() - 0.5) * 0.75,
          r: 2.2 + Math.random() * 2.2,
          gold: i % 4 === 0
        });
      }
    }

    function drawGalleryGraph() {
      var rect = gCanvas.parentElement.getBoundingClientRect();
      var w = rect.width;
      var h = rect.height;
      gCtx.clearRect(0, 0, w, h);

      var maxDist = 155;
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;

        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j];
          var dx = a.x - b.x;
          var dy = a.y - b.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) {
            var alpha = (1 - dist / maxDist) * 0.34;
            gCtx.strokeStyle = (a.gold || b.gold)
              ? 'rgba(242, 183, 5, ' + alpha.toFixed(3) + ')'
              : 'rgba(60, 196, 194, ' + alpha.toFixed(3) + ')';
            gCtx.lineWidth = 1.1;
            gCtx.beginPath();
            gCtx.moveTo(a.x, a.y);
            gCtx.lineTo(b.x, b.y);
            gCtx.stroke();
          }
        }
      }

      for (var k = 0; k < nodes.length; k++) {
        var n = nodes[k];
        gCtx.fillStyle = n.gold ? 'rgba(242, 183, 5, 0.85)' : 'rgba(60, 196, 194, 0.85)';
        gCtx.beginPath();
        gCtx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        gCtx.fill();
      }

      gRaf = window.requestAnimationFrame(drawGalleryGraph);
    }

    initGalleryGraph();
    drawGalleryGraph();
    window.addEventListener('resize', function () {
      if (gRaf) window.cancelAnimationFrame(gRaf);
      initGalleryGraph();
      drawGalleryGraph();
    });
  }

})();
