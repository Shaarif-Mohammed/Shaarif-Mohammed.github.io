{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero animations: play once, hold the last frame, offer a replay.
  for (const box of document.querySelectorAll('[data-hero]')) {
    const v = box.querySelector('video');
    const b = box.querySelector('.replay');
    if (!v || !b) continue;
    if (reduce) {
      v.removeAttribute('autoplay');
      v.pause();
      b.textContent = 'Play animation';
    } else {
      const p = v.play();
      if (p && p.catch) p.catch(() => { b.textContent = 'Play animation'; });
    }
    b.addEventListener('click', () => {
      v.currentTime = 0;
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
      b.textContent = 'Replay';
    });
  }

  // Screenshot galleries.
  const lb = document.querySelector('.lb');
  const lbImg = lb && lb.querySelector('img');
  for (const gal of document.querySelectorAll('.gal')) {
    const track = gal.querySelector('.track');
    const items = [...track.children];
    const dots = gal.querySelector('.dots');
    const cap = gal.querySelector('.cap');
    let cur = 0;
    dots.innerHTML = items.map((_, i) => `<button type="button" aria-label="Show screenshot ${i + 1} of ${items.length}"></button>`).join('');
    const dotBtns = [...dots.children];
    const mark = i => {
      cur = i;
      dotBtns.forEach((d, k) => d.classList.toggle('on', k === i));
      cap.textContent = items[i].dataset.cap || '';
    };
    const go = i => {
      i = (i + items.length) % items.length;
      track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
      mark(i);
    };
    dotBtns.forEach((d, i) => d.addEventListener('click', () => go(i)));
    gal.querySelector('.g-prev').addEventListener('click', () => go(cur - 1));
    gal.querySelector('.g-next').addEventListener('click', () => go(cur + 1));
    let t;
    track.addEventListener('scroll', () => {
      clearTimeout(t);
      t = setTimeout(() => mark(Math.round(track.scrollLeft / track.clientWidth)), 80);
    });
    gal.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    });
    if (lb) for (const s of gal.querySelectorAll('.shot')) {
      s.addEventListener('click', () => {
        const im = s.querySelector('img');
        lbImg.src = im.src; lbImg.alt = im.alt;
        lb.classList.add('open');
      });
    }
    mark(0);
  }
  if (lb) {
    lb.addEventListener('click', () => lb.classList.remove('open'));
    addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('open'); });
  }
}
