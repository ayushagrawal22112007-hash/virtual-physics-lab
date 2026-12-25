/* Experiment 5: Doppler Effect (Mode A) and Two-Source Wave Interference (Mode B) */
window.Lab = window.Lab || { modules: {} };
(function () {
  var V = 343;      // speed of sound in air at about 20 °C, in m/s
  var CU = 0.2;     // animation only: wave speed in canvas-widths per second
  var controls = [
    { id: 'mode', label: 'Mode', type: 'select', value: 'doppler', options: [
      { v: 'doppler', l: 'A: Doppler effect' }, { v: 'interference', l: 'B: Two-source interference' }] },
    { id: 'mach', label: 'Source speed', type: 'range', min: 0, max: 1.5, step: 0.05, value: 0.5, unit: 'Mach', tip: '1 Mach = speed of sound = 343 m/s' },
    { id: 'freq', label: 'Source frequency', type: 'range', min: 100, max: 1000, step: 10, value: 440, unit: 'Hz' },
    { id: 'dir', label: 'Source direction', type: 'select', value: 'toward', options: [
      { v: 'toward', l: 'Moving toward the listener' }, { v: 'away', l: 'Moving away from the listener' }] },
    { id: 'lambda', label: 'Wavelength λ', type: 'range', min: 0.5, max: 2, step: 0.1, value: 1, unit: 'm' },
    { id: 'sep', label: 'Source separation d', type: 'range', min: 0.5, max: 6, step: 0.1, value: 3, unit: 'm' }
  ];
  var p = {}, time = 0, sx = 0.1, waves = [], acc = 0, off = null, offCtx = null, img = null;
  controls.forEach(function (c) { p[c.id] = c.value; });

  function approaching() { return p.dir === 'toward'; }
  function vs() { return p.mach * V; }
  function tVis() { return Math.max(0.15, Math.min(0.8, 154 / p.freq)); }
  function fObs() {
    if (p.mach === 0) return p.freq;
    if (approaching()) return p.mach >= 1 ? null : p.freq * V / (V - vs());
    return p.freq * V / (V + vs());
  }
  function fInt() { return V / p.lambda; }
  function nBright() { return 2 * Math.floor(p.sep / p.lambda + 1e-9) + 1; }
  function nDark() { var r = p.sep / p.lambda; return r < 0.5 - 1e-9 ? 0 : 2 * (Math.floor(r - 0.5 + 1e-9) + 1); }
  function coneDeg() { return p.mach > 1 ? Math.asin(1 / p.mach) * 180 / Math.PI : null; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function startX() { return p.mach === 0 ? 0.42 : (approaching() ? 0.08 : 0.78); }

  function visibility() {
    var d = p.mode === 'doppler';
    [['mach', !d], ['freq', !d], ['dir', !d], ['lambda', d], ['sep', d]].forEach(function (a) {
      var e = document.getElementById('c-' + a[0]); if (e && e.parentNode) e.parentNode.hidden = a[1];
    });
  }
  function emit() { waves.push({ x: sx, t: time }); }
  function reset() { time = 0; acc = 0; waves = []; sx = startX(); emit(); visibility(); }
  function arrow(c, x1, y1, x2, y2, col) {
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    var a = Math.atan2(y2 - y1, x2 - x1);
    c.beginPath(); c.moveTo(x2, y2);
    c.lineTo(x2 - 9 * Math.cos(a - .4), y2 - 9 * Math.sin(a - .4));
    c.lineTo(x2 - 9 * Math.cos(a + .4), y2 - 9 * Math.sin(a + .4)); c.closePath(); c.fill();
  }

  function drawDoppler(c, w, h, o) {
    var cy = h / 2, X = sx * w, sign = approaching() ? 1 : -1, M = p.mach;
    waves.forEach(function (q) {
      var r = CU * (time - q.t) * w;
      c.strokeStyle = 'rgba(34,211,238,' + Math.max(0.1, 1 - r / (w * 0.8)).toFixed(2) + ')'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(q.x * w, cy, Math.max(r, 0.5), 0, 7); c.stroke();
    });
    if (M > 1) {                                           // Mach cone
      var mu = Math.asin(1 / M); c.strokeStyle = '#fbbf24'; c.lineWidth = 2; c.setLineDash([8, 6]);
      [-1, 1].forEach(function (s) {
        c.beginPath(); c.moveTo(X, cy); c.lineTo(X - sign * w * Math.cos(mu), cy + s * w * Math.sin(mu)); c.stroke();
      });
      c.setLineDash([]); c.fillStyle = '#fbbf24'; c.font = '13px Inter, sans-serif'; c.textAlign = 'left';
      c.fillText('Mach cone', Math.max(10, Math.min(w - 90, X - sign * 90 - 30)), cy - 70);
    }
    c.fillStyle = '#f97316'; c.beginPath(); c.arc(X, cy, 8, 0, 7); c.fill();
    c.fillStyle = '#a9b8d8'; c.font = '13px Inter, sans-serif'; c.textAlign = 'center'; c.fillText('Source', X, cy + 26);
    var lx = w * 0.9; c.strokeStyle = '#e8eefc'; c.lineWidth = 2.5; c.beginPath(); c.arc(lx, cy, 11, 0, 7); c.stroke();
    c.fillStyle = '#e8eefc'; c.beginPath(); c.arc(lx, cy, 3, 0, 7); c.fill();
    c.fillStyle = '#a9b8d8'; c.fillText('Listener (at rest)', lx - 10, cy + 32);
    if (o.vectors && M > 0) {
      var L = 30 + 50 * M; arrow(c, X, cy - 24, X + sign * L, cy - 24, '#22d3ee');
      c.fillStyle = '#22d3ee'; c.textAlign = 'center'; c.fillText('vs = ' + vs().toFixed(0) + ' m/s', X + sign * L / 2, cy - 34);
    }
    c.textAlign = 'left'; c.fillStyle = '#6f82aa'; c.font = '12px Inter, sans-serif';
    c.fillText('Animation is slowed down. Real speed of sound v = 343 m/s.', 16, h - 14);
    if (o.formulas) {
      var fo = fObs(); c.font = '14px Consolas, monospace'; c.fillStyle = '#a9b8d8';
      c.fillText(approaching() ? "f' = f · v / (v − vs)   (source approaching)" : "f' = f · v / (v + vs)   (source receding)", 16, 28);
      c.fillText('f = ' + p.freq + ' Hz,  vs = ' + vs().toFixed(0) + ' m/s', 16, 50);
      c.fillText(fo === null ? "f' undefined: source at or above the speed of sound" : "f' = " + fo.toFixed(1) + ' Hz', 16, 72);
    }
  }

  function drawInterference(c, w, h, o) {
    var cell = 5, gw = Math.ceil(w / cell), gh = Math.ceil(h / cell);
    if (!off || off.width !== gw || off.height !== gh) {
      off = document.createElement('canvas'); off.width = gw; off.height = gh; offCtx = off.getContext('2d'); img = offCtx.createImageData(gw, gh);
    }
    var ppm = w / 16, k = 2 * Math.PI / p.lambda, ph = time * 2 * Math.PI * 0.6, x0 = 2;
    var y1 = h / 2 / ppm - p.sep / 2, y2 = h / 2 / ppm + p.sep / 2, d = img.data, n = 0;
    for (var j = 0; j < gh; j++) for (var i = 0; i < gw; i++) {
      var mx = (i + 0.5) * cell / ppm, my = (j + 0.5) * cell / ppm;
      var s = (Math.cos(k * Math.hypot(mx - x0, my - y1) - ph) + Math.cos(k * Math.hypot(mx - x0, my - y2) - ph)) / 2;
      var v = (s + 1) / 2;
      d[n++] = 12 + 200 * v * v * v; d[n++] = 18 + 200 * Math.pow(v, 1.6); d[n++] = 40 + 200 * v; d[n++] = 255;
    }
    offCtx.putImageData(img, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(off, 0, 0, gw * cell, gh * cell);
    var X0 = x0 * ppm, mid = h / 2;
    if (o.vectors) {
      c.lineWidth = 1.5; var m, sn;
      for (m = -Math.floor(p.sep / p.lambda + 1e-9); m <= Math.floor(p.sep / p.lambda + 1e-9); m++) {
        sn = m * p.lambda / p.sep; c.strokeStyle = 'rgba(255,255,255,.6)'; c.setLineDash([8, 6]);
        c.beginPath(); c.moveTo(X0, mid); c.lineTo(X0 + w * Math.sqrt(1 - sn * sn), mid + w * sn); c.stroke();
      }
      for (m = -Math.floor(p.sep / p.lambda - 0.5 + 1e-9) - 1; m <= Math.floor(p.sep / p.lambda - 0.5 + 1e-9); m++) {
        sn = (m + 0.5) * p.lambda / p.sep; if (Math.abs(sn) > 1) continue; c.strokeStyle = 'rgba(251,146,60,.8)'; c.setLineDash([2, 6]);
        c.beginPath(); c.moveTo(X0, mid); c.lineTo(X0 + w * Math.sqrt(1 - sn * sn), mid + w * sn); c.stroke();
      }
      c.setLineDash([]);
    }
    [[y1, 'S1'], [y2, 'S2']].forEach(function (s) {
      c.fillStyle = '#f97316'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(X0, s[0] * ppm, 7, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#e8eefc'; c.font = '13px Inter, sans-serif'; c.textAlign = 'right'; c.fillText(s[1], X0 - 12, s[0] * ppm + 4);
    });
    c.textAlign = 'left'; c.font = '12px Inter, sans-serif'; c.fillStyle = '#e8eefc';
    c.fillText('Bright = constructive.  Dark = destructive.  Dashed lines: far-field directions.', 16, h - 14);
    if (o.formulas) {
      c.font = '14px Consolas, monospace';
      c.fillText('Constructive: path difference = nλ', w - 330, 28); c.fillText('Destructive: path difference = (n + ½)λ', w - 330, 50);
      c.fillText('f = v / λ = ' + fInt().toFixed(0) + ' Hz', w - 330, 72);
    }
  }

  window.Lab.modules.doppler = {
    controls: controls,
    set: function (id, v) { p[id] = v; reset(); },
    reset: reset,
    update: function (dt) {
      dt = Math.max(0, dt); time += dt;
      if (p.mode !== 'doppler') return;
      if (p.mach > 0) {
        sx += (approaching() ? 1 : -1) * p.mach * CU * dt;
        if (approaching() ? sx > 0.8 : sx < 0.06) { sx = startX(); waves = []; }
      }
      acc += dt; while (acc >= tVis()) { acc -= tVis(); emit(); }
      waves = waves.filter(function (q) { return CU * (time - q.t) < 1.15; });
    },
    draw: function (c, w, h, o) {
      c.fillStyle = '#0B0F19'; c.fillRect(0, 0, w, h);
      if (p.mode === 'doppler') drawDoppler(c, w, h, o); else drawInterference(c, w, h, o);
    },
    readouts: function () {
      if (p.mode === 'interference') {
        return [
          { k: 'Wavelength λ', v: p.lambda + ' m' }, { k: 'Frequency f = v / λ', v: fInt().toFixed(1) + ' Hz' },
          { k: 'Source separation d', v: p.sep + ' m' }, { k: 'Ratio d / λ', v: (p.sep / p.lambda).toFixed(2) },
          { k: 'Constructive directions', v: String(nBright()) }, { k: 'Destructive directions', v: String(nDark()) }
        ];
      }
      var fo = fObs();
      return [
        { k: 'Source frequency f', v: p.freq + ' Hz' }, { k: 'Source speed vs', v: vs().toFixed(1) + ' m/s (' + p.mach + ' Mach)' },
        { k: "Observed frequency f'", v: fo === null ? 'undefined (shock wave)' : fo.toFixed(1) + " Hz" },
        { k: "Ratio f' / f", v: fo === null ? 'n/a' : (fo / p.freq).toFixed(3) },
        { k: "Wavelength heard λ'", v: fo === null ? 'n/a' : (V / fo).toFixed(3) + ' m' },
        { k: 'Mach cone half-angle', v: coneDeg() === null ? 'none (subsonic)' : coneDeg().toFixed(1) + ' °' },
        { k: 'Speed of sound v', v: V + ' m/s' }
      ];
    },
    record: function () {
      var dop = p.mode === 'doppler', fo = dop ? fObs() : null, na = 'n/a';
      return [
        { h: 'Mode', v: dop ? 'Doppler' : 'Interference' },
        { h: 'Source speed (Mach)', v: dop ? p.mach : na },
        { h: 'Source frequency f (Hz)', v: dop ? p.freq : r2(fInt()) },
        { h: 'Direction', v: dop ? (approaching() ? 'toward listener' : 'away from listener') : na },
        { h: "Observed frequency f' (Hz)", v: dop ? (fo === null ? 'undefined' : r2(fo)) : na },
        { h: 'Wavelength (m)', v: dop ? (fo === null ? 'undefined' : Math.round(V / fo * 1000) / 1000) : p.lambda },
        { h: 'Source separation d (m)', v: dop ? na : p.sep },
        { h: 'Constructive directions', v: dop ? na : nBright() },
        { h: 'Destructive directions', v: dop ? na : nDark() }
      ];
    },
    context: function () {
      return { mode: p.mode, mach: p.mach, source_speed_ms: vs(), source_freq_hz: p.freq, direction: p.dir,
        observed_freq_hz: fObs(), cone_half_angle_deg: coneDeg(), wavelength_m: p.lambda, separation_m: p.sep,
        interference_freq_hz: fInt(), constructive_directions: nBright(), destructive_directions: nDark() };
    },
    theory:
      '<h3>Aim</h3><p>Mode A: to study how the frequency heard by a listener changes when a sound source moves. Mode B: to study how two coherent sources produce regions of loud and quiet sound.</p>' +
      '<h3>Apparatus</h3><ul><li>Sound source (loudspeaker or siren)</li><li>Stationary listener (microphone)</li><li>Signal generator (for two coherent sources)</li></ul>' +
      '<h3>Theory: Doppler effect</h3><p>A moving source keeps emitting wavefronts at its own frequency, but each new wave starts from a new position. In front of the source the waves are squeezed together (shorter wavelength, higher pitch). Behind it they are stretched out (longer wavelength, lower pitch).</p>' +
      '<span class="formula">f\' = f · v / (v − vs)&nbsp;&nbsp;&nbsp;source approaching a stationary listener</span>' +
      '<span class="formula">f\' = f · v / (v + vs)&nbsp;&nbsp;&nbsp;source receding from a stationary listener</span>' +
      '<span class="formula">Mach number M = vs / v&nbsp;&nbsp;&nbsp;Mach cone: sin μ = v / vs = 1 / M (only if M &gt; 1)</span>' +
      '<h3>Theory: two-source interference</h3><p>Two sources with the same frequency and a fixed phase relationship are coherent. Where the two waves arrive in step, they add (loud). Where they arrive out of step, they cancel (quiet).</p>' +
      '<span class="formula">Constructive: path difference = n λ&nbsp;&nbsp;&nbsp;(n = 0, ±1, ±2, …)</span>' +
      '<span class="formula">Destructive: path difference = (n + ½) λ</span>' +
      '<span class="formula">Far field: d sin θ = n λ (bright)&nbsp;&nbsp;&nbsp;d sin θ = (n + ½) λ (dark)&nbsp;&nbsp;&nbsp;v = f λ</span>' +
      '<h3>Variables</h3><ul><li><b>f</b>: frequency of the source (Hz). <b>f\'</b>: frequency heard by the listener (Hz)</li><li><b>v</b>: speed of sound, 343 m/s in air at about 20 °C</li><li><b>vs</b>: speed of the source (m/s)</li><li><b>λ</b>: wavelength (m). <b>d</b>: distance between the two sources (m)</li></ul>' +
      '<h3>Assumptions and limits</h3><ul><li>The listener and the air are at rest. Only the source moves, directly along the line to the listener.</li><li>Sound always travels at 343 m/s relative to the air, whatever the source speed.</li><li>For an approaching source the formula fails at Mach 1 and above (division by zero or a negative value). There the waves pile up into a shock wave, so the simulation shows the observed frequency as undefined.</li><li>The animation is slowed down so you can see it. The readouts use the real values.</li><li>Interference mode shows an ideal wave: equal amplitudes, and amplitude fading with distance is ignored. The dashed direction lines are valid far from the sources.</li></ul>' +
      '<h3>Real-life uses</h3><p>Radar speed guns, medical blood-flow ultrasound, weather radar, measuring the speed of stars and galaxies, noise-cancelling headphones and concert-hall acoustics.</p>',
    quiz: [
      { q: 'An ambulance with its siren on is driving towards you. How does the pitch you hear compare with the siren\'s true pitch?',
        o: ['Lower', 'Higher', 'The same', 'It changes randomly'], a: 1,
        e: 'The wavefronts are squeezed together in front of the moving source. A shorter wavelength at the same wave speed means a higher frequency.' },
      { q: 'A Mach cone forms when…',
        o: ['The source is at rest', 'The source moves slower than sound', 'The source moves faster than the sound it produces', 'The listener moves towards the source'], a: 2,
        e: 'When the source outruns its own waves, the wavefronts pile up along a cone. The half-angle follows sin μ = 1 / M.' },
      { q: 'Two coherent sources produce constructive interference at a point when the path difference from the two sources is…',
        o: ['Always zero', 'A whole number of wavelengths (nλ)', 'A half-integer number of wavelengths ((n + ½)λ)', 'One quarter of a wavelength'], a: 1,
        e: 'If the two waves arrive differing by whole wavelengths, their crests line up and add. A half-integer path difference makes a crest meet a trough and cancel.' }
    ]
  };
})();