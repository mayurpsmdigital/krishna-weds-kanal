(() => {
  const $ = s => document.querySelector(s), root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const opening = $('#opening'), music = $('#music'), sound = $('#sound');

  // ---- song: official T-Series video in YouTube's own player; the shehnai plays if YouTube is not available ----
  const VIDEO = 'tdGLInZJF9I', follow = $('#follow');
  let yt = null, ready = false, useYT = /^https?:$/.test(location.protocol), wanted = false, playing = false, touring = false;
  let base = 0, stamp = 0;                                   // last known song time and when we read it
  const songTime = () => base + (playing ? (performance.now() - stamp) / 1000 : 0);
  const showSound = () => { const on = playing || !music.paused; sound.classList.toggle('on', on); sound.setAttribute('aria-pressed', on); sound.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); };
  music.volume = .55;
  music.addEventListener('play', showSound); music.addEventListener('pause', showSound);
  const shehnai = () => { useYT = false; playing = touring = false; $('#song').hidden = true; follow.hidden = true; if (wanted) music.play().catch(() => {}); };
  const playSong = () => { wanted = true; if (!useYT) music.play().catch(() => {}); else if (ready) yt.playVideo(); };
  const pauseSong = () => { wanted = false; if (useYT) { if (ready) yt.pauseVideo(); } else music.pause(); };
  sound.addEventListener('click', () => playing || !music.paused ? pauseSong() : playSong());
  let resume = false;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { resume = playing || !music.paused; if (resume) pauseSong(); } else if (resume) playSong(); });
  if (useYT) {
    $('#song').hidden = false;
    window.onYouTubeIframeAPIReady = () => {
      yt = new YT.Player('yt', { host: 'https://www.youtube-nocookie.com', videoId: VIDEO, playerVars: { playsinline: 1, rel: 0 }, events: {
        onReady: () => { ready = true; if (wanted) yt.playVideo(); },
        onStateChange: e => { base = yt.getCurrentTime() || 0; stamp = performance.now(); playing = e.data === 1; showSound(); if (playing) requestAnimationFrame(tour); if (e.data === 0) { yt.seekTo(0); touring = false; } },
        onError: shehnai } });
    };
    const j = document.createElement('script'); j.src = 'https://www.youtube.com/iframe_api'; j.onerror = shehnai; document.head.append(j);
    setInterval(() => { if (playing) { const t = yt.getCurrentTime(); if (Math.abs(t - songTime()) > .12) { base = t; stamp = performance.now(); } } }, 500);
  }

  // ---- the page moves with the song: [scene, arrives, leaves] in seconds; every arrival is on a beat, the doors open on the big dhol hit at 49.93 ----
  const SCENES = [['#home', 0, 5.4], ['#song', 8.21, 11], ['#invitation', 13.6, 27.05], ['#garden', 29.42, 34.6], ['#elders', 37, 41.4], ['#countdown', 43.6, 47], ['#doors', 49.1, 49.93, 0, 0], ['#doors', 51.76, 52.6, .6, .66], ['#doors', 55.5, 68.2, .95, .95], ['#events .head', 70.4, 72.97], ['#event-1', 75.2, 92.8], ['#event-2', 95.27, 116.68], ['#event-3', 119.26, 128.94], ['#event-4', 131.89, 151.6], ['#thanks>.reveal', 154.18, 164.05], ['.ele', 166.99, 168]];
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
    return a + (b - a) * (s[2] === 49.93 ? 1 - Math.pow(1 - x, 3) : ease(x));                       // doors swing at once, everything else glides
  };
  const END = SCENES[SCENES.length - 1][2]; let from = 0, since = 0;
  function tour() {
    if (!touring || !playing) return;
    const t = songTime(); if (t > END) { touring = false; return; }
    const k = Math.min(1, (performance.now() - since) / 900), y = spot(t);
    scrollTo({ top: k < 1 ? from + (y - from) * ease(k) : y, behavior: 'instant' });
    requestAnimationFrame(tour);
  }
  const startTour = () => { if (calm || !useYT) return; touring = true; follow.hidden = true; from = scrollY; since = performance.now(); requestAnimationFrame(tour); };
  const stopTour = e => { if (!touring || !opened || (e.target.closest && e.target.closest('#sound,#follow,#opening'))) return; touring = false; follow.hidden = songTime() > END; };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(n => addEventListener(n, stopTour, { passive: true }));
  follow.addEventListener('click', () => { if (songTime() > END) follow.hidden = true; else { startTour(); if (!playing) playSong(); } });

  // opening scroll
  let opened = false;
  const open = withMusic => {
    if (opened) return; opened = true;
    if (withMusic) {
      playSong(); startTour();
      setTimeout(() => { if (useYT && !ready) shehnai(); else if (useYT && wanted && !playing && [-1, 2, 3, 5].includes(yt.getPlayerState())) { $('#song').scrollIntoView({ behavior: 'smooth', block: 'center' }); say('Tap play to hear the song'); } }, 9000);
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
