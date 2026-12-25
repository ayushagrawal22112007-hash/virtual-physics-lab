/* PhysiX AI: a local, rule-based physics tutor. No internet, API key or generative model. */
(function () {
  'use strict';
  var Lab = window.Lab || {};
  var $ = function (id) { return document.getElementById(id); };
  var inLab = !!$('simCanvas');
  var NAMES = { pendulum: 'Pendulum', projectile: 'Projectile Motion', circuits: "Ohm's Law & Circuits", refraction: "Refraction", doppler: 'Doppler & Interference', 'double-slit': "Double-Slit" };
  function ctx() { return inLab && Lab.getContext ? Lab.getContext() : {}; }
  function exp() { return ctx().experiment || null; }
  function obs() { return inLab && Lab.getObservations ? Lab.getObservations() : []; }
  function fx(v, n) { return Number(v).toFixed(n === undefined ? 3 : n); }
  function rad(d) { return d * Math.PI / 180; }
  function live() {
    return [].map.call(document.querySelectorAll('#readouts .readout'), function (d) {
      return '• ' + d.querySelector('span').textContent + ': ' + d.querySelector('b').textContent;
    }).join('\n');
  }
  function section(name) {
    var h = [].filter.call(document.querySelectorAll('#pane-theory h3'), function (x) { return x.textContent.toLowerCase().indexOf(name) === 0; })[0];
    if (!h) return null;
    var out = [], e = h.nextElementSibling;
    while (e && e.tagName !== 'H3') {
      if (e.tagName === 'UL') [].forEach.call(e.children, function (li) { out.push('• ' + li.textContent); }); else out.push(e.textContent);
      e = e.nextElementSibling;
    }
    return h.textContent + ':\n' + out.join('\n');
  }

  /* ---------- knowledge base: [pattern, answer] ---------- */
  var KB = {
    pendulum: [
      [/mass|heav/, function (c) { return 'For a simple pendulum, mass does not change the period. A heavier bob has more gravity pulling it, but also more inertia, and the two cancel: T = 2π√(L/g).' + (c.mass_kg ? '\nYour mass is ' + c.mass_kg + ' kg and the small-angle period is ' + fx(c.period_small_angle_s) + ' s.' : ''); }],
      [/moon|mars|gravity/, function (c) { var L = c.type === 'rod' ? 2 * c.length_m / 3 : c.length_m; return 'Weaker gravity pulls the pendulum back more gently, so it swings more slowly.\nFor your length, the small-angle period is:\n• Earth: ' + fx(2 * Math.PI * Math.sqrt(L / 9.8), 2) + ' s\n• Mars: ' + fx(2 * Math.PI * Math.sqrt(L / 3.71), 2) + ' s\n• Moon: ' + fx(2 * Math.PI * Math.sqrt(L / 1.62), 2) + ' s'; }],
      [/length|longer|period|formula/, function (c) { return 'T = 2π√(L/g)\nT: time for one full swing (s), L: length (m), g: gravity (m/s²).\nA longer pendulum has a longer path to travel, so T grows with √L. Four times the length gives twice the period.\nNow: L = ' + c.length_m + ' m, g = ' + c.g + ' m/s², T = ' + fx(c.period_small_angle_s) + ' s (small angle)' + (c.type === 'rod' ? ', using the rod length 2L/3' : '') + '.\nThis formula is accurate for small angles only. At your ' + c.angle_deg + '°, the exact period is ' + fx(c.period_exact_s) + ' s.'; }],
      [/energy|kinetic|potential/, function (c) { return 'Energy swaps between potential (highest at the ends) and kinetic (highest at the bottom). With no friction the total stays constant.\nNow: KE = ' + fx(c.kinetic_J, 4) + ' J, PE = ' + fx(c.potential_J, 4) + ' J, total = ' + fx(c.total_J, 4) + ' J.\nAnalogy: a swing is fastest at the lowest point.'; }]
    ],
    projectile: [
      [/angle|45|max.*range/, 'On level ground with no air resistance, 45° gives the maximum range, because R = v₀² sin 2θ / g and sin 90° = 1. Angles that add to 90° (such as 30° and 60°) give the same range.'],
      [/parabol|trajectory|curve/, 'Horizontal velocity stays constant, so x grows steadily with time. Gravity changes vertical velocity steadily, so y depends on t². Putting these together gives a parabola.'],
      [/veloci|speed|double/, 'If launch speed doubles (same angle and gravity), range and maximum height become 4 times larger (they depend on v₀²). Time of flight doubles.\nExample: a 20 m range becomes 80 m.'],
      [/range|height|time|formula/, 'R = v₀² sin 2θ / g (range)\nH = v₀² sin²θ / 2g (maximum height)\nT = 2 v₀ sin θ / g (time of flight)\nv₀: launch speed (m/s), θ: launch angle, g: gravity (m/s²).\nExample: v₀ = 20 m/s, θ = 45°, g = 9.8 gives R = 40.8 m.']
    ],
    circuits: [
      [/parallel/, function (c) { return 'In parallel, current gets an extra path, so total resistance falls: 1/Req = 1/R1 + 1/R2. It is like opening a second checkout counter.\nWith your ' + c.R1 + ' Ω and ' + c.R2 + ' Ω in parallel, Req = ' + fx(c.R1 * c.R2 / (c.R1 + c.R2)) + ' Ω.'; }],
      [/series/, function (c) { return 'In series there is one path, so the same current flows through both and resistances add: Req = R1 + R2 = ' + (c.R1 + c.R2) + ' Ω.'; }],
      [/ohm|voltage|current|resist|formula/, function (c) { return "Ohm's law: V = I R, so I = V / R.\nV: voltage (V), I: current (A), R: resistance (Ω).\nVoltage pushes the current and resistance opposes it, like water pressure and a narrow pipe. Doubling voltage doubles current. Halving resistance also doubles current.\nNow: I = " + c.V + ' V / ' + fx(c.Req) + ' Ω = ' + fx(c.I) + ' A.'; }],
      [/power/, function (c) { return 'Power P = V × I = ' + c.V + ' × ' + fx(c.I) + ' = ' + fx(c.P) + ' W.'; }]
    ],
    refraction: [
      [/critical/, function (c) { return 'The critical angle is the incident angle where the refracted ray grazes the boundary (90°): θc = sin⁻¹(n₂/n₁). It exists only when n₁ > n₂.\n' + (c.critical === null ? 'For ' + c.medium1 + ' to ' + c.medium2 + ' there is none.' : 'For ' + c.medium1 + ' to ' + c.medium2 + ' it is ' + fx(c.critical, 2) + '°.'); }],
      [/total|tir|internal/, function (c) { return 'Total internal reflection happens when light goes from a higher to a lower index AND the incident angle is above the critical angle. Snell\'s law would need sin θ₂ > 1, which is impossible, so the light reflects. Optical fibres use this.\nRight now it is ' + (c.tir ? 'happening.' : 'not happening.'); }],
      [/snell|refract|bend|formula/, function (c) { return "Snell's law: n₁ sin θ₁ = n₂ sin θ₂\nn: refractive index, θ: angle from the normal.\nLight changes speed in a new material and so changes direction, like a cart turning when one wheel hits sand first.\nNow: " + c.n1 + ' × sin ' + c.incident + '° ' + (c.tir ? 'is greater than ' + c.n2 + ', so there is no refracted ray.' : '= ' + c.n2 + ' × sin ' + fx(c.refraction, 2) + '°.'); }]
    ],
    doppler: [
      [/mach|cone|sonic/, function (c) { return 'When a source moves faster than sound (Mach > 1), its wavefronts pile up into a cone with sin μ = 1/M.\n' + (c.mach > 1 ? 'At Mach ' + c.mach + ', μ = ' + fx(c.cone_half_angle_deg, 1) + '°.' : 'Your speed is Mach ' + c.mach + ', so there is no cone.'); }],
      [/construct|destruct|interfer/, 'Constructive interference: waves arrive in step (path difference nλ) and add. Destructive: they arrive half a wavelength out, (n + ½)λ, and cancel.'],
      [/pitch|approach|doppler|frequency|formula|reced/, function (c) { return 'Waves in front of a moving source are squeezed together, so the pitch is higher. Behind it they are stretched, so it is lower.\nf\' = f·v/(v − vs) approaching, f·v/(v + vs) receding. v = 343 m/s.\n' + (c.mode !== 'doppler' ? 'You are in interference mode now.' : 'Now: f = ' + c.source_freq_hz + " Hz, vs = " + fx(c.source_speed_ms, 1) + " m/s, f' = " + (c.observed_freq_hz === null ? 'undefined (source at or above the speed of sound)' : fx(c.observed_freq_hz, 1) + ' Hz') + '.'); }]
    ],
    'double-slit': [
      [/separation|slit/, 'β = λD/d, so increasing the slit separation d makes fringes narrower and closer together. Doubling d halves β.'],
      [/wavelength|colou?r/, 'β = λD/d, so a longer wavelength gives wider fringes. Red fringes are wider than violet ones.'],
      [/fringe|interfer|cause|formula|width/, function (c) { return 'Waves from the two slits travel different distances. Whole wavelengths of difference give bright fringes, half-wavelengths give dark.\nβ = λD/d (λ: wavelength, D: screen distance, d: slit separation).\nNow: ' + c.wavelength_nm + ' nm × ' + c.screen_distance_m + ' m / ' + c.slit_separation_mm + ' mm = ' + fx(c.fringe_width_mm) + ' mm.'; }]
    ]
  };

  /* what-if calculations, using the current values for everything not mentioned */
  function whatIf(q, c, e) {
    var num = function (re) { var m = q.match(re); return m ? parseFloat(m[1]) : null; };
    var v;
    if (e === 'pendulum' && (v = num(/([\d.]+)\s*(?:m\b|met)/)) > 0) { var L = c.type === 'rod' ? 2 * v / 3 : v; return 'For a length of ' + v + ' m with g = ' + c.g + ' m/s², the small-angle period is ' + fx(2 * Math.PI * Math.sqrt(L / c.g), 2) + ' s. It is ' + fx(c.period_small_angle_s, 2) + ' s now.'; }
    if (e === 'circuits' && (v = num(/([\d.]+)\s*(?:v\b|volt)/)) !== null) return 'At ' + v + ' V with Req = ' + fx(c.Req) + ' Ω, the current would be ' + fx(v / c.Req) + ' A and the power ' + fx(v * v / c.Req) + ' W.';
    if (e === 'refraction' && (v = num(/([\d.]+)\s*(?:°|deg)/)) !== null && v <= 90) { var s = c.n1 * Math.sin(rad(v)) / c.n2; return 'At ' + v + '° from ' + c.medium1 + ' to ' + c.medium2 + (s > 1 ? ', there is total internal reflection.' : ', the refraction angle would be ' + fx(Math.asin(s) * 180 / Math.PI, 2) + '°.'); }
    if (e === 'double-slit' && (v = num(/([\d.]+)\s*nm/)) > 0) return 'At ' + v + ' nm with your d and D, the fringe width would be ' + fx(v * 1e-9 * c.screen_distance_m / (c.slit_separation_mm * 1e-3) * 1e3) + ' mm.';
    return null;
  }

  /* ---------- observation analysis ---------- */
  function pct(a, b) { return Math.abs(a - b) / Math.abs(b) * 100; }
  function analyse() {
    var rows = obs();
    if (!rows.length) return 'You have no readings for this experiment yet. Press Record Reading, then ask me again.';
    var get = function (r, h) { var x = r.c.filter(function (y) { return y.h === h; })[0]; return x ? x.v : null; };
    var out = 'You have ' + rows.length + ' reading(s).\n';
    rows.slice(-3).forEach(function (r, i) {
      out += '\nReading ' + (rows.length - Math.min(3, rows.length) + i + 1) + ':\n' + r.c.map(function (x) { return '• ' + x.h + ': ' + x.v; }).join('\n') + '\n';
      if (exp() === 'pendulum') {
        var m = parseFloat(get(r, 'Measured T (s)')), t = parseFloat(get(r, 'Exact T at this angle (s)')), sm = parseFloat(get(r, 'Theoretical T small-angle (s)'));
        if (m) out += 'Percentage error, measured vs exact: ' + fx(pct(m, t)) + ' %. Measured vs small-angle formula: ' + fx(pct(m, sm)) + ' %. The second gap comes mainly from the large release angle.\n';
        else out += 'No measured period yet. Let the pendulum swing for about two periods before recording.\n';
      }
    });
    if (exp() !== 'pendulum') out += '\nThese values are calculated from the ideal formulas, so no measurement error is modelled. To draw a conclusion, change one setting at a time, record again and compare.';
    return out + '\nTo check your own value, type: error 2.9 2.84 (your value, then the theoretical value).';
  }

  /* ---------- viva: [question, keyword patterns that must all match, hint, model answer] ---------- */
  function Q(q, k, h, a) { return { q: q, k: k, h: h, a: a }; }
  var VIVA = {
    pendulum: { beginner: [Q('What is the time period of a pendulum?', [/time/, /oscillat|swing|cycle|to and fro/], 'Think of one full swing.', 'The time taken for one complete oscillation.')],
      intermediate: [Q('How does the period change if the length is made four times larger?', [/doubl|twice|2/], 'T depends on √L.', 'It doubles.')],
      advanced: [Q('Why does T = 2π√(L/g) fail at large angles?', [/sin/, /small|approx|θ|theta/], 'Look at the restoring force.', 'It uses the approximation sin θ ≈ θ, valid only for small angles.')] },
    projectile: { beginner: [Q('Which force acts on an ideal projectile in flight?', [/gravity|weight/], 'It pulls downward.', 'Only gravity.')],
      intermediate: [Q('What is the vertical velocity at the highest point?', [/zero|\b0\b/], 'It stops rising.', 'Zero.')],
      advanced: [Q('Why do 30° and 60° give the same range?', [/sin/, /2|complement|90/], 'Look at sin 2θ.', 'sin 60° = sin 120°, because R depends on sin 2θ.')] },
    circuits: { beginner: [Q("State Ohm's law.", [/current/, /volt|potential/, /proportion|v ?= ?i ?r/], 'Relate V and I.', 'Current is proportional to voltage at constant temperature: V = IR.')],
      intermediate: [Q('Why is an ammeter connected in series?', [/same|all|current/, /through|pass|flow|current/], 'What must pass through it?', 'So that the current being measured flows through it.')],
      advanced: [Q('Which conservation law is behind Kirchhoff\'s current law?', [/charge/], 'What flows?', 'Conservation of charge.')] },
    refraction: { beginner: [Q('What is the normal?', [/perpendicular|90|right angle/], 'A reference line.', 'A line at 90° to the boundary.')],
      intermediate: [Q('Which two conditions are needed for total internal reflection?', [/dens|higher|n1|index/, /critical/], 'Think of direction and angle.', 'Light goes from higher to lower index, and the angle exceeds the critical angle.')],
      advanced: [Q('Does the frequency of light change on refraction?', [/no|same|constant|unchang|not change/], 'The source sets it.', 'No. Speed and wavelength change, frequency stays the same.')] },
    doppler: { beginner: [Q('How does pitch change as a source approaches?', [/high|increas|rise/], 'Think of a siren.', 'It is higher.')],
      intermediate: [Q('What happens to the wavelength in front of a moving source?', [/short|decreas|small|compress|squeez/], 'Waves bunch up.', 'It becomes shorter.')],
      advanced: [Q('What must two sources have to be coherent?', [/frequency|wavelength/, /phase/], 'Two things must stay fixed.', 'The same frequency and a constant phase difference.')] },
    'double-slit': { beginner: [Q('What does the double-slit experiment show about light?', [/wave/], 'Particles alone would give two bands.', 'Light behaves as a wave.')],
      intermediate: [Q('What happens to the fringe width if the screen is moved farther away?', [/increas|wider|larger|bigger/], 'β = λD/d.', 'It increases.')],
      advanced: [Q('What is the path difference for the first dark fringe?', [/half|λ ?\/ ?2|lambda ?\/ ?2|0\.5/], 'Crest meets trough.', 'Half a wavelength, λ/2.')] }
  };

  /* ---------- guided mode ---------- */
  function guideStep(i) {
    return ['Step 1 of 7: the aim.\n' + (section('aim') || ''),
      'Step 2 of 7: theory.\nRead the Theory & Formula tab, then ask me about anything unclear.\n' + (section('theory') || ''),
      'Step 3 of 7: settings.\nUse the Controls panel. Choose a starting value and change only ONE setting between readings.',
      'Step 4 of 7: run it.\nPress Play and watch the simulation. Current values:\n' + live(),
      'Step 5 of 7: record.\nPress Record Reading. Change one setting and record again, at least three times.',
      'Step 6 of 7: analyse.\n' + analyse(),
      'Step 7 of 7: conclude.\nWrite one sentence: "When I increased ___, ___ changed by ___, because ___." Then try the Viva Quiz.'][i];
  }

  /* ---------- home page: general questions, no live values ---------- */
  var HOME = [
    [/^(hi|hello|hey|namaste)\b/, 'Hello! Ask me about any of the six experiments, this website, or SDG 4.'],
    [/sdg|goal 4|quality education|sustainab/, 'SDG 4 is the United Nations goal for inclusive, equitable, quality education and lifelong learning. This lab supports it with free experiments that need no equipment or sign-up.'],
    [/which experiment|list|experiments|what can (you|i)/, 'There are six experiments:\n1. Pendulum\n2. Projectile Motion\n3. Ohm\'s Law & Circuits\n4. Refraction & Snell\'s Law\n5. Doppler Effect & Interference\n6. Young\'s Double-Slit\nClick Open Experiment on a card to start.'],
    [/virtual (physics )?lab|website|project|platform|about/, 'Virtual Physics Lab is a free, browser-based physics laboratory with six simulations, observation tables, CSV export, quizzes and me, a rule-based tutor.'],
    [/who are you|your name|are you (an? )?ai/, "I'm PhysiX AI, a rule-based tutor. I match your question to a built-in knowledge base. I am not a generative AI, so I can only answer prepared topics."],
    [/pendulum|time period/, 'A pendulum swings to and fro. For small angles, T = 2π√(L/g): a longer pendulum swings more slowly, and mass does not matter.'],
    [/projectile|trajectory|maximum range/, 'A projectile follows a parabola. Range R = v₀² sin 2θ / g, which is largest at 45° on level ground without air resistance.'],
    [/ohm|circuit|resist|current|voltage|series|parallel/, "Ohm's law: V = IR. In series, resistances add: R1 + R2. In parallel, 1/Req = 1/R1 + 1/R2, so the total is smaller than either resistor."],
    [/total internal|critical angle|tir/, 'Total internal reflection happens when light goes from a higher to a lower refractive index at more than the critical angle, θc = sin⁻¹(n₂/n₁).'],
    [/snell|refract|optics/, "Refraction is the bending of light as it changes medium. Snell's law: n₁ sin θ₁ = n₂ sin θ₂."],
    [/doppler|pitch|mach|sound/, 'The Doppler effect is the change in frequency heard when a source moves: higher when approaching, lower when moving away.'],
    [/double.?slit|young|fringe|interfer/, 'Waves from two coherent sources add or cancel, giving bright and dark fringes. Fringe width β = λD/d.']
  ];
  function home(q) {
    if (/viva|quiz|guide|reading|observation/.test(q)) return 'Open an experiment first. Viva practice, guided mode and reading analysis work inside each experiment.';
    var hit = HOME.filter(function (p) { return p[0].test(q); })[0];
    return hit ? hit[1] : "I don't have an answer for that. Try asking about an experiment, a formula such as Ohm's law, or SDG 4.";
  }

  var viva = null, step = -1;
  function answer(text) {
    var q = text.toLowerCase().trim(), e = exp(), c = ctx(), m;
    if (viva) {
      if (/^(stop|exit|end)\b/.test(q)) { var done = 'Viva ended. Score: ' + viva.score + ' / ' + viva.i; viva = null; return done; }
      var cur = viva.list[viva.i];
      if (q === 'hint') return 'Hint: ' + cur.h;
      var ok = q !== 'skip' && cur.k.every(function (r) { return r.test(q); });
      var res = (ok ? 'Good answer. ' : q === 'skip' ? 'Skipped. ' : 'Not matched. ') + 'Model answer: ' + cur.a;
      if (ok) viva.score++;
      viva.i++;
      if (viva.i < viva.list.length) return res + '\n\nNext question: ' + viva.list[viva.i].q;
      res += '\n\nViva finished. Score: ' + viva.score + ' / ' + viva.i + '\nI check key words only, so compare your wording with the model answer.'; viva = null; return res;
    }
    if (step >= 0 && /^next\b/.test(q)) { step++; var t = guideStep(step); if (step === 6) step = -1; return t; }
    if ((m = q.match(/error\D*?([\d.]+)\D+?([\d.]+)/)) && parseFloat(m[2])) return 'Percentage error = |' + m[1] + ' − ' + m[2] + '| / |' + m[2] + '| × 100 = ' + fx(pct(+m[1], +m[2])) + ' %';
    if (!e) return home(q);
    if (/guide/.test(q)) { step = 0; return guideStep(0) + '\n\nType "next" to continue.'; }
    if (/viva|test me|quiz me/.test(q)) {
      var lv = (q.match(/beginner|intermediate|advanced/) || [])[0];
      var list = lv ? VIVA[e][lv] : VIVA[e].beginner.concat(VIVA[e].intermediate, VIVA[e].advanced);
      viva = { list: list, i: 0, score: 0 };
      return 'Viva started' + (lv ? ' (' + lv + ')' : '') + '. Type your answer, or "hint", "skip" or "stop".\n\n' + list[0].q;
    }
    if (/observation|reading|table|conclu|error|differ/.test(q)) return analyse();
    if (/\baim\b|objective/.test(q)) return section('aim') || 'See the Theory tab.';
    if (/apparatus|equipment/.test(q)) return section('apparatus') || 'See the Theory tab.';
    if (/application|real.?life|used/.test(q)) return section('applications') || section('real') || 'See the Theory tab.';
    if (/assumption|limit/.test(q)) return section('assumptions') || 'See the Theory tab.';
    if (/procedure|how (do|to)/.test(q) && /experiment|procedure|perform|do this/.test(q)) return '1. Set the controls.\n2. Press Play and observe.\n3. Press Record Reading.\n4. Change one setting and repeat.\n5. Compare the readings and write a conclusion.';
    if (/current values|live|my values|result now/.test(q)) return 'Current values:\n' + live();
    var w = whatIf(q, c, e); if (w) return w;
    var hit = (KB[e] || []).filter(function (p) { return p[0].test(q); })[0];
    if (hit) return typeof hit[1] === 'function' ? hit[1](c) : hit[1];
    return "I don't have an answer for that in my local knowledge base. Try a suggested question, \"current values\", \"analyse my readings\", \"viva\" or \"guide me\".";
  }

  function explain(label, value) {
    var t = [[/equivalent/, 'The single resistance that would draw the same current from the battery.'], [/current/, "Charge flowing per second, found using Ohm's law I = V/R."], [/voltage/, 'The potential difference, V = IR.'], [/power/, 'Energy used per second, P = VI.'],
      [/critical/, 'Above this incident angle light is totally reflected.'], [/internal/, 'Says whether all light is reflected back.'], [/refraction/, "Found from Snell's law."], [/reflect/, 'The angle of reflection equals the angle of incidence. The percentage is how much light reflects.'],
      [/period/, 'Time for one complete oscillation.'], [/kinetic/, 'Energy of motion, largest at the bottom.'], [/potential/, 'Stored energy due to height, largest at the ends.'], [/fringe/, 'Position or spacing of bright and dark bands, from λD/d.'], [/observed|ratio f/, 'The frequency the listener hears, changed by the motion of the source.'], [/range/, 'Horizontal distance travelled before landing.'], [/height/, 'Highest point reached above the launch level.']]
      .filter(function (x) { return x[0].test(label.toLowerCase()); })[0];
    return label + ' = ' + value + '\n' + (t ? t[1] : 'See the Theory & Formula tab for the formula behind this value.');
  }

  /* ---------- chat window ---------- */
  var css = document.createElement('style');
  css.textContent = '.px-fab{position:fixed;right:18px;bottom:18px;z-index:60;border:0;border-radius:999px;padding:13px 18px;font:600 15px Inter,sans-serif;color:#fff;background:linear-gradient(135deg,#2563ff,#7c3aed);cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.35)}' +
    '.px{padding:0;position:fixed;right:18px;bottom:78px;z-index:60;width:min(380px,calc(100vw - 36px));height:min(560px,calc(100vh - 100px));display:flex;flex-direction:column;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:16px;box-shadow:0 16px 48px rgba(0,0,0,.45)}.px[hidden]{display:none}' +
    '.px header{display:flex;gap:6px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--line)}.px header div{flex:1;line-height:1.2}.px small{display:block;color:var(--muted);font-size:11px}' +
    '.px button.s{font:12px Inter,sans-serif;border:1px solid var(--line);background:var(--bg);color:var(--text);border-radius:8px;padding:5px 9px;cursor:pointer}' +
    '.px-log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;font-size:14px}.px-log p{margin:0;padding:9px 12px;border-radius:12px;white-space:pre-line;max-width:90%;background:var(--bg);border:1px solid var(--line)}.px-log p.me{align-self:flex-end;background:#2563ff;color:#fff;border-color:#2563ff}' +
    '.px-sug{display:flex;gap:6px;overflow-x:auto;padding:6px 12px;flex-shrink:0}.px-sug button{white-space:nowrap}.px form{display:flex;gap:8px;padding:10px 12px}.px input{flex:1;min-width:0;font:inherit;padding:9px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text)}.px-why{display:block;margin-top:4px;font-size:11px;border:0;background:none;color:var(--blue);cursor:pointer;padding:0}';
  document.head.appendChild(css);
  function el(tag, cls, text, parent) { var x = document.createElement(tag); if (cls) x.className = cls; if (text) x.textContent = text; if (parent) parent.appendChild(x); return x; }
  var fab = el('button', 'px-fab', '✦ PhysiX AI', document.body), box = el('section', 'px', '', document.body);
  box.hidden = true; box.setAttribute('aria-label', 'PhysiX AI chat');
  var head = el('header', '', '', box), title = el('div', '', '', head);
  el('b', '', 'PhysiX AI', title); el('small', '', 'Your Personal Physics Lab Assistant · local rule-based tutor', title);
  var clearB = el('button', 's', 'Clear', head), minB = el('button', 's', '—', head), closeB = el('button', 's', '✕', head);
  minB.setAttribute('aria-label', 'Minimize'); closeB.setAttribute('aria-label', 'Close');
  var log = el('div', 'px-log', '', box); log.setAttribute('aria-live', 'polite');
  var sug = el('div', 'px-sug', '', box), form = el('form', '', '', box), input = el('input', '', '', form);
  input.placeholder = 'Ask about this experiment…'; input.setAttribute('aria-label', 'Your question');
  el('button', 's', 'Send', form).type = 'submit';

  var KEY = 'vpl-chat-' + (exp() || 'home'), hist = [];
  try { hist = JSON.parse(sessionStorage.getItem(KEY)) || []; } catch (e) {}
  var WELCOME = "Hello! I'm PhysiX AI, your personal physics lab assistant. I can explain experiments, help you understand formulas, analyse your readings, and prepare you for viva questions. What would you like to explore today?";
  function bubble(t, me) { el('p', me ? 'me' : '', t, log); log.scrollTop = log.scrollHeight; }
  function keep(t, me) { hist.push([t, me]); try { sessionStorage.setItem(KEY, JSON.stringify(hist.slice(-60))); } catch (e) {} }
  function paint() { log.textContent = ''; bubble(WELCOME); hist.forEach(function (m) { bubble(m[0], m[1]); }); }
  function open() { box.hidden = false; input.focus(); log.scrollTop = log.scrollHeight; }
  function reply(question, fn) {
    open(); bubble(question, 1); keep(question, 1);
    var wait = el('p', '', 'PhysiX is typing…', log); log.scrollTop = log.scrollHeight;
    setTimeout(function () { wait.remove(); var a = fn(); bubble(a); keep(a, 0); }, 350);
  }
  function ask(t) { reply(t, function () { return answer(t); }); }
  fab.onclick = function () { if (box.hidden) open(); else box.hidden = true; };
  minB.onclick = function () { box.hidden = true; };
  closeB.onclick = function () { box.hidden = true; viva = null; step = -1; };
  clearB.onclick = function () { hist = []; viva = null; step = -1; try { sessionStorage.removeItem(KEY); } catch (e) {} paint(); };
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { box.hidden = true; fab.focus(); } });
  form.onsubmit = function (e) { e.preventDefault(); var t = input.value.trim(); if (t) { input.value = ''; ask(t); } };

  var SUG = { pendulum: ['Why does the period change with length?', 'Does mass affect the period?', 'What happens on the Moon?'],
    projectile: ['Which angle gives maximum range?', 'Why is the trajectory parabolic?', 'What if velocity doubles?'],
    circuits: ["Explain Ohm's law", 'Why does parallel resistance decrease?', 'What happens when voltage increases?'],
    refraction: ["Explain Snell's law", 'What is the critical angle?', 'Why does total internal reflection occur?'],
    doppler: ['Why does pitch increase when a source approaches?', 'What is a Mach cone?', 'Explain constructive interference'],
    'double-slit': ['What causes interference fringes?', 'How does wavelength affect fringe width?', 'What if slit separation increases?'] };
  var chips = exp() ? SUG[exp()].concat(['Guide me', 'Viva', 'Analyse my readings', 'Current values']) : ['Which experiments are there?', "Explain Ohm's law", "Explain Snell's law", 'What is SDG 4?'];
  chips.forEach(function (t) {
    el('button', 's', t, sug).onclick = function () { ask(t); };
  });
  paint();

  /* ---------- buttons on the lab page ---------- */
  if (inLab) {
    var bar = document.querySelector('.toolbar') || $('playBtn').parentNode;
    var g = el('button', 'btn btn-ghost small', 'Guide Me Through This Experiment', bar); g.onclick = function () { ask('Guide me'); };
    var tabBtn = el('button', 'btn btn-ghost small', 'Ask PhysiX AI about this tab', $('pane-theory').parentNode);
    tabBtn.onclick = function () {
      ask(!$('pane-obs').hidden ? 'Analyse my readings' : !$('pane-quiz').hidden ? 'Viva' : 'What is the aim?');
    };
    var addWhy = function () {
      [].forEach.call(document.querySelectorAll('#readouts .readout'), function (d) {
        if (d.querySelector('.px-why')) return;
        el('button', 'px-why', 'Explain this result', d).onclick = function () {
          var k = d.querySelector('span').textContent, v = d.querySelector('b').textContent;
          reply('Explain: ' + k, function () { return explain(k, v); });
        };
      });
    };
    new MutationObserver(addWhy).observe($('readouts'), { childList: true }); addWhy();
  }
  Lab.askAI = ask;
})();