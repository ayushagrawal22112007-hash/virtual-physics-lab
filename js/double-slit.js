/* Experiment 6: Young's Double-Slit Experiment */
window.Lab = window.Lab || { modules: {} };
(function () {
  var WIN = 15;   // the screen window shows y from -15 mm to +15 mm
  var controls = [
    { id: 'wl', label: 'Wavelength λ', type: 'range', min: 400, max: 700, step: 5, value: 550, unit: 'nm', tip: 'Violet is about 400 nm, red about 700 nm' },
    { id: 'd', label: 'Slit separation d', type: 'range', min: 0.1, max: 1, step: 0.05, value: 0.3, unit: 'mm', tip: 'Distance between the centres of the two slits' },
    { id: 'D', label: 'Screen distance D', type: 'range', min: 0.5, max: 3, step: 0.1, value: 1.5, unit: 'm', tip: 'Distance from the slits to the screen' }
  ];
  var p = {}, time = 0, strip = null, stripKey = '';
  controls.forEach(function (c) { p[c.id] = c.value; });

  function lam() { return p.wl * 1e-9; }              // nm to m
  function dm() { return p.d * 1e-3; }                // mm to m
  function beta() { return lam() * p.D / dm(); }      // fringe width in m
  function bmm() { return beta() * 1e3; }
  function nView() { return 2 * Math.floor(WIN / bmm() + 1e-9) + 1; }
  function r4(x) { return Math.round(x * 10000) / 10000; }
  function rgb(l) {                                   // wavelength (nm) to RGB
    var r, g, b;
    if (l < 440) { r = -(l - 440) / 60; g = 0; b = 1; } else if (l < 490) { r = 0; g = (l - 440) / 50; b = 1; }
    else if (l < 510) { r = 0; g = 1; b = -(l - 510) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; b = 0; }
    else if (l < 645) { r = 1; g = -(l - 645) / 65; b = 0; } else { r = 1; g = 0; b = 0; }
    var f = l < 420 ? 0.3 + 0.7 * (l - 380) / 40 : 1;
    return [Math.pow(r * f, 0.8) * 255, Math.pow(g * f, 0.8) * 255, Math.pow(b * f, 0.8) * 255];
  }
  function buildStrip(hs) {
    var cv = document.createElement('canvas'); cv.width = 60; cv.height = hs;
    var c = cv.getContext('2d'), im = c.createImageData(60, hs), col = rgb(p.wl);
    var a = Math.PI * dm() / (lam() * p.D), hp = 2 * WIN * 1e-3 / hs, ah = a * hp, sinc = ah < 1e-9 ? 1 : Math.sin(ah) / ah;
    for (var j = 0; j < hs; j++) {
      var y = (hs / 2 - (j + 0.5)) * hp, I = 0.5 + 0.5 * Math.cos(2 * a * y) * sinc;   // cos² averaged over one pixel
      for (var i = 0; i < 60; i++) { var n = (j * 60 + i) * 4; im.data[n] = col[0] * I; im.data[n + 1] = col[1] * I; im.data[n + 2] = col[2] * I; im.data[n + 3] = 255; }
    }
    c.putImageData(im, 0, 0); return cv;
  }

  window.Lab.modules['double-slit'] = {
    controls: controls,
    set: function (id, v) { p[id] = v; },
    reset: function () { time = 0; },
    update: function (dt) { time += Math.max(0, dt); },
    draw: function (c, w, h, o) {
      c.fillStyle = '#0B0F19'; c.fillRect(0, 0, w, h);
      var sx0 = w * 0.6, ty = 36, hs = Math.max(80, Math.round(h - 72)), cy = ty + hs / 2, pxmm = hs / (2 * WIN);
      var slitX = w * 0.14, dv = 24 + (p.d - 0.1) / 0.9 * 70, lv = 12 + (p.wl - 400) / 300 * 18, col = rgb(p.wl);
      var colS = 'rgb(' + col.map(Math.round).join(',') + ')', span = sx0 - slitX - 6;
      c.strokeStyle = colS; c.lineWidth = 2; c.beginPath(); c.moveTo(16, cy); c.lineTo(slitX - 10, cy); c.stroke();
      c.fillStyle = '#a9b8d8'; c.font = '12px Inter, sans-serif'; c.textAlign = 'left'; c.fillText('Laser', 16, cy - 10);
      c.save(); c.beginPath(); c.rect(slitX, 0, span, h); c.clip(); c.lineWidth = 1.5;
      [cy - dv / 2, cy + dv / 2].forEach(function (sy) {
        for (var k = 0; k * lv < span + lv; k++) {
          var r = (((time * 0.6) % 1) + k) * lv;
          c.strokeStyle = 'rgba(' + col.map(Math.round).join(',') + ',' + Math.max(0.06, 0.6 * (1 - r / span)).toFixed(2) + ')';
          c.beginPath(); c.arc(slitX, sy, r, -Math.PI / 2, Math.PI / 2); c.stroke();
        }
      });
      c.restore();
      c.fillStyle = '#4b5d8a';
      c.fillRect(slitX - 4, 0, 8, cy - dv / 2 - 3); c.fillRect(slitX - 4, cy - dv / 2 + 3, 8, dv - 6); c.fillRect(slitX - 4, cy + dv / 2 + 3, 8, h - cy - dv / 2 - 3);
      var key = [p.wl, p.d, p.D, hs].join('|');
      if (key !== stripKey) { strip = buildStrip(hs); stripKey = key; }
      c.drawImage(strip, sx0, ty);
      c.strokeStyle = '#34456f'; c.lineWidth = 1; c.strokeRect(sx0 - .5, ty - .5, 61, hs + 1);
      var a = Math.PI * dm() / (lam() * p.D), gx = sx0 + 60 + 14, gw = Math.max(40, w - gx - 20);
      c.strokeStyle = '#22d3ee'; c.lineWidth = 2; c.beginPath();
      for (var j = 0; j <= hs; j += 2) {
        var y = (hs / 2 - j) / pxmm * 1e-3, I = Math.pow(Math.cos(a * y), 2), px = gx + I * gw;
        if (j === 0) c.moveTo(px, ty + j); else c.lineTo(px, ty + j);
      }
      c.stroke(); c.strokeStyle = '#34456f'; c.beginPath(); c.moveTo(gx, ty); c.lineTo(gx, ty + hs); c.stroke();
      c.fillStyle = '#a9b8d8'; c.textAlign = 'left'; c.fillText('Screen', sx0, ty - 12); c.fillText('Intensity', gx, ty - 12);
      c.textAlign = 'right'; c.fillText('+' + WIN + ' mm', sx0 - 8, ty + 10); c.fillText('0', sx0 - 8, cy + 4); c.fillText('−' + WIN + ' mm', sx0 - 8, ty + hs);
      if (o.vectors) {
        var b = bmm(), n, yy;
        if (b * pxmm >= 6) for (n = -Math.floor(WIN / b); n <= Math.floor(WIN / b); n++) {
          yy = cy - n * b * pxmm; c.fillStyle = '#fff'; c.fillRect(sx0 + 62, yy - 1, 8, 2);
          yy = cy - (n + 0.5) * b * pxmm; if (Math.abs((n + 0.5) * b) <= WIN) { c.fillStyle = '#fb923c'; c.fillRect(sx0 + 62, yy - 1, 5, 2); }
        }
        if (b < WIN) {
          c.setLineDash([6, 5]); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.2;
          [0, b].forEach(function (ym) { c.beginPath(); c.moveTo(slitX, cy); c.lineTo(sx0, cy - ym * pxmm); c.stroke(); });
          c.setLineDash([]);
        }
        c.fillStyle = '#a9b8d8'; c.textAlign = 'left'; c.fillText('white ticks: bright   orange ticks: dark', sx0 - 80, h - 12);
      }
      c.textAlign = 'left'; c.fillStyle = '#6f82aa'; c.fillText('Diagram not to scale', 16, h - 12);
      if (o.formulas) {
        c.font = '14px Consolas, monospace'; c.fillStyle = '#a9b8d8';
        c.fillText('β = λD / d = ' + bmm().toFixed(3) + ' mm', slitX + 14, 28);
        c.fillText('bright: y = nβ   dark: y = (n + ½)β', slitX + 14, 50);
        c.fillText('I = I₀ cos²(π d y / λD)', slitX + 14, 72);
      }
    },
    readouts: function () {
      return [
        { k: 'Fringe width β = λD / d', v: bmm().toFixed(3) + ' mm' }, { k: 'Wavelength λ', v: p.wl + ' nm (' + (lam()).toExponential(2) + ' m)' },
        { k: 'Slit separation d', v: p.d + ' mm' }, { k: 'Screen distance D', v: p.D + ' m' },
        { k: '1st bright fringe (n = 1)', v: '±' + bmm().toFixed(3) + ' mm' }, { k: '1st dark fringe (n = 0)', v: '±' + (bmm() / 2).toFixed(3) + ' mm' },
        { k: 'Angular spacing λ / d', v: (lam() / dm() * 1000).toFixed(3) + ' mrad' }, { k: 'Bright fringes in ±' + WIN + ' mm view', v: String(nView()) }
      ];
    },
    record: function () {
      return [
        { h: 'Wavelength (nm)', v: p.wl }, { h: 'Slit separation d (mm)', v: p.d }, { h: 'Screen distance D (m)', v: p.D },
        { h: 'Fringe width (mm)', v: r4(bmm()) }, { h: '1st bright fringe y1 (mm)', v: r4(bmm()) },
        { h: '1st dark fringe y (mm)', v: r4(bmm() / 2) }, { h: 'Angular spacing (mrad)', v: r4(lam() / dm() * 1000) }
      ];
    },
    context: function () {
      return { wavelength_nm: p.wl, slit_separation_mm: p.d, screen_distance_m: p.D, fringe_width_mm: bmm(),
        first_bright_mm: bmm(), first_dark_mm: bmm() / 2, bright_fringes_in_view: nView() };
    },
    theory:
      '<h3>Aim</h3><p>To observe the interference pattern of light from two narrow slits and to see how the fringe width depends on wavelength, slit separation and screen distance.</p>' +
      '<h3>Apparatus</h3><ul><li>Monochromatic light source (laser)</li><li>Double slit</li><li>Screen</li><li>Metre scale</li></ul>' +
      '<h3>Theory</h3><p>Light from the two slits acts like two coherent sources. At each point on the screen the two waves have travelled different distances. Where the path difference is a whole number of wavelengths, crests meet crests and the screen is bright. Where it is a half-integer number of wavelengths, crests meet troughs and the screen is dark.</p>' +
      '<span class="formula">Path difference = d sin θ ≈ d y / D</span>' +
      '<span class="formula">Bright fringes: y = n λ D / d&nbsp;&nbsp;&nbsp;(n = 0, ±1, ±2, …)</span>' +
      '<span class="formula">Dark fringes: y = (n + ½) λ D / d</span>' +
      '<span class="formula">Fringe width: β = λ D / d</span>' +
      '<span class="formula">Intensity: I = I₀ cos²( π d y / (λ D) )</span>' +
      '<h3>Variables</h3><ul><li><b>λ</b>: wavelength of light (m). The slider is in nm: 1 nm = 10⁻⁹ m</li><li><b>d</b>: distance between the slits (m). The slider is in mm: 1 mm = 10⁻³ m</li><li><b>D</b>: distance from slits to screen (m)</li><li><b>y</b>: position on the screen measured from the centre (m)</li><li><b>β</b>: distance between two neighbouring bright (or dark) fringes (m)</li></ul>' +
      '<h3>What you should notice</h3><ul><li>Larger wavelength gives wider fringes (red is wider than violet).</li><li>Larger slit separation gives narrower fringes.</li><li>Larger screen distance gives wider fringes.</li></ul>' +
      '<h3>Assumptions and limits</h3><ul><li>Light is coherent and of a single wavelength.</li><li>The slits are very narrow, so each acts as a point source. The single-slit brightness envelope is ignored, so all bright fringes have equal brightness.</li><li>D is much larger than d and y, so the small-angle approximation holds.</li><li>The wave animation is a schematic. It is not to scale because the real slit gap is about 10 000 times smaller than the screen distance.</li><li>The screen shows only ±' + WIN + ' mm. If β is larger than that, only the central fringe is visible.</li></ul>' +
      '<h3>Real-life uses</h3><p>Measuring the wavelength of light, testing the wave nature of light and of electrons, and precise measurement in interferometers.</p>',
    quiz: [
      { q: 'The laser is changed from violet (400 nm) to red (700 nm). Nothing else changes. What happens to the fringe width?',
        o: ['It decreases', 'It increases', 'It stays the same', 'The fringes disappear'], a: 1,
        e: 'β = λD / d, so β is proportional to λ. A longer wavelength gives wider fringes.' },
      { q: 'The two slits are moved further apart (d increases). What happens to the fringes?',
        o: ['They get wider', 'They get closer together', 'They do not change', 'They turn dark'], a: 1,
        e: 'β = λD / d, so β is inversely proportional to d. A larger separation squeezes the fringes together.' },
      { q: 'What makes a bright fringe at a point on the screen?',
        o: ['Light from one slit is blocked', 'The path difference of the two waves is a whole number of wavelengths', 'The path difference is half a wavelength', 'The two beams do not meet there'], a: 1,
        e: 'When the path difference is nλ, the waves arrive in step. Their amplitudes add, which gives constructive interference and a bright fringe.' }
    ]
  };
})();