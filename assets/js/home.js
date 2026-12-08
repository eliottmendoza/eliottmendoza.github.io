// work/ filters. Cards are rendered by Jekyll from _projects/; this only shows/hides them.
// On the homepage ("home"): "all" shows featured projects, a category shows its latest 5.
// On the work/ page ("all"): every project, filtered by category. The URL hash (#sound-design) picks a filter.
(function () {
  document.querySelectorAll('[data-work]').forEach(function (section) {
    var mode = section.getAttribute('data-work');
    var buttons = section.querySelectorAll('[data-filters] button');
    var cards = Array.prototype.slice.call(section.querySelectorAll('.card'));
    var path = section.querySelector('[data-path]');
    var count = section.querySelector('[data-count]');
    var more = section.querySelector('[data-more]');
    var total = cards.length;
    var slug = function (s) { return s.replace(/\s+/g, '-'); };

    function apply(cat) {
      var color = '';
      buttons.forEach(function (b) {
        var on = b.getAttribute('data-cat') === cat;
        b.setAttribute('aria-pressed', String(on));
        if (on) color = b.getAttribute('data-color') || '';
      });
      var shown = 0;
      cards.forEach(function (c) {
        var cats = c.getAttribute('data-cats').split('|');
        var match = cat === 'all' ? (mode === 'home' ? c.getAttribute('data-featured') === 'true' : true) : cats.indexOf(cat) !== -1;
        if (match && mode === 'home' && shown >= 5) match = false;
        c.hidden = !match;
        c.querySelectorAll('.tag').forEach(function (t) { t.classList.toggle('is-dim', cat !== 'all' && t.getAttribute('data-cat') !== cat); });
        if (match) shown++;
      });
      if (path) { path.textContent = cat === 'all' ? '' : slug(cat) + '/'; path.style.color = color; }
      if (count) {
        count.textContent = mode === 'home'
          ? (cat === 'all' ? 'recent picks · ' + total + ' in the archive' : 'latest ' + cat + ' work')
          : shown + (shown === 1 ? ' project' : ' projects');
      }
      if (more) {
        more.href = more.href.split('#')[0] + (cat === 'all' ? '' : '#' + slug(cat));
        more.querySelector('[data-more-label]').textContent = cat === 'all' ? 'see all work/ →' : 'see all ' + cat + ' →';
        more.querySelector('[data-more-sub]').textContent = cat === 'all' ? total + ' projects, filterable' : 'opens work/ filtered to ' + cat;
      }
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var cat = b.getAttribute('data-cat');
        apply(cat);
        if (mode !== 'home') history.replaceState(null, '', cat === 'all' ? location.pathname : '#' + slug(cat));
      });
    });

    var start = 'all';
    if (mode !== 'home' && location.hash) {
      var h = decodeURIComponent(location.hash.slice(1));
      buttons.forEach(function (b) { if (slug(b.getAttribute('data-cat')) === h) start = b.getAttribute('data-cat'); });
    }
    apply(start);
  });
})();

// about/ slideshow: cycles through photos/videos in images/about/.
// No buttons: click (or Enter/Space when focused) on the slideshow pauses/resumes it.
(function () {
  var reel = document.querySelector('[data-reel]');
  if (!reel) return;
  var stage = reel.querySelector('[data-reel-stage]');
  var yearEl = reel.querySelector('[data-reel-year]');
  var slides = Array.prototype.slice.call(reel.querySelectorAll('.reel-slide'));
  if (!slides.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var i = 0, timer = null, playing = !reduce && slides.length > 1;
  var PHOTO_MS = 4000;

  function show(n) {
    if (slides[i].tagName === 'VIDEO') slides[i].pause();
    slides[i].classList.remove('is-on');
    i = (n + slides.length) % slides.length;
    var s = slides[i];
    s.classList.add('is-on');
    // Date stamp from the filename: 2026-12-08-name.jpg -> '26 12 08 (also 2026-12-name or 2026-name)
    var f = (s.getAttribute('src') || '').split('/').pop();
    var d = f.match(/^((?:19|20)\d\d)[a-z]?(?:-(\d{1,2})(?![0-9]))?(?:-(\d{1,2})(?![0-9]))?/);
    var pad = function (n) { return ('0' + n).slice(-2); };
    var stamp = d ? ["'" + d[1].slice(2)].concat(d[2] ? [pad(d[2])] : [], d[3] ? [pad(d[3])] : []).join(' ') : '';
    if (yearEl) { yearEl.textContent = stamp; yearEl.hidden = !stamp; }
    clearTimeout(timer);
    if (s.tagName === 'VIDEO') {
      if (playing || slides.length === 1) s.play().catch(function () {});
      var ms = isFinite(s.duration) && s.duration > 0 ? Math.min(s.duration * 1000, 15000) : PHOTO_MS;
      if (playing) timer = setTimeout(function () { show(i + 1); }, ms);
    } else if (playing) {
      timer = setTimeout(function () { show(i + 1); }, PHOTO_MS);
    }
  }
  function label() { stage.setAttribute('aria-label', playing ? 'slideshow playing, press to pause' : 'slideshow paused, press to play'); }
  function toggle() {
    playing = !playing; label();
    if (playing) show(i + 1); else { clearTimeout(timer); if (slides[i].tagName === 'VIDEO') slides[i].pause(); }
  }
  if (slides.length > 1) {
    stage.setAttribute('role', 'button'); stage.setAttribute('tabindex', '0'); stage.style.cursor = 'pointer'; label();
    stage.addEventListener('click', toggle);
    stage.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  }
  show(0);
})();

// about/ poems: open a poem large in a dialog. PDFs are drawn with pdf.js (assets/vendor/pdfjs),
// which only loads when the page has a PDF poem.
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll('.poem'));
  var dlg = document.querySelector('[data-poem-view]');
  if (!cards.length || !dlg) return;
  var img = dlg.querySelector('[data-pv-img]'), title = dlg.querySelector('[data-pv-title]');
  var pages = dlg.querySelector('[data-pv-pages]');
  var base = dlg.getAttribute('data-pdfjs'), lib = null, cur = 0, token = 0;

  function pdfjs() {
    if (!lib) lib = import(base + 'pdf.min.js').then(function (m) {
      m.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.js';
      return m;
    });
    return lib;
  }
  // Draw one page of a PDF into a canvas, sized to `width` CSS pixels.
  function draw(doc, n, canvas, width) {
    return doc.getPage(n).then(function (page) {
      var v1 = page.getViewport({ scale: 1 });
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var vp = page.getViewport({ scale: (width / v1.width) * dpr });
      canvas.width = Math.floor(vp.width); canvas.height = Math.floor(vp.height);
      return page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
    });
  }

  // Card thumbnails for PDFs without a cover image: first page, drawn when scrolled near.
  var thumbs = Array.prototype.slice.call(document.querySelectorAll('[data-pdf-thumb]'));
  function thumb(c) {
    pdfjs().then(function (m) { return m.getDocument({ url: c.getAttribute('data-pdf-thumb') }).promise; })
      .then(function (doc) { return draw(doc, 1, c, c.parentNode.clientWidth || 300); })
      .then(function () { c.classList.add('is-drawn'); })
      .catch(function () { c.classList.add('is-failed'); });
  }
  if (thumbs.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); thumb(e.target); } });
      }, { rootMargin: '300px' });
      thumbs.forEach(function (c) { io.observe(c); });
    } else thumbs.forEach(thumb);
  }

  function stamp(d) { var p = (d || '').split('-').filter(Boolean); return p.length ? ["'" + p[0].slice(-2)].concat(p.slice(1).map(function (x) { return ('0' + x).slice(-2); })).join(' ') : ''; }
  cards.forEach(function (c) {
    var s = c.querySelector('.poem-stamp'); var t = stamp(c.getAttribute('data-date'));
    if (s) { s.textContent = t; s.hidden = !t; }
    c.setAttribute('aria-label', 'open poem: ' + c.getAttribute('data-title'));
  });

  function open(i) {
    cur = (i + cards.length) % cards.length; var c = cards[cur], my = ++token;
    var name = c.getAttribute('data-title'), pdf = c.getAttribute('data-pdf');
    title.textContent = name;
    pages.innerHTML = ''; pages.hidden = true;
    dlg.classList.toggle('is-pdf', !!pdf);
    if (pdf) {
      img.hidden = true; img.removeAttribute('src');
      pages.hidden = false; pages.setAttribute('aria-busy', 'true');
      pdfjs().then(function (m) { return m.getDocument({ url: pdf }).promise; }).then(function (doc) {
        var chain = Promise.resolve();
        for (var n = 1; n <= doc.numPages; n++) (function (n) {
          chain = chain.then(function () {
            if (my !== token) return;
            var cv = document.createElement('canvas');
            cv.setAttribute('role', 'img');
            cv.setAttribute('aria-label', 'poem: ' + name + (doc.numPages > 1 ? ', page ' + n + ' of ' + doc.numPages : ''));
            pages.appendChild(cv);
            return draw(doc, n, cv, pages.clientWidth || 800);
          });
        })(n);
        return chain;
      }).catch(function () {
        if (my === token) pages.innerHTML = '<p class="poem-pdf-error">This poem couldn’t be shown here.</p>';
      }).then(function () { pages.removeAttribute('aria-busy'); });
    } else {
      img.hidden = false;
      img.src = c.getAttribute('data-src');
      img.alt = 'poem: ' + name;
    }
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
  cards.forEach(function (c, i) { c.addEventListener('click', function () { open(i); }); });
  dlg.querySelector('[data-pv-close]').addEventListener('click', function () { dlg.close(); });
  dlg.querySelector('[data-pv-prev]').addEventListener('click', function () { open(cur - 1); });
  dlg.querySelector('[data-pv-next]').addEventListener('click', function () { open(cur + 1); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') open(cur - 1); if (e.key === 'ArrowRight') open(cur + 1); });
})();
