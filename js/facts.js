/* "Did You Know?" rotating physics facts for the home page */
(function () {
  'use strict';
  var FACTS = [
    ['pendulum', 'A pendulum that takes exactly one second for each swing is about 99 cm long on Earth.'],
    ['pendulum', 'The same pendulum would swing about 2.5 times more slowly on the Moon.'],
    ['projectile', 'Without air resistance, launches at 30° and 60° with the same speed land at the same distance.'],
    ['circuits', 'Electrons in a household wire drift slower than 1 mm per second, yet a lamp lights almost at once.'],
    ['refraction', 'Diamonds sparkle partly because their critical angle is only about 24°, which traps light inside.'],
    ['refraction', 'Undersea optical fibres carry most of the internet traffic between continents using reflected light.'],
    ['doppler', 'Sound travels more than 4 times faster in water than in air.'],
    ['doppler', 'The Concorde passenger jet cruised at about twice the speed of sound.'],
    ['doppler', 'Light from distant galaxies is stretched towards red, showing that the universe is expanding.'],
    ['double-slit', 'Thomas Young showed in the early 1800s that light behaves as a wave.'],
    ['double-slit', 'Even electrons sent one at a time slowly build up an interference pattern.']
  ];
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var sec = document.createElement('section');
  sec.setAttribute('aria-label', 'Did you know');
  sec.style.padding = '40px 0 0';
  sec.innerHTML = '<div class="wrap"><div class="card" style="border-left:4px solid var(--cyan)">' +
    '<span class="tag">💡 DID YOU KNOW?</span><p style="font-size:1.2rem;color:var(--text);min-height:3.2em"></p>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
    '<a class="btn btn-primary small">Try this experiment</a>' +
    '<button class="btn btn-ghost small" type="button">Next fact</button>' +
    '<button class="btn btn-ghost small" type="button">Pause</button></div></div></div>';
  hero.insertAdjacentElement('afterend', sec);
  var text = sec.querySelector('p'), link = sec.querySelector('a'), btns = sec.querySelectorAll('button');
  var i = Math.floor(Math.random() * FACTS.length), hover = false;
  var paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show() { text.textContent = FACTS[i][1]; link.href = 'lab.html?exp=' + FACTS[i][0]; }
  function next() { i = (i + 1) % FACTS.length; show(); }
  function label() { btns[1].textContent = paused ? 'Play' : 'Pause'; }
  btns[0].addEventListener('click', next);
  btns[1].addEventListener('click', function () { paused = !paused; label(); });
  sec.addEventListener('mouseenter', function () { hover = true; });
  sec.addEventListener('mouseleave', function () { hover = false; });
  setInterval(function () { if (!paused && !hover) next(); }, 7000);
  label(); show();
})();