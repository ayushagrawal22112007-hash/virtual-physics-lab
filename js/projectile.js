/* Experiment 2: Projectile Motion Simulator */
window.Lab = window.Lab || { modules: {} };
(function () {
  var G = { earth: 9.8, moon: 1.62, mars: 3.71 };
  var NAMES = { earth: 'Earth', moon: 'Moon', mars: 'Mars' };
  var STEP = 1 / 240;
  var controls = [
    { id: 'v0', label: 'Initial velocity v₀', type: 'range', min: 5, max: 50, step: 1, value: 20, unit: 'm/s', tip: 'Launch speed' },
    { id: 'angle', label: 'Launch angle θ', type: 'range', min: 0, max: 90, step: 1, value: 45, unit: '°', tip: 'Angle above the horizontal' },
    { id: 'planet', label: 'Gravity', type: 'select', value: 'earth', options: [
      { v: 'earth', l: 'Earth (9.8 m/s²)' }, { v: 'moon', l: 'Moon (1.62 m/s²)' }, { v: 'mars', l: 'Mars (3.71 m/s²)' }] },
    { id: 'trails', label: 'Previous trajectory trails', type: 'select', value: 'on', options: [
      { v: 'on', l: 'Show previous trails' }, { v: 'off', l: 'Hide trails' }] }
  ];
  var p = {}, trails = [], t = 0, x = 0, y = 0, vx = 0, vy = 0, landed = false, landX = null, hold = 1.2;
  controls.forEach(function (c) { p[c.id] = c.value; });

  function rad(d) { return d * Math.PI / 180; }
  function g() { return G[p.planet]; }
  function cur() { return { v: p.v0, a: p.angle, g: g() }; }
  function H(o) { o = o || cur(); var s = Math.sin(rad(o.a)); return o.v * o.v * s * s / (2 * o.g); }
  function T(o) { o = o || cur(); return 2 * o.v * Math.sin(rad(o.a)) / o.g; }
  function R(o) { o = o || cur(); return o.v * o.v * Math.sin(2 * rad(o.a)) / o.g; }
  function r4(v) { return Math.round(v * 10000) / 10000; }
  function speedK() { return Math.max(1, T() / 6); }       // long flights are sped up so they finish in about 6 s
  function launch() {
    t = 0; x = 0; y = 0; vx = p.v0 * Math.cos(rad(p.angle)); vy = p.v0 * Math.sin(rad(p.angle));
    landed = false; landX = null; hold = 1.2;
  }
  function pushTrail() {
    var o = cur(), l = trails[trails.length - 1];
    if (l && l.v === o.v && l.a === o.a && l.g === o.g) return;
    trails.push(o); if (trails.length > 6) trails.shift();
  }
  function step(h) {
    var px = x, py = y;
    x += vx * h; y += vy * h - 0.5 * g() * h * h; vy -= g() * h; t += h;
    if (y < 0 && vy < 0) {                               // touched the ground: interpolate the exact landing point
      var f = py / (py - y); landX = px + f * (x - px);
      x = landX; y = 0; landed = true; hold = 1.2; if (p.trails === 'on') pushTrail();
    }
  }
  function nice(v) { var e = Math.pow(10, Math.floor(Math.log(v) / Math.LN10)), m = v / e; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e; }
  function pts(o, tmax) {
    var Tt = Math.min(tmax, T(o)), a = [], n = 60, vxx = o.v * Math.cos(rad(o.a)), vyy = o.v * Math.sin(rad(o.a));
    for (var i = 0; i <= n; i++) { var tt = Tt * i / n; a.push([vxx * tt, vyy * tt - 0.5 * o.g * tt * tt]); }
    return a;
  }
  function arrow(c, x1, y1, x2, y2, col) {
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    var a = Math.atan2(y2 - y1, x2 - x1);
    c.beginPath(); c.moveTo(x2, y2);
    c.lineTo(x2 - 9 * Math.cos(a - .4), y2 - 9 * Math.sin(a - .4));
    c.lineTo(x2 - 9 * Math.cos(a + .4), y2 - 9 * Math.sin(a + .4)); c.closePath(); c.fill();
  }

  window.Lab.modules.projectile = {
    controls: controls,
    set: function (id, v) { p[id] = v; if (id === 'trails' && v === 'off') trails = []; launch(); },
    reset: function () { trails = []; launch(); },
    update: function (dt) {
      dt = Math.max(0, dt);
      if (landed) { hold -= dt; if (hold <= 0) launch(); return; }
      var sd = dt * speedK(), n = Math.max(1, Math.ceil(sd / STEP)), h = sd / n;
      for (var i = 0; i < n && !landed; i++) step(h);
    },
    draw: function (c, w, h, o) {
      c.fillStyle = '#0B0F19'; c.fillRect(0, 0, w, h);
      var ox = 64, gy = h - 52, me = cur();
      var Rm = Math.max(R(), 1), Hm = Math.max(H(), 1), show = p.trails === 'on' ? trails : [];
      show.forEach(function (q) { Rm = Math.max(Rm, R(q)); Hm = Math.max(Hm, H(q)); });
      var s = Math.max(0.01, Math.min((w - ox - 40) / (Rm * 1.05), (gy - 50) / (Hm * 1.2)));
      function X(m) { return ox + m * s; } function Y(m) { return gy - m * s; }
      c.font = '12px Inter, sans-serif'; c.fillStyle = '#6f82aa'; c.strokeStyle = '#1b2540'; c.lineWidth = 1; c.textAlign = 'center';
      var sx = nice(Rm / 6), sy = nice(Hm / 4), m;
      for (m = 0; m <= Rm * 1.05; m += sx) { c.beginPath(); c.moveTo(X(m), gy); c.lineTo(X(m), gy + 6); c.stroke(); c.fillText(+m.toFixed(3) + '', X(m), gy + 20); }
      c.textAlign = 'right';
      for (m = 0; m <= Hm * 1.2; m += sy) { c.beginPath(); c.moveTo(ox - 6, Y(m)); c.lineTo(ox, Y(m)); c.stroke(); c.fillText(+m.toFixed(3) + '', ox - 10, Y(m) + 4); }
      c.strokeStyle = '#4b5d8a'; c.lineWidth = 2; c.beginPath(); c.moveTo(ox - 10, gy); c.lineTo(w - 20, gy); c.moveTo(ox, gy + 6); c.lineTo(ox, 30); c.stroke();
      c.textAlign = 'center'; c.fillStyle = '#6f82aa'; c.fillText('distance x (m)', w / 2, h - 10);
      c.save(); c.translate(14, gy / 2); c.rotate(-Math.PI / 2); c.fillText('height y (m)', 0, 0); c.restore();
      show.forEach(function (q) {
        if (q.v === me.v && q.a === me.a && q.g === me.g) return;
        c.strokeStyle = 'rgba(167,139,250,.55)'; c.lineWidth = 1.6; c.beginPath();
        pts(q, 1e9).forEach(function (pt, i) { if (i) c.lineTo(X(pt[0]), Y(pt[1])); else c.moveTo(X(pt[0]), Y(pt[1])); }); c.stroke();
      });
      c.setLineDash([3, 7]); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath();      // predicted path (dotted)
      pts(me, 1e9).forEach(function (pt, i) { if (i) c.lineTo(X(pt[0]), Y(pt[1])); else c.moveTo(X(pt[0]), Y(pt[1])); }); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#22d3ee'; c.lineWidth = 3; c.beginPath();                                          // path flown so far
      pts(me, t).forEach(function (pt, i) { if (i) c.lineTo(X(pt[0]), Y(pt[1])); else c.moveTo(X(pt[0]), Y(pt[1])); }); c.stroke();
      c.font = '12px Inter, sans-serif'; c.textAlign = 'left';
      if (H() > 0.01) {
        c.setLineDash([5, 5]); c.strokeStyle = '#fbbf24'; c.lineWidth = 1; c.beginPath(); c.moveTo(ox, Y(H())); c.lineTo(X(R() / 2), Y(H())); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(X(R() / 2), Y(H()), 5, 0, 7); c.fill(); c.fillText('Max height ' + H().toFixed(2) + ' m', X(R() / 2) + 10, Y(H()) - 8);
      }
      if (R() > 0.01) {
        c.fillStyle = '#4ade80'; c.beginPath(); c.arc(X(R()), gy, 5, 0, 7); c.fill(); c.textAlign = 'right'; c.fillText('Range ' + R().toFixed(2) + ' m', Math.min(w - 12, X(R()) + 40), gy - 12);
      }
      var bx = X(x), by = Y(y);
      c.fillStyle = '#f97316'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, 7, 0, 7); c.fill(); c.stroke();
      if (o.vectors && !landed) {
        var k = 3, ax = Math.min(150, vx * k), ay = Math.max(-150, Math.min(150, vy * k));
        arrow(c, bx, by, bx + ax, by, '#4ade80'); arrow(c, bx, by, bx, by - ay, '#fb923c');
        c.textAlign = 'left'; c.fillStyle = '#4ade80'; c.fillText('vx', bx + ax + 6, by + 4);
        c.fillStyle = '#fb923c'; c.fillText('vy', bx + 8, by - ay - 4);
      }
      c.textAlign = 'right'; c.fillStyle = '#a9b8d8'; c.fillText(NAMES[p.planet] + ' · g = ' + g() + ' m/s²', w - 16, 24);
      if (p.angle === 0) { c.textAlign = 'left'; c.fillStyle = '#fbbf24'; c.fillText('At θ = 0° the launch and landing heights are equal, so the projectile stays on the ground (T = 0, R = 0).', ox + 10, gy - 14); }
      if (o.formulas) {
        c.textAlign = 'left'; c.font = '14px Consolas, monospace'; c.fillStyle = '#a9b8d8';
        c.fillText('H = v₀² sin²θ / 2g = ' + H().toFixed(2) + ' m', ox + 14, 28);
        c.fillText('T = 2 v₀ sinθ / g = ' + T().toFixed(2) + ' s', ox + 14, 50);
        c.fillText('R = v₀² sin2θ / g = ' + R().toFixed(2) + ' m', ox + 14, 72);
      }
    },
    readouts: function () {
      return [
        { k: 'Time t (simulation)', v: t.toFixed(2) + ' s' },
        { k: 'Horizontal velocity vx = v₀ cosθ', v: (p.v0 * Math.cos(rad(p.angle))).toFixed(2) + ' m/s' },
        { k: 'Vertical velocity vy = v₀ sinθ − gt', v: vy.toFixed(2) + ' m/s' },
        { k: 'Speed |v|', v: Math.hypot(vx, vy).toFixed(2) + ' m/s' },
        { k: 'Position x', v: x.toFixed(2) + ' m' }, { k: 'Height y', v: y.toFixed(2) + ' m' },
        { k: 'Maximum height H', v: H().toFixed(3) + ' m' }, { k: 'Time of flight T', v: T().toFixed(3) + ' s' },
        { k: 'Horizontal range R', v: R().toFixed(3) + ' m' },
        { k: 'Simulated landing distance', v: landed ? landX.toFixed(3) + ' m' : 'in flight…' },
        { k: 'Animation speed', v: speedK() > 1 ? 'sped up ×' + speedK().toFixed(1) : 'real time' }
      ];
    },
    record: function () {
      return [
        { h: 'Initial velocity v0 (m/s)', v: p.v0 }, { h: 'Launch angle (deg)', v: p.angle }, { h: 'Gravity g (m/s^2)', v: g() },
        { h: 'Horizontal velocity vx (m/s)', v: r4(p.v0 * Math.cos(rad(p.angle))) }, { h: 'Maximum height H (m)', v: r4(H()) },
        { h: 'Time of flight T (s)', v: r4(T()) }, { h: 'Range R (m)', v: r4(R()) },
        { h: 'Simulated landing distance (m)', v: landed ? r4(landX) : 'n/a' }
      ];
    },
    context: function () {
      return { initial_velocity_ms: p.v0, angle_deg: p.angle, planet: p.planet, g: g(), max_height_m: H(), time_of_flight_s: T(), range_m: R(),
        vx_ms: vx, vy_ms: vy, x_m: x, y_m: y, simulated_landing_m: landX, landed: landed };
    },
    theory:
      '<h3>Aim</h3><p>To study the motion of a projectile and to find how its maximum height, time of flight and range depend on the launch speed, launch angle and gravity.</p>' +
      '<h3>Apparatus</h3><ul><li>Projectile launcher (or a ball and a ramp)</li><li>Protractor to set the launch angle</li><li>Metre scale or measuring tape</li><li>Stopwatch</li></ul>' +
      '<h3>Theory</h3><p>A projectile moves under gravity only. Horizontally nothing speeds it up or slows it down, so its horizontal velocity stays constant. Vertically gravity pulls it down at a constant rate g. The two motions are independent, and together they make a parabola.</p>' +
      '<span class="formula">vx = v₀ cosθ&nbsp;&nbsp;&nbsp;(constant)</span>' +
      '<span class="formula">vy = v₀ sinθ − g t</span>' +
      '<span class="formula">x = v₀ cosθ · t&nbsp;&nbsp;&nbsp;y = v₀ sinθ · t − ½ g t²</span>' +
      '<span class="formula">Maximum height: H = v₀² sin²θ / (2g)</span>' +
      '<span class="formula">Time of flight: T = 2 v₀ sinθ / g</span>' +
      '<span class="formula">Range: R = v₀² sin(2θ) / g</span>' +
      '<span class="formula">Path: y = x tanθ − g x² / (2 v₀² cos²θ)&nbsp;&nbsp;&nbsp;(a parabola)</span>' +
      '<h3>Variables</h3><ul><li><b>v₀</b>: launch speed in m/s. <b>θ</b>: launch angle above the horizontal</li><li><b>g</b>: gravitational acceleration in m/s² (Earth 9.8, Moon 1.62, Mars 3.71)</li><li><b>t</b>: time since launch in seconds</li><li><b>H</b>: highest point above the ground. <b>T</b>: total time in the air. <b>R</b>: horizontal distance at landing</li></ul>' +
      '<h3>Things to try</h3><ul><li>The range is largest at 45°. Angles that add up to 90° (such as 30° and 60°) give the same range.</li><li>Doubling v₀ makes the range 4 times larger and the height 4 times larger.</li><li>On the Moon the same launch goes about 6 times farther.</li></ul>' +
      '<h3>Assumptions and limits</h3><ul><li>No air resistance. Real projectiles fall shorter than these formulas say.</li><li>The launch and landing heights are equal, so at θ = 0° the projectile does not fly (T = 0 and R = 0).</li><li>Gravity is uniform and the ground is flat.</li><li>The "simulated landing distance" comes from stepping the motion forward in small time steps. It matches the formula because the model has no air resistance.</li><li>Long flights (such as on the Moon) are sped up so that they finish in about 6 seconds.</li></ul>' +
      '<h3>Real-life uses</h3><p>Sports such as football, cricket and javelin, water fountains, firefighting hoses, and the first estimate of artillery and rocket paths.</p>',
    quiz: [
      { q: 'Ignoring air resistance, and with equal launch and landing heights, which launch angle gives the greatest horizontal range?',
        o: ['30°', '45°', '60°', '90°'], a: 1,
        e: 'R = v₀² sin(2θ) / g is largest when sin(2θ) = 1, which happens at θ = 45°.' },
      { q: 'The launch speed is doubled and the angle is kept the same. What happens to the range?',
        o: ['It doubles', 'It becomes 4 times larger', 'It becomes √2 times larger', 'It does not change'], a: 1,
        e: 'R is proportional to v₀². Doubling the speed multiplies the range by 2² = 4.' },
      { q: 'Why is the path of a projectile a parabola?',
        o: ['Gravity pulls it sideways', 'It moves at constant speed in a curve', 'Horizontal velocity is constant while vertical motion has constant acceleration', 'Air pushes it down'], a: 2,
        e: 'Horizontally x grows steadily with time. Vertically y has a t² term. Combining the two gives y as a quadratic function of x, which is a parabola.' }
    ]
  };
})();