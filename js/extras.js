/* Story missions and graphs from readings. Uses the saved observations; changes no other file. */
(function () {
  var Lab = window.Lab, id = Lab && Lab.getContext().experiment;
  var obs = document.getElementById('pane-obs'), table = document.getElementById('obsTable');
  if (!id || !obs) return;
  function near(t, tol) { return function (x) { return Math.abs(x - t) <= tol; }; }

  /* ---------- missions ---------- */
  var M = {
    'pendulum': ['The Moon clock', 'A clock on the Moon (g = 1.62 m/s²) needs a period of 5 seconds. How long must the simple pendulum be, in metres?', near(1.026, 0.04), 'Rearrange T = 2π√(L/g) to find L.'],
    'projectile': ['Rescue drop', 'On Earth, throw a supply pack at 20 m/s so it lands 35 m away on level ground. What launch angle, in degrees, will work?', function (a) { return a >= 0 && a <= 90 && Math.abs(400 * Math.sin(a * Math.PI / 90) / 9.8 - 35) <= 0.7; }, 'R = v² sin 2θ / g. There are two correct angles.'],
    'circuits': ['Protect the sensor', 'A 12 V series circuit has R1 = 10 Ω. The sensor needs a current of exactly 0.25 A. What must R2 be, in ohms?', near(38, 0.5), 'First find the total resistance, V ÷ I.'],
    'refraction': ['Trap the light', 'Light travels from glass (n = 1.50) towards air. Above which angle, in degrees, is it trapped inside the glass?', near(41.81, 0.5), 'At the critical angle, sin θc = n₂ ÷ n₁.'],
    'doppler': ['The speeding siren', 'A 440 Hz siren comes towards you and you hear 880 Hz. How fast is it moving, in Mach?', near(0.5, 0.02), 'f′ = f v / (v − vs).'],
    'double-slit': ['Mystery laser', 'With d = 0.3 mm and D = 1.5 m, the fringes are 3.0 mm apart. What is the laser’s wavelength, in nanometres?', near(600, 5), 'β = λD / d. Watch the units.']
  }[id];
  if (M) {
    var key = 'vpl-mission-' + id, done = false;
    try { done = localStorage.getItem(key) === '1'; } catch (e) {}
    var s = document.createElement('section');
    s.className = 'panel'; s.style.marginTop = '18px';
    s.innerHTML = '<h2>Mission: ' + M[0] + '</h2><p>' + M[1] + '</p><label>Your answer <input type="number" step="any" class="select"></label> <button class="btn btn-primary small">Check answer</button> <button class="btn btn-ghost small">Show hint</button><p role="status"></p>';
    var input = s.querySelector('input'), b = s.querySelectorAll('button'), out = s.querySelector('[role=status]');
    if (done) out.textContent = 'You have completed this mission.';
    b[0].onclick = function () {
      if (input.value === '') { out.textContent = 'Type a number first.'; return; }
      if (M[2](Number(input.value))) { out.textContent = 'Correct. Mission complete! Now test it in the simulation.'; try { localStorage.setItem(key, '1'); } catch (e) {} }
      else out.textContent = 'Not yet. Check your working and try again.';
    };
    b[1].onclick = function () { out.textContent = 'Hint: ' + M[3]; };
    document.querySelector('.workspace').insertAdjacentElement('afterend', s);
  }

  /* ---------- graphs ---------- */
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : null; }
  var sin = function (v) { var n = num(v); return n === null ? null : Math.sin(n * Math.PI / 180); };
  // title, x label, y label, settings that must match, x, y, straight-line fit?
  var G = {
    'pendulum': ['T² against length', 'Length (m)', 'T² (s²)', ['Type', 'Gravity g (m/s^2)'], function (r) { return num(r['Length L (m)']); }, function (r) { var t = num(r['Measured T (s)']); if (t === null) t = num(r['Exact T at this angle (s)']); return t === null ? null : t * t; }, true],
    'projectile': ['Range against launch angle', 'Angle (°)', 'Range (m)', ['Initial velocity v0 (m/s)', 'Gravity g (m/s^2)'], function (r) { return num(r['Launch angle (deg)']); }, function (r) { return num(r['Range R (m)']); }],
    'circuits': ['Voltage against current', 'Current (A)', 'Voltage (V)', ['Circuit', 'R1 (ohm)', 'R2 (ohm)'], function (r) { return num(r['Total current (A)']); }, function (r) { return num(r['Voltage (V)']); }, true],
    'refraction': ['sin θ₁ against sin θ₂', 'sin θ₂', 'sin θ₁', ['Medium 1', 'Medium 2'], function (r) { return sin(r['Refraction angle (°)']); }, function (r) { return r.TIR === 'No' ? sin(r['Incident angle (°)']) : null; }, true],
    'doppler': ['Heard frequency against source speed', 'Speed (Mach)', 'Frequency (Hz)', ['Mode', 'Source frequency f (Hz)', 'Direction'], function (r) { return r.Mode === 'Doppler' ? num(r['Source speed (Mach)']) : null; }, function (r) { return num(r["Observed frequency f' (Hz)"]); }],
    'double-slit': ['Fringe width against wavelength', 'Wavelength (nm)', 'Fringe width (mm)', ['Slit separation d (mm)', 'Screen distance D (m)'], function (r) { return num(r['Wavelength (nm)']); }, function (r) { return num(r['Fringe width (mm)']); }, true]
  }[id];
  if (!G) return;
  var box = document.createElement('div');
  box.innerHTML = '<h3>' + G[0] + '</h3><canvas width="700" height="360" style="max-width:100%" role="img" aria-label="' + G[0] + '"></canvas><p></p>';
  obs.appendChild(box);
  var cv = box.querySelector('canvas'), note = box.querySelector('p');
  function draw() {
    var rows = Lab.getObservations().map(function (row) { var o = {}; row.c.forEach(function (c) { o[c.h] = c.v; }); return o; });
    var last = rows[rows.length - 1];
    var pts = rows.filter(function (r) { return G[3].every(function (k) { return r[k] === last[k]; }); })
      .map(function (r) { return [G[4](r), G[5](r)]; })
      .filter(function (p) { return p[0] !== null && p[1] !== null; })
      .sort(function (a, b) { return a[0] - b[0]; });
    var g = cv.getContext('2d'); g.clearRect(0, 0, 700, 360);
    var xs = pts.map(function (p) { return p[0]; }), distinct = new Set(xs).size;
    cv.hidden = !pts.length;
    if (!pts.length) { note.textContent = 'Record readings to draw this graph.'; return; }
    var xMax = Math.max.apply(null, xs) * 1.1 || 1, yMax = Math.max.apply(null, pts.map(function (p) { return p[1]; })) * 1.1 || 1;
    function X(x) { return 70 + x / xMax * 610; }
    function Y(y) { return 310 - y / yMax * 290; }
    var css = getComputedStyle(document.body);
    g.fillStyle = g.strokeStyle = css.color; g.font = '13px sans-serif';
    g.beginPath(); g.moveTo(70, 20); g.lineTo(70, 310); g.lineTo(680, 310); g.stroke();
    for (var i = 0; i <= 5; i++) {
      g.textAlign = 'center'; g.fillText((xMax * i / 5).toPrecision(3), X(xMax * i / 5), 328);
      g.textAlign = 'right'; g.fillText((yMax * i / 5).toPrecision(3), 64, Y(yMax * i / 5) + 4);
    }
    g.textAlign = 'center'; g.fillText(G[1], 375, 350); g.textAlign = 'left'; g.fillText(G[2], 8, 12);
    var msg = 'Showing ' + pts.length + ' reading(s) with the same fixed settings as your latest one.';
    g.strokeStyle = '#06b6d4'; g.lineWidth = 2; g.beginPath();
    if (G[6] && distinct > 1) {
      var n = pts.length, mx = 0, my = 0, top = 0, bot = 0;
      pts.forEach(function (p) { mx += p[0] / n; my += p[1] / n; });
      pts.forEach(function (p) { top += (p[0] - mx) * (p[1] - my); bot += (p[0] - mx) * (p[0] - mx); });
      var m = top / bot;
      g.moveTo(X(pts[0][0]), Y(my + m * (pts[0][0] - mx))); g.lineTo(X(pts[n - 1][0]), Y(my + m * (pts[n - 1][0] - mx)));
      msg += ' Slope = ' + m.toPrecision(4) + '.';
      if (id === 'pendulum') msg += ' So g = 4π² ÷ slope = ' + (4 * Math.PI * Math.PI / m).toFixed(2) + ' m/s² (use small release angles).';
    } else if (!G[6]) pts.forEach(function (p) { g.lineTo(X(p[0]), Y(p[1])); });
    g.stroke();
    g.fillStyle = '#7c3aed'; pts.forEach(function (p) { g.beginPath(); g.arc(X(p[0]), Y(p[1]), 6, 0, 7); g.fill(); });
    note.textContent = msg;
  }
  new MutationObserver(draw).observe(table, { childList: true, subtree: true });
  document.getElementById('tab-obs').addEventListener('click', draw);
  draw();
})();