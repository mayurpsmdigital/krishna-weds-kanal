(() => {
  const $ = s => document.querySelector(s), root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const opening = $('#opening'), music = $('#music'), sound = $('#sound');

  // music button
  const showSound = () => { const on = !music.paused; sound.classList.toggle('on', on); sound.setAttribute('aria-pressed', on); sound.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); };
  music.volume = .55;
  music.addEventListener('play', showSound); music.addEventListener('pause', showSound);
  sound.addEventListener('click', () => music.paused ? music.play().catch(() => {}) : music.pause());
  let resume = false;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { resume = !music.paused; music.pause(); } else if (resume) music.play().catch(() => {}); });

  // opening scroll
  let opened = false;
  const open = withMusic => {
    if (opened) return; opened = true;
    if (withMusic) music.play().catch(() => {});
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
