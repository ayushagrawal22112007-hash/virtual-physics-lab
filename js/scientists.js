/* Scientists, facts and flashcards for the open experiment */
(function () {
  var id = window.Lab && window.Lab.getContext().experiment, after = document.querySelector('.tabs-wrap');
  // [scientists: name, years, contribution], fact, [flashcards: question, answer]
  var D = {
    'pendulum': [[['Galileo Galilei', '1564–1642', 'Studied how a pendulum keeps nearly regular time.'], ['Christiaan Huygens', '1629–1695', 'Designed the first working pendulum clock in 1656.']], 'A “seconds pendulum”, which takes one second for each swing, is about 1 metre long.', [['Does mass change the period of a simple pendulum?', 'No. It depends on length and gravity.'], ['What happens to the period on the Moon?', 'It gets longer, because gravity is weaker.']]],
    'projectile': [[['Galileo Galilei', '1564–1642', 'Showed that an ideal projectile follows a parabola.'], ['Isaac Newton', '1643–1727', 'Gave the laws of motion and gravitation.']], 'Without air resistance, launches at 30° and 60° with the same speed land at the same distance.', [['Which angle gives the maximum range on level ground?', '45°, ignoring air resistance.'], ['What is the vertical velocity at the highest point?', 'Zero.']]],
    'circuits': [[['Georg Ohm', '1789–1854', 'Published the law linking voltage and current in 1827.'], ['Gustav Kirchhoff', '1824–1887', 'Gave the two laws for currents and voltages in circuits.']], 'The units volt, ampere and ohm are all named after scientists.', [['State Ohm’s law.', 'V = IR, for a conductor at constant temperature.'], ['What is the same for resistors in parallel?', 'The voltage across them.']]],
    'refraction': [[['Ibn Sahl', 'about 940–1000', 'Described the law of refraction around the year 984.'], ['Willebrord Snellius', '1580–1626', 'Found the law again in 1621. It is now called Snell’s law.']], 'Optical fibres carry internet signals using total internal reflection.', [['Which way does light bend on entering glass from air?', 'Towards the normal.'], ['When can total internal reflection happen?', 'Going to a lower refractive index, above the critical angle.']]],
    'doppler': [[['Christian Doppler', '1803–1853', 'Proposed the Doppler effect in 1842.'], ['Ernst Mach', '1838–1916', 'Studied supersonic motion. Mach numbers are named after him.']], 'In 1845, Buys Ballot tested the effect with musicians riding on a train.', [['How does pitch change as a source approaches?', 'It sounds higher.'], ['What does Mach 1 mean?', 'Moving at the speed of sound.']]],
    'double-slit': [[['Thomas Young', '1773–1829', 'Showed interference of light, supporting the wave theory.'], ['Augustin-Jean Fresnel', '1788–1827', 'Developed the mathematics of light as a wave.']], 'Thomas Young also helped to decode Egyptian hieroglyphs.', [['What makes a bright fringe?', 'Waves arriving in step (constructive interference).'], ['What happens to fringes if the slits move closer?', 'They spread further apart.']]]
  }[id];
  if (!D || !after) return;
  var s = document.createElement('section');
  s.className = 'panel'; s.style.marginTop = '18px';
    var cards = D[0].map(function (p) {
    var f = p[0].split(' ').pop().toLowerCase();
    var box = 'width:120px;height:120px;border-radius:50%;border:3px solid var(--cyan);margin:0 auto 12px';
    var pic = f === 'sahl' ? '<div aria-hidden="true" style="' + box + ';font-size:56px;line-height:112px">🔭</div>'
      : '<img src="assets/images/' + f + (f === 'snellius' ? '.png' : '.jpg') + '" alt="Portrait of ' + p[0] + '" style="display:block;object-fit:cover;object-position:top;' + box + '">';
    return '<div style="border:1px solid rgba(6,182,212,.5);border-top:5px solid var(--cyan);border-radius:16px;padding:20px;text-align:center;background:rgba(6,182,212,.07)">' +
      pic + '<h3>' + p[0] + '</h3><small>' + p[1] + '</small><p>' + p[2] + '</p></div>';
  }).join('');
  s.innerHTML = '<h2>👩‍🔬 Meet the scientists</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:16px 0">' + cards +
    '</div><p><b>💡 Did you know?</b> ' + D[1] + '</p><h2>🃏 Flashcards</h2><p>Click a card to flip it.</p>';
  D[2].forEach(function (c, i) {
    var b = document.createElement('button'), front = true;
    b.className = 'btn btn-ghost';
    b.style.cssText = 'display:block;width:100%;max-width:520px;min-height:130px;margin-top:14px;white-space:normal';
    function show() {
      b.textContent = front ? 'Card ' + (i + 1) + ' question: ' + c[0] + ' (click to flip)' : 'Answer: ' + c[1];
      b.style.border = '2px solid ' + (front ? 'var(--cyan)' : 'var(--violet)');
    }
    b.onclick = function () { front = !front; show(); };
    show();
    s.appendChild(b);
  });
  after.insertAdjacentElement('afterend', s);
})();