/* Ohm's Law & Circuits module (plugs into lab.js) */
window.Lab = window.Lab || { modules: {} };
(function () {
  'use strict';
  var p = { V: 12, R1: 10, R2: 20, type: 'series' }, ph = [0, 0, 0];

  function solve() {
    var s = p.type === 'series';
    var Req = s ? p.R1 + p.R2 : (p.R1 * p.R2) / (p.R1 + p.R2), I = p.V / Req;
    var I1 = s ? I : p.V / p.R1, I2 = s ? I : p.V / p.R2;
    var V1 = I1 * p.R1, V2 = I2 * p.R2;
    return { series: s, V: p.V, R1: p.R1, R2: p.R2, Req: Req, I: I, I1: I1, I2: I2, V1: V1, V2: V2,
      P: p.V * I, P1: V1 * I1, P2: V2 * I2 };
  }
  function n(v, u) { return v.toFixed(3) + ' ' + u; }

  function draw(c, w, h, o) {
    var s = solve(), k = Math.min(w / 800, h / 500);
    c.fillStyle = '#0B0F19'; c.fillRect(0, 0, w, h);
    c.save(); c.translate((w - 800 * k) / 2, (h - 500 * k) / 2); c.scale(k, k);

    function path(pts, col, wid) {
      c.strokeStyle = col || '#94a3b8'; c.lineWidth = wid || 2; c.beginPath();
      pts.forEach(function (q, i) { if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.stroke();
    }
    function text(t, x, y, col, al, size) {
      c.fillStyle = col || '#e8eefc'; c.textAlign = al || 'center'; c.font = '600 ' + (size || 14) + 'px Inter, sans-serif'; c.fillText(t, x, y);
    }
    function dots(pts, phase) {
      var len = [], total = 0, i;
      for (i = 1; i < pts.length; i++) { len.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); total += len[i - 1]; }
      for (var d = phase % 28; d < total; d += 28) {
        var r = d; for (i = 0; r > len[i]; i++) r -= len[i];
        var a = pts[i], b = pts[i + 1], t = r / len[i];
        c.fillStyle = '#22d3ee'; c.beginPath(); c.arc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 3.5, 0, 7); c.fill();
      }
    }
    function resistor(x, y, vertical, name, R, V) {
      c.fillStyle = '#1b2540'; c.strokeStyle = '#a78bfa'; c.lineWidth = 2;
      var bw = vertical ? 26 : 70, bh = vertical ? 70 : 26;
      c.fillRect(x - bw / 2, y - bh / 2, bw, bh); c.strokeRect(x - bw / 2, y - bh / 2, bw, bh);
      var tx = vertical ? x + 20 : x, al = vertical ? 'left' : 'center', ty = vertical ? y - 4 : y + 32;
      text(name + ' = ' + R + ' Ω', tx, ty, '#e8eefc', al, 13);
      text(V.toFixed(2) + ' V', tx, ty + 18, '#fbbf24', al, 13);
    }
    function meter(x, y, letter, value, col, tx, ty, al) {
      c.fillStyle = '#0B0F19'; c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 19, 0, 7); c.fill(); c.stroke();
      text(letter, x, y + 5, col); text(value, tx, ty, col, al, 13);
    }
    function arrow(x, y, angle, label, lx, ly) {
      if (!o.vectors) return;
      c.save(); c.translate(x, y); c.rotate(angle); c.fillStyle = '#4ade80';
      c.beginPath(); c.moveTo(10, 0); c.lineTo(-7, -8); c.lineTo(-7, 8); c.fill(); c.restore();
      text(label, lx, ly, '#4ade80', 'center', 12);
    }

    if (s.series) {
      var loop = [[70, 100], [490, 100], [490, 380], [70, 380], [70, 100]];
      path(loop); path([[230, 100], [230, 45], [470, 45], [470, 100]], '#64748b');
      dots(loop, ph[0]);
      resistor(300, 100, false, 'R1', s.R1, s.V1); resistor(410, 100, false, 'R2', s.R2, s.V2);
      meter(350, 45, 'V', s.V.toFixed(2) + ' V', '#fbbf24', 378, 37, 'left');
      arrow(250, 380, Math.PI, 'I = ' + n(s.I, 'A'), 250, 405);
    } else {
      var main = [[330, 380], [70, 380], [70, 100], [330, 100]];
      var b1 = [[330, 100], [330, 380]], b2 = [[330, 100], [480, 100], [480, 380], [330, 380]];
      path(main); path(b1); path(b2); path([[230, 100], [230, 380]], '#64748b');
      dots(main, ph[0]); dots(b1, ph[1]); dots(b2, ph[2]);
      resistor(330, 250, true, 'R1', s.R1, s.V1); resistor(480, 250, true, 'R2', s.R2, s.V2);
      meter(230, 240, 'V', s.V.toFixed(2) + ' V', '#fbbf24', 230, 280, 'center');
      arrow(200, 380, Math.PI, 'I = ' + n(s.I, 'A'), 200, 405);
      arrow(330, 160, Math.PI / 2, 'I₁ = ' + n(s.I1, 'A'), 380, 150);
      arrow(480, 160, Math.PI / 2, 'I₂ = ' + n(s.I2, 'A'), 530, 150);
    }
    /* battery and ammeter */
    c.fillStyle = '#0B0F19'; c.fillRect(48, 222, 44, 36);
    path([[46, 230], [94, 230]], '#f87171', 4); path([[57, 250], [83, 250]], '#e8eefc', 8);
    text('+', 36, 226, '#f87171'); text('−', 36, 262); text(s.V + ' V', 100, 246, '#e8eefc', 'left');
    meter(150, 100, 'A', n(s.I, 'A'), '#4ade80', 150, 70, 'center');
    text(s.series ? 'Series circuit' : 'Parallel circuit', 270, 450, '#a9b8d8', 'center', 16);

    /* V-I graph */
    var gx = 600, gy = 380, gw = 170, gh = 230;
    var need = 24 / s.Req, pow = Math.pow(10, Math.floor(Math.log10(need)));
    var top = [1, 2, 5, 10].filter(function (m) { return m * pow >= need; })[0] * pow;
    path([[gx, gy - gh], [gx, gy], [gx + gw, gy]], '#64748b');
    text('V-I graph', gx + gw / 2, gy - gh - 24);
    text('I (A)', gx, gy - gh - 6, '#a9b8d8', 'center', 12);
    text(String(+top.toFixed(3)), gx - 5, gy - gh + 12, '#a9b8d8', 'right', 11);
    text('0', gx - 5, gy + 14, '#a9b8d8', 'right', 11);
    text('24', gx + gw, gy + 16, '#a9b8d8', 'center', 11);
    text('V (volts)', gx + gw / 2, gy + 32, '#a9b8d8', 'center', 12);
    path([[gx, gy], [gx + gw, gy - gh * (24 / s.Req) / top]], '#22d3ee', 2.5);
    c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(gx + gw * s.V / 24, gy - gh * s.I / top, 6, 0, 7); c.fill();

    if (o.formulas) {
      text((s.series ? 'Req = R1 + R2 = ' : '1/Req = 1/R1 + 1/R2, Req = ') + n(s.Req, 'Ω'), 20, 480, '#fde68a', 'left');
      text('I = V / Req = ' + n(s.I, 'A'), 780, 480, '#fde68a', 'right');
    }
    c.restore();
  }

  Lab.modules.circuits = {
    controls: [
      { id: 'type', label: 'Circuit type', type: 'select', value: 'series', options: [{ v: 'series', l: 'Series' }, { v: 'parallel', l: 'Parallel' }] },
      { id: 'V', label: 'Battery voltage V', min: 1, max: 24, step: 1, value: 12, unit: 'V' },
      { id: 'R1', label: 'Resistor R1', min: 2, max: 100, step: 1, value: 10, unit: 'Ω' },
      { id: 'R2', label: 'Resistor R2', min: 2, max: 100, step: 1, value: 20, unit: 'Ω' }
    ],
    set: function (id, v) { p[id] = v; },
    reset: function () { ph = [0, 0, 0]; },
    update: function (dt) { var s = solve(); [s.I, s.I1, s.I2].forEach(function (i, j) { ph[j] += i * 12 * dt; }); },
    draw: draw,
    readouts: function () {
      var s = solve();
      return [{ k: 'Equivalent resistance', v: n(s.Req, 'Ω') }, { k: 'Total current I', v: n(s.I, 'A') },
        { k: 'Current in R1', v: n(s.I1, 'A') }, { k: 'Current in R2', v: n(s.I2, 'A') },
        { k: 'Voltage across R1', v: n(s.V1, 'V') }, { k: 'Voltage across R2', v: n(s.V2, 'V') },
        { k: 'Total power', v: n(s.P, 'W') }, { k: 'Power in R1', v: n(s.P1, 'W') }, { k: 'Power in R2', v: n(s.P2, 'W') }];
    },
    record: function () {
      var s = solve(), r = function (v) { return Math.round(v * 10000) / 10000; };
      return [{ h: 'Circuit', v: s.series ? 'Series' : 'Parallel' }, { h: 'Voltage (V)', v: s.V }, { h: 'R1 (ohm)', v: s.R1 }, { h: 'R2 (ohm)', v: s.R2 },
        { h: 'Req (ohm)', v: r(s.Req) }, { h: 'Total current (A)', v: r(s.I) }, { h: 'I1 (A)', v: r(s.I1) }, { h: 'I2 (A)', v: r(s.I2) },
        { h: 'V1 (V)', v: r(s.V1) }, { h: 'V2 (V)', v: r(s.V2) }, { h: 'Power (W)', v: r(s.P) }];
    },
    context: solve,
    theory: '<h3>Aim</h3><p>To verify Ohm\'s law and compare series and parallel circuits.</p>' +
      '<h3>Apparatus</h3><p>Battery, two resistors, ammeter (in series), voltmeter (in parallel) and connecting wires.</p>' +
      '<h3>Theory</h3><p>For an ohmic resistor at constant temperature, current is directly proportional to voltage.</p>' +
      '<span class="formula">V = I R&nbsp;&nbsp;&nbsp;P = V I</span><span class="formula">Series: Req = R1 + R2</span><span class="formula">Parallel: 1/Req = 1/R1 + 1/R2</span>' +
      '<p>V: voltage in volts. I: current in amperes. R: resistance in ohms. P: power in watts.</p>' +
      '<h3>Kirchhoff\'s laws</h3><p>Current law: current entering a junction equals current leaving it (parallel: I = I1 + I2). Voltage law: voltages around a loop add up to the battery voltage (series: V = V1 + V2).</p>' +
      '<h3>Applications</h3><p>Home wiring (parallel), decorative light strings, fuses and voltage dividers.</p>' +
      '<h3>Assumptions</h3><p>Ideal battery, wires and meters, and constant resistances. Moving dots show conventional current (positive to negative). Their speed is proportional to current but is not the real speed of electrons.</p>',
    quiz: [
      { q: 'You add a second resistor in parallel. What happens to the equivalent resistance?', o: ['It increases', 'It decreases', 'It stays the same', 'It becomes zero'], a: 1, e: 'There is one more path for current, so the total resistance falls below the smallest resistor.' },
      { q: 'Two unequal resistors are in series. Which quantity is the same for both?', o: ['Voltage', 'Power', 'Current', 'Resistance'], a: 2, e: 'There is only one path, so the same current flows through both.' },
      { q: 'The voltage across a fixed resistor is doubled. What happens to the power?', o: ['It becomes 4 times', 'It doubles', 'It halves', 'It does not change'], a: 0, e: 'P = V²/R, so doubling V gives 4 times the power.' }
    ]
  };
})();