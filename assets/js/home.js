// Homepage work grid + category filters.
(function () {
  var COLORS = {
    'engineering': 'var(--amber)', 'sound design': 'var(--pink)', 'code': 'var(--teal)',
    'hardware': 'var(--coral)', 'music': 'var(--blue)', 'audiovisual': 'var(--violet)'
  };

  // Newest first. `pick: true` = shown under "all" on the homepage (keep it to 5).
  var WORK = [
    { title: "Ella Faye's NPR Tiny Desk submission", role: 'recording, mixing and mastering', date: "Feb '26", cat: 'engineering', img: 'tinydesk', pick: true },
    { title: 'Mr. Magú', role: 'artist project', date: "Jul '25 – now", cat: 'music', img: 'magu', pick: true },
    { title: 'A trip to the core of the cosmos', role: 'ambient music and visuals', date: "May '25", cat: 'audiovisual', img: 'cosmos', pick: true },
    { title: 'Electrip-Hop', role: 'DJ set and visuals', date: "Dec '24 – Jan '25", cat: 'audiovisual', img: 'electrip' },
    { title: 'Generative microcomputer synths', role: 'audio programming', date: "Aug – Dec '24", cat: 'code', img: 'synths', pick: true },
    { title: 'Audio plug-ins with Csound', role: 'audio and GUI programming', date: "Jun – Aug '24", cat: 'code', img: 'csound' },
    { title: 'Touch With Eyes (2024)', role: 'sound for film', date: "Mar – May '24", cat: 'sound design', img: 'touch' },
    { title: 'Build a ribbon microphone', role: 'audio tech', date: "Jan – May '24", cat: 'hardware', img: 'ribbon', pick: true },
    { title: 'Gravity (2013), sound re-design', role: 'sound re-design', date: "May '23", cat: 'sound design', img: 'gravity' },
    { title: 'Audio-visual instruments for VJing', role: 'visual programming', date: "May – Aug '23", cat: 'audiovisual', img: 'vj' }
  ];

  var filtersEl = document.getElementById('filters');
  var gridEl = document.getElementById('work-grid');
  var pathEl = document.getElementById('work-path');
  var countEl = document.getElementById('work-count');
  if (!filtersEl || !gridEl) return;

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'style') n.style.cssText = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (children || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function dot(cat) { return el('span', { 'class': 'dot', 'aria-hidden': 'true', style: '--c:' + (COLORS[cat] || 'var(--text)') }); }
  function slug(s) { return s.replace(/\s+/g, '-'); }

  var current = 'all';
  var buttons = [];
  ['all'].concat(Object.keys(COLORS)).forEach(function (cat) {
    var b = el('button', { type: 'button', 'aria-pressed': String(cat === current) }, [dot(cat), document.createTextNode(cat)]);
    b.addEventListener('click', function () { current = cat; render(); });
    buttons.push({ cat: cat, el: b });
    filtersEl.appendChild(b);
  });

  function render() {
    buttons.forEach(function (b) { b.el.setAttribute('aria-pressed', String(b.cat === current)); });
    var list = current === 'all'
      ? WORK.filter(function (w) { return w.pick; })
      : WORK.filter(function (w) { return w.cat === current; }).slice(0, 5);

    pathEl.textContent = current === 'all' ? '' : slug(current) + '/';
    pathEl.style.color = COLORS[current] || '';
    countEl.textContent = current === 'all' ? 'recent picks · 30+ in the archive' : 'latest ' + current + ' work';

    gridEl.textContent = '';
    list.forEach(function (w) {
      var img = el('img', { src: 'images/home/' + w.img + '.jpg', alt: '', loading: 'lazy', width: '900', height: '600' });
      var tag = el('span', { 'class': 'tag' }, [dot(w.cat), document.createTextNode(w.cat)]);
      gridEl.appendChild(el('a', { 'class': 'card', href: 'portfolio/' }, [
        el('div', { 'class': 'card-img' }, [img, tag]),
        el('div', { 'class': 'card-head' }, [
          el('span', { 'class': 'card-title', text: w.title }),
          el('span', { 'class': 'card-date', text: w.date })
        ]),
        el('span', { 'class': 'card-role', text: w.role })
      ]));
    });

    var href = 'portfolio/' + (current === 'all' ? '' : '#' + slug(current));
    gridEl.appendChild(el('a', { 'class': 'more-tile', href: href }, [
      el('strong', { text: current === 'all' ? 'see all work/ →' : 'see all ' + current + ' →' }),
      el('span', { text: current === 'all' ? '30+ projects, filterable' : 'opens the full portfolio' })
    ]));
  }
  render();
})();
