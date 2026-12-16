(() => {
  'use strict';

  const moon = document.querySelector('.moon');
  const video = moon.querySelector('video');
  const still = moon.querySelector('img');
  const label = moon.querySelector('.phase');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const phases = [
    ['New moon', '0686'], ['Waxing crescent', '0768'],
    ['First quarter', '0849'], ['Waxing gibbous', '0936'],
    ['Full moon', '1023'], ['Waning gibbous', '1121'],
    ['Last quarter', '1219'], ['Waning crescent', '1306']
  ];
  const fps = 30;
  const framesPerPhase = 24;
  const cycle = phases.length * framesPerPhase;
  let phase = moon.hasAttribute('aria-controls') ? 1 : 4;
  let previousFrame = phase * framesPerPhase;
  let remaining = 0;
  let tick;
  let hideLabel;
  let generation = 0;

  video.currentTime = previousFrame / fps;

  function finish() {
    remaining = 0;
    previousFrame = phase * framesPerPhase;
    hideLabel = setTimeout(() => moon.classList.remove('show-phase'), 1800);
  }

  function showStill() {
    generation++;
    cancelAnimationFrame(tick);
    video.pause();
    video.hidden = true;
    still.src = 'assets/moon/' + phases[phase][1] + '.jpg';
    still.hidden = false;
    finish();
  }

  function advance() {
    const frame = Math.floor(video.currentTime * fps);
    const elapsed = frame - previousFrame;
    if (elapsed > 0 || elapsed < -cycle / 2) {
      remaining -= elapsed < 0 ? elapsed + cycle : elapsed;
      previousFrame = frame;
    }
    if (remaining <= 0) {
      video.pause();
      finish();
      if (frame !== previousFrame) video.currentTime = previousFrame / fps;
      return;
    }
    const speed = remaining > framesPerPhase ? 1.75 : 1;
    if (video.playbackRate !== speed) video.playbackRate = speed;
    tick = requestAnimationFrame(advance);
  }

  function setPhase(target) {
    if (target === phase) return;
    const adjacent = (phase + 1) % phases.length === target;
    phase = target;
    const [name] = phases[phase];
    label.textContent = name;
    moon.setAttribute('aria-label', name + (moon.hasAttribute('aria-controls') ?
      '. About Mohamed Salah' : '. Change moon phase'));
    moon.classList.add('show-phase');
    clearTimeout(hideLabel);

    if (!adjacent || reducedMotion.matches || video.error) return showStill();
    if (remaining) {
      remaining += framesPerPhase;
      return;
    }
    if (video.hidden) {
      video.currentTime = previousFrame / fps;
      video.hidden = false;
    }
    remaining = framesPerPhase;
    const playback = ++generation;
    video.playbackRate = 1;
    video.play().then(() => {
      if (playback !== generation || !remaining) return;
      still.hidden = true;
      tick = requestAnimationFrame(advance);
    }).catch(() => {
      if (playback === generation) showStill();
    });
  }

  moon.addEventListener('chapterchange', event => setPhase(event.detail));
  moon.addEventListener('click', () => {
    if (!document.body.classList.contains('reading')) setPhase((phase + 1) % phases.length);
  });

  video.addEventListener('error', showStill);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && remaining) showStill();
  });
})();
