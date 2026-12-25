/* Refraction & Snell's Law module (plugs into lab.js) */
(function () {
  'use strict';
  var Lab = window.Lab = window.Lab || { modules: {} };
  var MEDIA = { air: { l: 'Air', n: 1.00, c: '#0f1626' }, water: { l: 'Water', n: 1.33, c: '#0d3350' },
    glass: { l: 'Glass', n: 1.50, c: '#173f4a' }, diamond: { l: 'Diamond', n: 2.42, c: '#35285c' } };
  var opts = Object.keys(MEDIA).map(function (k) { return { v: k, l: MEDIA[k].l + ' (n = ' + MEDIA[k].n.toFixed(2) + ')' }; });
  var p = { angle: 30, m1: 'air', m2: 'glass' }, time = 0;
  function rad(d) { return d * Math.PI / 180; }
  function deg(r) { return r * 180 / Math.PI; }

  function solve() {
    var n1 = MEDIA[p.m1].n, n2 = MEDIA[p.m2].n, s = n1 * Math.sin(rad(p.angle)) / n2;
    var r = { n1: n1, n2: n2, incident: p.angle, reflection: p.angle, tir: s > 1, refraction: null,
      critical: n1 > n2 ? deg(Math.asin(n2 / n1)) : null, reflectance: 1 };
    if (!r.tir) {
      r.refraction = deg(Math.asin(s));
      var a = Math.cos(rad(p.angle)), b = Math.cos(rad(r.refraction));
      var rs = (n1 * a - n2 * b) / (n1 * a + n2 * b), rp = (n1 * b - n2 * a) / (n1 * b + n2 * a);
      r.reflectance = (rs * rs + rp * rp) / 2; /* Fresnel, unpolarised light */
    }
    return r;
  }
  function f(v) { return v.toFixed(2) + '°'; }

  function draw(c, w, h, o) {
    var s = solve(), cx = w / 2, cy = h / 2, L = Math.min(w, h) * 0.45;
    function line(a, b, d, e, col, wid, dash) {
      c.beginPath(); c.setLineDash(dash || []); c.strokeStyle = col; c.lineWidth = wid || 1;
      c.moveTo(a, b); c.lineTo(d, e); c.stroke(); c.setLineDash([]);
    }
    function text(t, x, y, col, al, size) {
      c.fillStyle = col || '#e8eefc'; c.textAlign = al || 'left';
      c.font = '600 ' + (size || (w < 500 ? 11 : 13)) + 'px Inter, sans-serif'; c.fillText(t, x, y);
    }
    c.fillStyle = MEDIA[p.m1].c; c.fillRect(0, 0, w, cy);
    c.fillStyle = MEDIA[p.m2].c; c.fillRect(0, cy, w, h - cy);
    line(0, cy, w, cy, '#cbd5e1', 2);
    line(cx, 0, cx, h, '#94a3b8', 1, [6, 6]);
    text('Normal', cx + 6, 16, '#cbd5e1');
    text(MEDIA[p.m1].l + '  n₁ = ' + s.n1.toFixed(2), 10, 18);
    text(MEDIA[p.m2].l + '  n₂ = ' + s.n2.toFixed(2), 10, h - 10);

    /* protractor */
    var pr = L * 0.62;
    c.strokeStyle = 'rgba(203,213,225,.4)'; c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, pr, 0, 2 * Math.PI); c.stroke();
    for (var a = 0; a < 360; a += 10) {
      var t = rad(a), big = a % 30 === 0, i = pr - (big ? 9 : 4), m = a % 180;
      line(cx + i * Math.sin(t), cy - i * Math.cos(t), cx + pr * Math.sin(t), cy - pr * Math.cos(t), 'rgba(203,213,225,.55)');
      if (big) text((m > 90 ? 180 - m : m) + '°', cx + (pr + 11) * Math.sin(t), cy - (pr + 11) * Math.cos(t) + 3, '#94a3b8', 'center', 9);
    }

    function ray(angle, sx, sy, col, strength, incoming, n) {
      var dx = sx * Math.sin(rad(angle)), dy = sy * Math.cos(rad(angle));
      c.globalAlpha = 0.25 + 0.75 * Math.sqrt(strength);
      c.shadowColor = col; c.shadowBlur = 12; line(cx, cy, cx + L * dx, cy + L * dy, col, 3.5); c.shadowBlur = 0;
      for (var q = (time * 90 / n) % 36; q < L; q += 36) {
        var r = incoming ? L - q : q;
        c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + r * dx, cy + r * dy, 2.2, 0, 7); c.fill();
      }
      if (o.vectors) {
        var d = incoming ? -1 : 1, ux = dx * d, uy = dy * d, px = cx + L * 0.5 * dx, py = cy + L * 0.5 * dy;
        c.fillStyle = col; c.beginPath(); c.moveTo(px + ux * 11, py + uy * 11);
        c.lineTo(px - ux * 7 - uy * 8, py - uy * 7 + ux * 8); c.lineTo(px - ux * 7 + uy * 8, py - uy * 7 - ux * 8); c.fill();
      }
      c.globalAlpha = 1;
    }
    ray(s.incident, -1, -1, '#ff4d5e', 1, true, s.n1);
    if (s.reflectance > 0.0005) ray(s.reflection, 1, -1, '#fbbf24', s.reflectance, false, s.n1);
    if (!s.tir) ray(s.refraction, 1, 1, '#22d3ee', 1 - s.reflectance, false, s.n2);

    function arc(angle, r, from, to, label) {
      if (angle < 0.5) return;
      c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, r, from, to); c.stroke();
      var mid = (from + to) / 2; text(label, cx + (r + 14) * Math.cos(mid), cy + (r + 14) * Math.sin(mid) + 4, '#fff', 'center');
    }
    var up = -Math.PI / 2, down = Math.PI / 2;
    arc(s.incident, 30, up - rad(s.incident), up, 'θ₁');
    arc(s.reflection, 40, up, up + rad(s.reflection), 'θr');
    if (!s.tir) arc(s.refraction, 34, down - rad(s.refraction), down, 'θ₂');

    if (s.tir) {
      c.fillStyle = '#b91c1c'; c.fillRect(0, cy + 8, w, 26);
      text('⚠ TOTAL INTERNAL REFLECTION', cx, cy + 26, '#fff', 'center');
    }
    if (o.formulas) {
      var eq = s.tir ? 'n₁ sin θ₁ > n₂ : no refracted ray'
        : s.n1.toFixed(2) + ' sin ' + f(s.incident) + ' = ' + s.n2.toFixed(2) + ' sin ' + f(s.refraction);
      text(eq, w - 10, h - (w < 500 ? 26 : 10), '#fde68a', 'right');
    }
  }

  /* drag on the picture to aim the laser */
  var canvas = document.getElementById('simCanvas');
  if (canvas && new URLSearchParams(location.search).get('exp') === 'refraction') {
    var aim = function (e) {
      var r = canvas.getBoundingClientRect(), el = document.getElementById('c-angle');
      el.value = deg(Math.atan2(Math.abs(e.clientX - r.left - r.width / 2), Math.max(1, r.top + r.height / 2 - e.clientY)));
      el.dispatchEvent(new Event('input'));
    };
    canvas.style.touchAction = 'none'; canvas.style.cursor = 'crosshair';
    canvas.addEventListener('pointerdown', function (e) { canvas.setPointerCapture(e.pointerId); aim(e); });
    canvas.addEventListener('pointermove', function (e) { if (canvas.hasPointerCapture(e.pointerId)) aim(e); });
  }

  Lab.modules.refraction = {
    controls: [
      { id: 'angle', label: 'Incident angle θ₁', min: 0, max: 85, step: 0.5, value: 30, unit: '°' },
      { id: 'm1', label: 'Medium 1 (top, light starts here)', type: 'select', options: opts, value: 'air' },
      { id: 'm2', label: 'Medium 2 (bottom)', type: 'select', options: opts, value: 'glass' }
    ],
    set: function (id, v) { p[id] = v; },
    reset: function () { time = 0; },
    update: function (dt) { time += dt; },
    draw: draw,
    readouts: function () {
      var s = solve();
      return [{ k: 'Incident angle θ₁', v: f(s.incident) }, { k: 'Reflection angle θr', v: f(s.reflection) },
        { k: 'Refraction angle θ₂', v: s.tir ? 'No refracted ray' : f(s.refraction) },
        { k: 'Critical angle θc', v: s.critical === null ? 'Does not exist' : f(s.critical) },
        { k: 'Total internal reflection', v: s.tir ? 'YES' : 'No' },
        { k: 'Light reflected', v: (s.reflectance * 100).toFixed(1) + ' %' }];
    },
    record: function () {
      var s = solve();
      return [{ h: 'Medium 1', v: MEDIA[p.m1].l }, { h: 'n1', v: s.n1 }, { h: 'Medium 2', v: MEDIA[p.m2].l }, { h: 'n2', v: s.n2 },
        { h: 'Incident angle (°)', v: s.incident }, { h: 'Reflection angle (°)', v: s.reflection },
        { h: 'Refraction angle (°)', v: s.tir ? '-' : s.refraction.toFixed(3) },
        { h: 'Critical angle (°)', v: s.critical === null ? '-' : s.critical.toFixed(3) }, { h: 'TIR', v: s.tir ? 'Yes' : 'No' }];
    },
    context: function () { var s = solve(); s.medium1 = MEDIA[p.m1].l; s.medium2 = MEDIA[p.m2].l; return s; },
    theory: '<h3>Aim</h3><p>To study how light bends at a boundary and to verify Snell\'s law.</p>' +
      '<h3>Apparatus</h3><p>Laser source, two transparent media, normal line and protractor.</p>' +
      '<h3>Theory</h3><p>Light travels at different speeds in different materials, so it changes direction when it crosses a boundary at an angle. All angles are measured from the normal, a line at 90° to the boundary.</p>' +
      '<span class="formula">n₁ sin θ₁ = n₂ sin θ₂</span><span class="formula">θr = θ₁</span><span class="formula">n = c / v</span><span class="formula">θc = sin⁻¹(n₂ / n₁), only when n₁ &gt; n₂</span>' +
      '<p>n₁, n₂: refractive indices. θ₁: incident angle. θ₂: refraction angle. θr: reflection angle. θc: critical angle. c: speed of light in vacuum. v: speed of light in the material.</p>' +
      '<h3>Principles</h3><p>Into a higher index, light bends towards the normal. Into a lower index, it bends away. Total internal reflection needs n₁ &gt; n₂ and θ₁ &gt; θc.</p>' +
      '<h3>Applications</h3><p>Optical fibres, lenses, cameras, periscope prisms and sparkling diamonds.</p>' +
      '<h3>Assumptions</h3><p>Flat boundary, one colour of light, rounded indices and no absorption. Beam brightness uses the Fresnel equations for unpolarised light.</p>',
    quiz: [
      { q: 'Light goes from air into glass at an angle. What happens?', o: ['It bends away from the normal', 'It bends towards the normal', 'It does not bend', 'It is totally internally reflected'], a: 1, e: 'Glass has a higher index, so light slows down and bends towards the normal.' },
      { q: 'When can total internal reflection happen?', o: ['From low index to high index', 'At any angle inside glass', 'From high index to low index, above the critical angle', 'Only at 0°'], a: 2, e: 'Both conditions are needed: n₁ > n₂ and θ₁ > θc.' },
      { q: 'Light hits a boundary along the normal (θ₁ = 0°). What is θ₂?', o: ['0°', '90°', 'The critical angle', 'It depends only on n₂'], a: 0, e: 'sin 0° = 0, so sin θ₂ = 0. The speed changes but the direction does not.' }
    ]
  };
})();