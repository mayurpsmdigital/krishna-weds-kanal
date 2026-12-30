(() => {
  const $ = s => document.querySelector(s), root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const opening = $('#opening'), music = $('#music'), sound = $('#sound');

  // ---- music: our own tune; the dhol comes in at 51.43 seconds ----
  const START = 0, follow = $('#follow');
  let begun = false, touring = false, base = START, stamp = 0;
  const songTime = () => base + (music.paused || !stamp ? 0 : (performance.now() - stamp) / 1000);
  const sync = () => { const t = music.currentTime; if (!stamp || music.paused || Math.abs(t - songTime()) > .12) base = t; else base = songTime(); stamp = performance.now(); };
  const showSound = () => { const on = !music.paused; sound.classList.toggle('on', on); sound.setAttribute('aria-pressed', on); sound.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); };
  const toStart = () => { if (music.currentTime < START - 1) music.currentTime = START; };
  const playSong = () => {
    if (!begun) {
      begun = true; music.volume = 0; toStart(); music.addEventListener('loadedmetadata', toStart, { once: true });
      const up = setInterval(() => { if (music.paused) return; music.volume = Math.min(.55, music.volume + .05); if (music.volume >= .55) clearInterval(up); }, 110);
    }
    music.play().catch(() => {});
  };
  music.addEventListener('playing', () => { stamp = 0; sync(); showSound(); requestAnimationFrame(tour); });
  music.addEventListener('play', showSound); music.addEventListener('pause', () => { base = music.currentTime; stamp = 0; showSound(); });
  music.addEventListener('waiting', () => { base = music.currentTime; stamp = 0; });
  music.addEventListener('seeked', () => { stamp = 0; if (!music.paused) sync(); });
  setInterval(() => { if (!music.paused && stamp) sync(); }, 500);
  sound.addEventListener('click', () => music.paused ? playSong() : music.pause());
  let resume = false;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { resume = !music.paused; music.pause(); } else if (resume) playSong(); });

  // ---- the page moves with the music: [scene, arrives, leaves] in seconds; every arrival is on a bar line, the doors open as the dhol comes in ----
  const DOORS = 51.43;
  const SCENES = [['#home', 0, 8.4], ['#invitation', 11.43, 25.7], ['#garden', 28.57, 32], ['#elders', 34.29, 39.6], ['#countdown', 42.86, 48.4], ['#doors', 50.6, DOORS, 0, 0], ['#doors', 53.57, 54.3, .6, .66], ['#doors', 57.14, 68.6, .95, .95], ['#events .head', 71.43, 72.3], ['#event-1', 74.29, 88.6], ['#event-2', 91.43, 105.7], ['#event-3', 108.57, 117.2], ['#event-4', 120, 139.8], ['#thanks>.reveal', 142.86, 148.6], ['.ele', 151.43, 152.5]];
  const place = (s, q) => {                                   // q 0 = start of the scene, 1 = end of the scene
    const r = $(s[0]).getBoundingClientRect(), top = r.top + scrollY, more = r.height - innerHeight;
    if (s.length > 3) return top + more * (s[3] + (s[4] - s[3]) * q) / 1.08;
    if (s[0] === '#events .head') return top - 24;
    return more <= 0 ? top + more / 2 : top + more * q;
  };
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, slow = x => x * x * (3 - 2 * x);
  const spot = t => {
    let i = 0; while (i < SCENES.length - 1 && t >= SCENES[i + 1][1]) i++;
    const s = SCENES[i], n = SCENES[i + 1];
    if (t <= s[2] || !n) return place(s, slow(Math.min(1, Math.max(0, (t - s[1]) / (s[2] - s[1])))));
    const a = place(s, 1), b = place(n, 0); const x = (t - s[2]) / (n[1] - s[2]);
    return a + (b - a) * (s[2] === DOORS ? 1 - Math.pow(1 - x, 3) : ease(x));                       // doors swing at once, everything else glides
  };
  const END = SCENES[SCENES.length - 1][2]; let from = 0, since = 0;
  function tour() {
    if (!touring || music.paused) return;
    const t = songTime(); if (t > END) { touring = false; return; }
    const k = Math.min(1, (performance.now() - since) / 900), y = spot(t);
    scrollTo({ top: k < 1 ? from + (y - from) * ease(k) : y, behavior: 'instant' });
    requestAnimationFrame(tour);
  }
  const startTour = () => { if (calm) return; touring = true; follow.hidden = true; from = scrollY; since = performance.now(); requestAnimationFrame(tour); };
  const stopTour = e => { if (!touring || !opened || (e.target.closest && e.target.closest('#sound,#follow,#opening'))) return; touring = false; follow.hidden = songTime() > END; };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(n => addEventListener(n, stopTour, { passive: true }));
  follow.addEventListener('click', () => { if (songTime() > END) follow.hidden = true; else { startTour(); if (music.paused) playSong(); } });

  // opening scroll
  let opened = false;
  const open = withMusic => {
    if (opened) return; opened = true;
    if (withMusic) {
      playSong(); startTour();
    }
    opening.classList.add('go'); root.classList.add('opened'); sound.hidden = false;
    setTimeout(() => { opening.remove(); $('main').focus({ preventScroll: true }); }, calm ? 50 : 2700);
  };
  document.body.classList.add('locked'); $('main').inert = true;
  const done = m => { document.body.classList.remove('locked'); $('main').inert = false; open(m); };
  opening.addEventListener('click', e => done(e.target.id !== 'skipBtn'));
  addEventListener('keydown', e => { if (!opened && e.key === 'Escape') done(false); });
  $('main').tabIndex = -1; $('#openBtn').focus({ preventScroll: true });

  // countdown to the wedding day (12 Feb 2027, Hasta Melap 6:11 PM India time)
  const end = Date.parse('2027-02-12T18:11:00+05:30');
  const tick = () => { let t = Math.max(0, Math.floor((end - Date.now()) / 1000)); [['d', 86400], ['h', 3600], ['m', 60], ['s', 1]].forEach(([k, n]) => { const v = String(Math.floor(t / n)).padStart(2, '0'); t %= n; const e = document.getElementById(k); if (e.textContent !== v) e.textContent = v; }); };
  tick(); setInterval(tick, 1000);

  // gentle reveal
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(e => io.observe(e));

  // hero depth + opening doors
  const hero = $('#home'), doors = $('#doors'); let queued = false;
  const move = () => {
    queued = false; const y = scrollY, h = innerHeight;
    if (!calm && y < h * 1.2) hero.style.setProperty('--y', y);
    const r = doors.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - h) * 1.08));
    doors.style.setProperty('--p', calm ? 1 : p.toFixed(4));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(move); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); move();

  // small messages, copy and share
  const toast = $('#toast'); let tt;
  const say = m => { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 3200); };
  const copy = async s => {
    try { await navigator.clipboard.writeText(s); }
    catch { const a = document.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }
  };
  const online = /^https?:$/.test(location.protocol), link = online ? location.href.split('#')[0] : '';
  const invite = ('Krishna weds Kanal\nFriday, 12 February 2027\nYou are cordially invited\n' + link).trim();
  const go = u => { const a = document.createElement('a'); a.href = u; if (u.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; } a.click(); };
  document.addEventListener('click', async e => {
    const c = e.target.closest('[data-copy]'), s = e.target.closest('[data-share]');
    if (c) { await copy(c.dataset.copy); say('Copied: ' + c.dataset.copy); }
    if (!s) return;
    const k = s.dataset.share, t = encodeURIComponent(invite);
    if (k === 'copy') { if (!online) return say('The link will work once the website is online'); await copy(link); say('Link copied'); }
    if (k === 'wa') go('https://wa.me/?text=' + t);
    if (k === 'sms') go('sms:?&body=' + t);
    if (k === 'mail') go('mailto:?subject=' + encodeURIComponent('Krishna weds Kanal') + '&body=' + t);
  });

  // falling flowers and butterflies
  if (!calm) { for (let i = 0; i < 2; i++) { const b = document.createElement('b'); b.style.cssText = `top:${18 + i * 27}%;animation-duration:${19 + i * 6}s;animation-delay:${-i * 8}s`; b.innerHTML = '<u></u>'; $('#petals').append(b); } const box = $('#petals'); for (let i = 0; i < 9; i++) { const p = document.createElement('i'); const s = 7 + Math.random() * 8; p.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s}px;background-image:url(images/${['marigold', 'rosef', 'leafs'][i % 3]}.webp);animation-duration:${11 + Math.random() * 12}s;animation-delay:${-Math.random() * 20}s;--dx:${Math.random() * 120 - 60}px`; box.append(p); } }
})();
