/* Experiment 1: Simple & Compound Pendulum */
window.Lab = window.Lab || { modules: {} };
(function () {
  var G = { earth: 9.8, moon: 1.62, mars: 3.71 };
  var NAMES = { earth: 'Earth', moon: 'Moon', mars: 'Mars' };
  var controls = [
    { id: 'mode', label: 'Pendulum type', type: 'select', value: 'simple', options: [
      { v: 'simple', l: 'Simple (point bob)' }, { v: 'rod', l: 'Compound (uniform rod)' }] },
    { id: 'L', label: 'Length L', type: 'range', min: 0.5, max: 3, step: 0.1, value: 2, unit: 'm', tip: 'String length (simple) or rod length (compound)' },
    { id: 'm', label: 'Mass m', type: 'range', min: 0.1, max: 5, step: 0.1, value: 1, unit: 'kg', tip: 'Bob mass (simple) or rod mass (compound)' },
    { id: 'angle', label: 'Release angle θ₀', type: 'range', min: 1, max: 80, step: 1, value: 20, unit: '°', tip: 'Angle from the vertical at which the pendulum is released from rest' },
    { id: 'planet', label: 'Gravity', type: 'select', value: 'earth', options: [
      { v: 'earth', l: 'Earth (9.8 m/s²)' }, { v: 'moon', l: 'Moon (1.62 m/s²)' }, { v: 'mars', l: 'Mars (3.71 m/s²)' }] }
  ];
  var p = {}, th, om, time, lastCross, measT, STEP = 1 / 480;
  controls.forEach(function (c) { p[c.id] = c.value; });

  function rad(d) { return d * Math.PI / 180; }
  function g() { return G[p.planet]; }
  function Leff() { return p.mode === 'rod' ? 2 * p.L / 3 : p.L; }      // equivalent simple-pendulum length
  function inertia() { return p.mode === 'rod' ? p.m * p.L * p.L / 3 : p.m * p.L * p.L; } // about the pivot
  function dcm() { return p.mode === 'rod' ? p.L / 2 : p.L; }           // pivot to centre of mass
  function T0() { return 2 * Math.PI * Math.sqrt(Leff() / g()); }
  function agm(a, b) { for (var i = 0; i < 20; i++) { var t = (a + b) / 2; b = Math.sqrt(a * b); a = t; } return a; }
  function Tex() { return T0() / agm(1, Math.cos(rad(p.angle) / 2)); }  // exact period for the chosen amplitude
  function omega() { return Math.sqrt(g() / Leff()); }
  function PE() { return p.m * g() * dcm() * (1 - Math.cos(th)); }
  function KE() { return 0.5 * inertia() * om * om; }
  function Emax() { return p.m * g() * dcm() * (1 - Math.cos(rad(p.angle))); }
  function acc(x) { return -(g() / Leff()) * Math.sin(x); }
  function r4(x) { return Math.round(x * 10000) / 10000; }

  function reset() { th = rad(p.angle); om = 0; time = 0; lastCross = null; measT = null; }
  function step(h) {
    var kb1 = acc(th), ka1 = om;
    var ka2 = om + 0.5 * h * kb1, kb2 = acc(th + 0.5 * h * ka1);
    var ka3 = om + 0.5 * h * kb2, kb3 = acc(th + 0.5 * h * ka2);
    var ka4 = om + h * kb3, kb4 = acc(th + h * ka3);
    var prev = th;
    th += h / 6 * (ka1 + 2 * ka2 + 2 * ka3 + ka4);
    om += h / 6 * (kb1 + 2 * kb2 + 2 * kb3 + kb4);
    time += h;
    if (prev < 0 && th >= 0) {                       // upward zero-crossing: one full period apart
      var tc = time - h * th / (th - prev);
      if (lastCross !== null) measT = tc - lastCross;
      lastCross = tc;
    }
  }
  function arrow(c, x1, y1, x2, y2, col) {
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    var a = Math.atan2(y2 - y1, x2 - x1);
    c.beginPath(); c.moveTo(x2, y2);
    c.lineTo(x2 - 9 * Math.cos(a - .4), y2 - 9 * Math.sin(a - .4));
    c.lineTo(x2 - 9 * Math.cos(a + .4), y2 - 9 * Math.sin(a + .4)); c.closePath(); c.fill();
  }

  window.Lab.modules.pendulum = {
    controls: controls,
    set: function (id, v) { p[id] = v; reset(); },
    reset: reset,
    update: function (dt) { var n = Math.max(1, Math.ceil(dt / STEP)); for (var i = 0; i < n; i++) step(dt / n); },
    draw: function (c, w, h, o) {
      c.fillStyle = '#0B0F19'; c.fillRect(0, 0, w, h);
      var px = Math.max(20, (h - 130) / 3.2), ox = w * 0.42, oy = 50, Lp = p.L * px, a0 = rad(p.angle);
      c.fillStyle = '#34456f'; c.fillRect(ox - 70, oy - 14, 140, 10);
      c.setLineDash([6, 6]); c.lineWidth = 1;
      c.strokeStyle = '#4b5d8a'; c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox, oy + Lp + 36); c.stroke();     // equilibrium line
      c.strokeStyle = '#2a3a63'; c.beginPath(); c.arc(ox, oy, Lp, Math.PI / 2 - a0, Math.PI / 2 + a0); c.stroke(); // swing path
      c.setLineDash([]);
      var bx = ox + Lp * Math.sin(th), by = oy + Lp * Math.cos(th);
      var r = Math.min(44, Lp * 0.5), s = Math.PI / 2 - th;
      c.strokeStyle = '#06b6d4'; c.lineWidth = 2; c.beginPath(); c.arc(ox, oy, r, Math.min(Math.PI / 2, s), Math.max(Math.PI / 2, s)); c.stroke();
      if (p.mode === 'rod') {
        c.strokeStyle = '#8fb4ff'; c.lineWidth = 9; c.lineCap = 'round';
        c.beginPath(); c.moveTo(ox, oy); c.lineTo(bx, by); c.stroke(); c.lineCap = 'butt';
        c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(ox + Lp / 2 * Math.sin(th), oy + Lp / 2 * Math.cos(th), 5, 0, 7); c.fill();
      } else {
        c.strokeStyle = '#cbd5e1'; c.lineWidth = 2; c.beginPath(); c.moveTo(ox, oy); c.lineTo(bx, by); c.stroke();
        c.fillStyle = '#2563ff'; c.strokeStyle = '#8fe9ff'; c.lineWidth = 2;
        c.beginPath(); c.arc(bx, by, 10 + 5 * Math.sqrt(p.m), 0, 7); c.fill(); c.stroke();
      }
      c.fillStyle = '#e8eefc'; c.beginPath(); c.arc(ox, oy, 4, 0, 7); c.fill();
      if (o.vectors) {
        var v = p.L * om, len = Math.max(-110, Math.min(110, v * 28));
        arrow(c, bx, by, bx + len * Math.cos(th), by - len * Math.sin(th), '#22d3ee');
      }
      var bh = h - 170, base = h - 44, E = Emax() || 1;
      c.font = '12px Inter, sans-serif'; c.fillStyle = '#a9b8d8'; c.textAlign = 'center';
      c.fillText('Energy', w - 80, 26);
      [[KE(), '#06b6d4', 'KE', w - 100], [PE(), '#7c3aed', 'PE', w - 60]].forEach(function (b) {
        var hh = Math.max(0, Math.min(1, b[0] / E)) * bh;
        c.fillStyle = '#1b2540'; c.fillRect(b[3] - 14, base - bh, 28, bh);
        c.fillStyle = b[1]; c.fillRect(b[3] - 14, base - hh, 28, hh);
        c.fillStyle = '#a9b8d8'; c.fillText(b[2], b[3], base + 16);
      });
      c.textAlign = 'right'; c.fillText(NAMES[p.planet] + ' · g = ' + g() + ' m/s²', w - 16, h - 12);
      if (o.formulas) {
        c.textAlign = 'left'; c.font = '14px Consolas, monospace'; c.fillStyle = '#a9b8d8';
        c.fillText(p.mode === 'rod' ? 'T = 2π√(2L / 3g) = ' + T0().toFixed(3) + ' s' : 'T = 2π√(L / g) = ' + T0().toFixed(3) + ' s', 16, 28);
        c.fillText('Exact at θ₀ = ' + p.angle + '°: ' + Tex().toFixed(3) + ' s', 16, 50);
        c.fillText('E = KE + PE = ' + (KE() + PE()).toFixed(3) + ' J', 16, 72);
      }
    },
    readouts: function () {
      return [
        { k: 'Period T (small-angle formula)', v: T0().toFixed(3) + ' s' },
        { k: 'Period at this angle (exact)', v: Tex().toFixed(3) + ' s' },
        { k: 'Measured period (simulation)', v: measT === null ? 'measuring…' : measT.toFixed(3) + ' s' },
        { k: 'Angular frequency ω', v: omega().toFixed(3) + ' rad/s' },
        { k: 'Angle θ now', v: (th * 180 / Math.PI).toFixed(1) + ' °' },
        { k: 'Maximum potential energy', v: Emax().toFixed(4) + ' J' },
        { k: 'Kinetic energy now', v: KE().toFixed(4) + ' J' },
        { k: 'Potential energy now', v: PE().toFixed(4) + ' J' },
        { k: 'Total mechanical energy', v: (KE() + PE()).toFixed(4) + ' J' }
      ];
    },
    record: function () {
      return [
        { h: 'Type', v: p.mode === 'rod' ? 'Compound (rod)' : 'Simple' },
        { h: 'Length L (m)', v: p.L }, { h: 'Mass m (kg)', v: p.m },
        { h: 'Release angle (deg)', v: p.angle }, { h: 'Gravity g (m/s^2)', v: g() },
        { h: 'Theoretical T small-angle (s)', v: r4(T0()) },
        { h: 'Exact T at this angle (s)', v: r4(Tex()) },
        { h: 'Measured T (s)', v: measT === null ? 'n/a' : r4(measT) },
        { h: 'Angular frequency (rad/s)', v: r4(omega()) },
        { h: 'Max potential energy (J)', v: r4(Emax()) }
      ];
    },
    context: function () {
      return { type: p.mode, length_m: p.L, mass_kg: p.m, angle_deg: p.angle, planet: p.planet, g: g(),
        period_small_angle_s: T0(), period_exact_s: Tex(), period_measured_s: measT, omega_rad_s: omega(),
        kinetic_J: KE(), potential_J: PE(), total_J: KE() + PE(), max_potential_J: Emax() };
    },
    theory:
      '<h3>Aim</h3><p>To study how the time period of a pendulum depends on its length, mass, release angle and gravity.</p>' +
      '<h3>Apparatus</h3><ul><li>Rigid support (pivot)</li><li>Inextensible string and metal bob (simple pendulum), or a uniform rod (compound pendulum)</li><li>Protractor and metre scale</li><li>Stopwatch</li></ul>' +
      '<h3>Theory</h3><p>When a pendulum is pulled aside and released, gravity pulls it back towards the vertical. It swings back and forth in a repeating motion. For small angles (below about 10°) the motion is simple harmonic and the period does not depend on the amplitude or the mass.</p>' +
      '<span class="formula">T = 2π √(L / g)&nbsp;&nbsp;&nbsp;(simple pendulum, small angle)</span>' +
      '<span class="formula">ω = √(g / L)&nbsp;&nbsp;&nbsp;&nbsp;T = 2π / ω</span>' +
      '<span class="formula">T = 2π √( I / (m g d) )&nbsp;&nbsp;&nbsp;(compound pendulum)</span>' +
      '<span class="formula">Uniform rod about one end: I = mL²/3, d = L/2, so T = 2π √(2L / 3g)</span>' +
      '<span class="formula">PE = m g d (1 − cos θ)&nbsp;&nbsp;&nbsp;KE = ½ I ω²&nbsp;&nbsp;&nbsp;E = KE + PE</span>' +
      '<h3>Variables</h3><ul><li><b>T</b>: time period in seconds (time for one full swing and back)</li><li><b>L</b>: length in metres</li><li><b>g</b>: gravitational acceleration in m/s² (Earth 9.8, Moon 1.62, Mars 3.71)</li><li><b>m</b>: mass in kg</li><li><b>I</b>: moment of inertia about the pivot, in kg·m²</li><li><b>d</b>: distance from the pivot to the centre of mass, in metres</li><li><b>θ</b>: angle from the vertical</li></ul>' +
      '<h3>What this simulation does</h3><p>The simulation solves the full pendulum equation numerically (it does not assume small angles). The "small-angle formula" readout is the textbook prediction. The "exact" readout includes the effect of a large amplitude. The "measured period" is timed from the moving pendulum, so you can compare theory with the simulation.</p>' +
      '<h3>Assumptions and limits</h3><ul><li>No air resistance and no friction at the pivot, so energy stays constant.</li><li>The string is massless and does not stretch.</li><li>Gravity is uniform.</li></ul>' +
      '<h3>Real-life uses</h3><p>Pendulum clocks, metronomes, measuring g at different places, seismometers and playground swings.</p>',
    quiz: [
      { q: 'The length of a simple pendulum is made 4 times larger (g unchanged). What happens to the time period?',
        o: ['It becomes 4 times larger', 'It becomes 2 times larger', 'It becomes half', 'It does not change'], a: 1,
        e: 'T is proportional to √L. Four times the length gives √4 = 2 times the period.' },
      { q: 'The mass of the bob is doubled. What happens to the time period of a simple pendulum?',
        o: ['It doubles', 'It halves', 'It stays the same', 'It becomes √2 times larger'], a: 2,
        e: 'Mass cancels out. The restoring force and the inertia both grow with mass, so T = 2π√(L/g) has no m in it.' },
      { q: 'The same pendulum is taken from Earth to the Moon. What happens to its period?',
        o: ['It becomes shorter', 'It becomes longer', 'It stays the same', 'It becomes zero'], a: 1,
        e: 'The Moon has weaker gravity (1.62 m/s²). Since T is proportional to 1/√g, the period gets longer, about 2.5 times.' }
    ]
  };
})();