/* Lab workbench engine: loads one experiment module and runs the page */
(function () {
  'use strict';
  var Lab = window.Lab = window.Lab || { modules: {} };
  var $ = function (id) { return document.getElementById(id); };
  var sel = $('expSelect');
  var ids = [].map.call(sel.options, function (o) { return o.value; });
  var id = new URLSearchParams(location.search).get('exp');
  if (ids.indexOf(id) < 0) id = 'pendulum';
  sel.value = id;
  sel.addEventListener('change', function () { location.href = 'lab.html?exp=' + encodeURIComponent(sel.value); });
  var title = sel.options[sel.selectedIndex].text;
  $('expTitle').textContent = title;
  document.title = title + ' – Virtual Physics Lab';

  var mod = Lab.modules[id];
  var comingSoon = !mod;
  if (comingSoon) {
    mod = { controls: [], set: function () {}, reset: function () {}, update: function () {},
      readouts: function () { return []; }, record: null, quiz: [],
      theory: '<p class="empty">This experiment is built in a later step of the project.</p>',
      draw: function (c, w, h) {
        c.fillStyle = '#0B0F19'; c.fillRect(0, 0, w, h); c.fillStyle = '#a9b8d8';
        c.font = '16px Inter, sans-serif'; c.textAlign = 'center'; c.fillText('This experiment is coming in a later build step.', w / 2, h / 2);
      } };
    $('recordBtn').disabled = true;
  }
  Lab.getContext = function () { return Object.assign({ experiment: id }, mod.context ? mod.context() : {}); };

  /* ---- canvas ---- */
  var canvas = $('simCanvas'), box = $('canvasBox'), ctx = canvas.getContext('2d'), W = 0, H = 0;
  canvas.style.position = 'absolute'; canvas.style.inset = '0';
  function resize() {
    var d = window.devicePixelRatio || 1; W = box.clientWidth; H = box.clientHeight;
    if (!W || !H) return;
    canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(box); else window.addEventListener('resize', resize);
  resize();

  /* ---- controls ---- */
  var ctrlHost = $('controls');
  mod.controls.forEach(function (d) {
    var f = document.createElement('div'); f.className = 'field';
    var lab = document.createElement('label'); lab.htmlFor = 'c-' + d.id; if (d.tip) lab.title = d.tip;
    var name = document.createElement('span'); name.textContent = d.label;
    var val = document.createElement('b'); lab.appendChild(name); lab.appendChild(val);
    var inp, isSel = d.type === 'select';
    if (isSel) {
      inp = document.createElement('select');
      d.options.forEach(function (o) { var op = document.createElement('option'); op.value = o.v; op.textContent = o.l; inp.appendChild(op); });
      inp.value = d.value;
    } else {
      inp = document.createElement('input'); inp.type = 'range';
      inp.min = d.min; inp.max = d.max; inp.step = d.step; inp.value = d.value; val.textContent = d.value + ' ' + d.unit;
    }
    inp.id = 'c-' + d.id;
    inp.addEventListener(isSel ? 'change' : 'input', function () {
      var v = isSel ? inp.value : parseFloat(inp.value);
      mod.set(d.id, v); if (!isSel) val.textContent = v + ' ' + d.unit; showReadouts(true);
    });
    f.appendChild(lab); f.appendChild(inp); ctrlHost.appendChild(f);
  });
  if (!mod.controls.length) ctrlHost.innerHTML = '<p class="empty">No controls yet.</p>';

  /* ---- readouts ---- */
  var roHost = $('readouts'), roEls = [], lastRO = 0;
  roHost.removeAttribute('aria-live');
  function showReadouts(force) {
    var n = performance.now(); if (!force && n - lastRO < 100) return; lastRO = n;
    var r = mod.readouts();
    if (roEls.length !== r.length) {
      roHost.innerHTML = '';
      roEls = r.map(function () {
        var d = document.createElement('div'); d.className = 'readout';
        var s = document.createElement('span'), b = document.createElement('b');
        d.appendChild(s); d.appendChild(b); roHost.appendChild(d); return { s: s, b: b };
      });
    }
    r.forEach(function (x, i) { roEls[i].s.textContent = x.k; roEls[i].b.textContent = x.v; });
  }

  /* ---- play / pause / reset / full screen ---- */
  var playing = true;
  $('playBtn').addEventListener('click', function () { playing = true; });
  $('pauseBtn').addEventListener('click', function () { playing = false; });
  $('resetBtn').addEventListener('click', function () { mod.reset(); playing = true; showReadouts(true); });
  if (box.requestFullscreen) {
    $('fullBtn').addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen();
    });
  } else $('fullBtn').hidden = true;

  /* ---- theory ---- */
  $('pane-theory').innerHTML = mod.theory;

  /* ---- observations (kept separately for each experiment) ---- */
  var KEY = 'vpl-obs-' + id, rows = [];
  try { rows = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { rows = []; }
  function saveRows() { try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch (e) {} }
  function renderObs() {
    var t = $('obsTable'); t.innerHTML = '';
    $('obsEmpty').hidden = rows.length > 0; t.hidden = rows.length === 0;
    $('csvBtn').disabled = $('clearBtn').disabled = rows.length === 0;
    $('tab-obs').textContent = 'Observation Table' + (rows.length ? ' (' + rows.length + ')' : '');
    if (!rows.length) return;
    var hr = t.createTHead().insertRow();
    ['No.', 'Time'].concat(rows[0].c.map(function (x) { return x.h; })).forEach(function (h) {
      var th = document.createElement('th'); th.textContent = h; hr.appendChild(th);
    });
    var tb = t.createTBody();
    rows.forEach(function (r, i) {
      var tr = tb.insertRow();
      [i + 1, r.t].concat(r.c.map(function (x) { return x.v; })).forEach(function (v) { tr.insertCell().textContent = v; });
    });
  }
  $('recordBtn').addEventListener('click', function () {
    if (!mod.record) return;
    rows.push({ t: new Date().toLocaleString(), c: mod.record() }); saveRows(); renderObs();
    var b = $('recordBtn'); b.textContent = 'Recorded ✓'; setTimeout(function () { b.textContent = 'Record Reading'; }, 1200);
  });
  $('clearBtn').addEventListener('click', function () {
    if (confirm('Clear all recorded readings for this experiment?')) { rows = []; saveRows(); renderObs(); }
  });
  function cell(v) { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  $('csvBtn').addEventListener('click', function () {
    if (!rows.length) return;
    var lines = [['No.', 'Timestamp'].concat(rows[0].c.map(function (x) { return x.h; })).map(cell).join(',')];
    rows.forEach(function (r, i) { lines.push([i + 1, r.t].concat(r.c.map(function (x) { return x.v; })).map(cell).join(',')); });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = 'vpl-' + id + '-observations.csv'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  Lab.getObservations = function () { return rows; };
  renderObs();

  /* ---- quiz ---- */
  function renderQuiz() {
    var pane = $('pane-quiz'); pane.innerHTML = '';
    if (!mod.quiz.length) { pane.innerHTML = '<p class="empty">Quiz questions arrive with this experiment.</p>'; return; }
    var score = 0, done = 0, n = mod.quiz.length;
    var sum = document.createElement('p'); sum.className = 'fb'; sum.setAttribute('aria-live', 'polite');
    sum.textContent = 'Answer all ' + n + ' questions. Score: 0 / ' + n; pane.appendChild(sum);
    mod.quiz.forEach(function (q, qi) {
      var d = document.createElement('div'); d.className = 'q';
      var qp = document.createElement('p'); qp.textContent = (qi + 1) + '. ' + q.q; d.appendChild(qp);
      var fb = document.createElement('div'); fb.className = 'fb'; fb.setAttribute('aria-live', 'polite');
      var btns = q.o.map(function (txt, oi) {
        var b = document.createElement('button'); b.className = 'opt'; b.textContent = txt;
        b.addEventListener('click', function () {
          if (d.dataset.done) return; d.dataset.done = '1'; done++;
          var ok = oi === q.a;
          if (ok) { score++; b.classList.add('right'); } else { b.classList.add('wrong'); btns[q.a].classList.add('right'); }
          fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + q.e;
          sum.textContent = (done === n ? 'Final score: ' : 'Score: ') + score + ' / ' + n;
          if (done === n) {
            var r = document.createElement('button'); r.className = 'btn btn-ghost small'; r.textContent = 'Retake quiz';
            r.addEventListener('click', renderQuiz); pane.appendChild(r);
          }
        });
        d.appendChild(b); return b;
      });
      d.appendChild(fb); pane.appendChild(d);
    });
  }
  renderQuiz();

  /* ---- tabs ---- */
  var tabs = [['tab-theory', 'pane-theory'], ['tab-obs', 'pane-obs'], ['tab-quiz', 'pane-quiz']];
  function showTab(i) {
    tabs.forEach(function (t, j) {
      $(t[0]).setAttribute('aria-selected', j === i ? 'true' : 'false'); $(t[0]).tabIndex = j === i ? 0 : -1; $(t[1]).hidden = j !== i;
    });
  }
  tabs.forEach(function (t, i) {
    $(t[0]).addEventListener('click', function () { showTab(i); });
    $(t[0]).addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
      var j = (i + k + tabs.length) % tabs.length; showTab(j); $(tabs[j][0]).focus();
    });
  });
  showTab(0);

  /* ---- animation loop ---- */
  var last = performance.now(), failed = false;
  mod.reset(); showReadouts(true);
  function frame(now) {
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    try {
      if (playing) mod.update(dt);
      if (W) mod.draw(ctx, W, H, { vectors: $('vecToggle').checked, formulas: $('formToggle').checked, playing: playing });
      showReadouts(false);
    } catch (err) { if (!failed) { failed = true; console.error('Simulation error:', err); } }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();