{
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* language */
  let lang = 'tr';
  try { lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('pl-lang') || 'tr'; } catch (e) {}
  const setLang = l => {
    lang = l === 'en' ? 'en' : 'tr';
    root.classList.toggle('en', lang === 'en');
    root.lang = lang;
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.set === lang));
    document.querySelectorAll('[data-ph-tr]').forEach(el => { el.placeholder = lang === 'en' ? el.dataset.phEn : el.dataset.phTr; });
    document.querySelectorAll('option[data-en]').forEach(o => { if (!o.dataset.tr) o.dataset.tr = o.textContent; o.textContent = lang === 'en' ? o.dataset.en : o.dataset.tr; });
    try { localStorage.setItem('pl-lang', lang); } catch (e) {}
  };
  setLang(lang);
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.set)));

  /* menu */
  const menu = document.getElementById('menu'), nav = document.getElementById('nav');
  if (menu && nav) menu.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });

  /* reveal */
  root.classList.add('js');
  const rvs = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rvs.forEach(el => io.observe(el));
    setTimeout(() => rvs.forEach(el => el.classList.add('in')), 4000);
  } else rvs.forEach(el => el.classList.add('in'));

  /* in-view effects */
  if ('IntersectionObserver' in window) {
    const vo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add(e.target.classList.contains('fan') ? 'on' : 'drw'); vo.unobserve(e.target); } }), { threshold: .45 });
    document.querySelectorAll('.plist li,.pc').forEach(el => vo.observe(el));
  }
  const mqs = [...document.querySelectorAll('.mq')];
  const scn = document.querySelector('.scene');
  const fans = [...document.querySelectorAll('[data-fan]')];

  /* counters */
  const cnt = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    const co = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      co.unobserve(e.target);
      const el = e.target, to = +el.dataset.count, from = +(el.dataset.from || 0), t0 = performance.now(), d = 1600;
      const tick = t => { const k = Math.min(1, (t - t0) / d), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); el.textContent = v; if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }), { threshold: .6 });
    cnt.forEach(el => co.observe(el));
  }

  /* header + progress + pinned scroll */
  const top = document.querySelector('.top'), prog = document.querySelector('.prog');
  const hs = document.querySelector('[data-hs]');
  let hsOn = false, track, thread;
  const hsSetup = () => {
    if (!hs) return;
    track = hs.querySelector('.track'); thread = hs.querySelector('.thread i');
    hsOn = !reduce;
    hs.classList.toggle('on', hsOn);
    hs.style.setProperty('--n', track.children.length);
    if (!hsOn) track.style.transform = '';
  };
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (top) top.classList.toggle('sc', y > 8);
    if (prog) prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    mqs.forEach((m, i) => { const tr = m.querySelector('.tr'); const q = tr ? tr.scrollWidth / 4 : 1000; const v = (y * .35) % q; m.querySelector('.sx').style.transform = `translateX(${i % 2 ? v - q : -v}px)`; });
    fans.forEach(f => { const r = f.getBoundingClientRect(); const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .75))); f.style.setProperty('--p', (1 - Math.pow(1 - p, 2)).toFixed(3)); });
    if (scn && !reduce) { const r = scn.getBoundingClientRect(); scn.style.setProperty('--py', (r.top * -.06).toFixed(1) + 'px'); }
    if (hs && hsOn) {
      const r = hs.getBoundingClientRect(), span = hs.offsetHeight - innerHeight + 76;
      const p = Math.min(1, Math.max(0, -r.top / span));
      const max = track.scrollWidth - track.parentElement.clientWidth;
      track.style.transform = `translateX(${-p * max}px)`;
      if (thread) thread.style.setProperty('--p', p);
    } else if (hs && thread && track) {
      const max = track.scrollWidth - track.clientWidth;
      thread.style.setProperty('--p', max > 0 ? track.scrollLeft / max : 1);
    }
    document.querySelectorAll('.tl').forEach(tl => {
      const r = tl.getBoundingClientRect(), mid = innerHeight * .6;
      const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      tl.style.setProperty('--p', p);
      tl.querySelectorAll('li').forEach(li => li.classList.toggle('on', li.getBoundingClientRect().top < mid));
    });
  };
  hsSetup();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { hsSetup(); onScroll(); });
  if (hs) {
    const t = hs.querySelector('.track');
    t.addEventListener('scroll', onScroll, { passive: true });
    const go = d => t.scrollBy({ left: d * (t.firstElementChild.offsetWidth + 18), behavior: 'smooth' });
    hs.querySelector('[data-prev]')?.addEventListener('click', () => go(-1));
    hs.querySelector('[data-next]')?.addEventListener('click', () => go(1));
    t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  }
  onScroll();

  /* form */
  const form = document.getElementById('form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => (document.getElementById(id)?.value || '').trim();
    const sel = document.getElementById('f-grup');
    const grup = sel ? sel.options[sel.selectedIndex].textContent : '';
    const en = lang === 'en';
    const lines = en
      ? ['Hello Platorien, I would like a production quote.', 'Name: ' + v('f-ad'), 'Company / brand: ' + v('f-marka'), 'Email: ' + v('f-mail'), 'Phone: ' + v('f-tel'), 'Product group: ' + grup, 'Quantity: ' + v('f-adet'), 'Details: ' + v('f-mesaj')]
      : ['Merhaba Platorien, üretim teklifi almak istiyorum.', 'Ad Soyad: ' + v('f-ad'), 'Firma / marka: ' + v('f-marka'), 'E-posta: ' + v('f-mail'), 'Telefon: ' + v('f-tel'), 'Ürün grubu: ' + grup, 'Adet: ' + v('f-adet'), 'Detay: ' + v('f-mesaj')];
    const text = encodeURIComponent(lines.join('\n'));
    const out = document.getElementById('done');
    out.querySelector('[data-wa]').href = 'https://wa.me/902129235168?text=' + text;
    out.querySelector('[data-mail]').href = 'mailto:info@platoriengroup.com?subject=' + encodeURIComponent(en ? 'Production quote request' : 'Üretim teklif talebi') + '&body=' + text;
    out.hidden = false;
    out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}
