(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Menú móvil
  const header = $('.site-header');
  const toggle = $('.menu-toggle');
  const setOpen = (open) => {
    header?.classList.toggle('open', open);
    toggle?.setAttribute('aria-expanded', String(open));
  };
  toggle?.addEventListener('click', () => setOpen(!header.classList.contains('open')));
  $$('.nav a').forEach((a) => a.addEventListener('click', () => setOpen(false)));

  // Filtro del menú (funciona con o sin pestañas en el HTML)
  const items = $$('.item');
  const track = $('.track');
  const tabs = $$('.menu-tabs button');
  const applyFilter = (f) => {
    items.forEach((i) => i.classList.toggle('hidden', f !== 'all' && i.dataset.category !== f));
    tabs.forEach((t) => t.classList.toggle('active', t.dataset.filter === f));
    track?.scrollTo({ left: 0, behavior: 'smooth' });
  };
  tabs.forEach((t) => t.addEventListener('click', () => applyFilter(t.dataset.filter)));
  $$('[data-go]').forEach((el) => el.addEventListener('click', () => applyFilter(el.dataset.go)));

  // Carrusel: flechas (si existen) y arrastre con el mouse
  if (track && items.length) {
    const step = () => items[0].offsetWidth + 26;
    $('.next')?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    $('.prev')?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    let down = false, startX = 0, startL = 0;
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true; startX = e.clientX; startL = track.scrollLeft;
      track.style.scrollSnapType = 'none';
    });
    addEventListener('pointermove', (e) => { if (down) track.scrollLeft = startL - (e.clientX - startX); });
    addEventListener('pointerup', () => { if (!down) return; down = false; track.style.scrollSnapType = ''; });
  }

  // Aparición al hacer scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
  $$('.rise, .mask, .tile').forEach((el) => io.observe(el));

  // Parallax suave
  if (reduce) return;
  const layers = [...$$('[data-speed]')];
  let ticking = false;
  const update = () => {
    const vh = innerHeight;
    layers.forEach((img) => {
      const box = img.parentElement.getBoundingClientRect();
      if (box.bottom < 0 || box.top > vh) return;
      const offset = (box.top + box.height / 2 - vh / 2) * parseFloat(img.dataset.speed);
      img.style.transform = `translate3d(0,${offset.toFixed(1)}px,0)`;
    });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();