// ================================
//  Helpers
// ================================
function qs(sel, ctx = document) { return ctx.querySelector(sel); }
function qsa(sel, ctx = document) { return [...ctx.querySelectorAll(sel)]; }

// ================================
/*  Header: menu sanduíche (mobile)
    - botão com id="hamb"
    - nav/links com id="mainNav"
    - compensa header fixo ao navegar por âncoras
*/
(function mobileMenuAndAnchors(){
  const btn    = qs('#hamb');
  const menu   = qs('#mainNav');
  const header = qs('.site-header'); // header fixo

  if(!btn || !menu) return;

  const getHeaderOffset = () => (header ? header.offsetHeight + 8 : 0);

  const open = () => {
    menu.classList.add('open');
    btn.classList.add('active');
    btn.setAttribute('aria-expanded','true');
    document.body.style.overflow = 'hidden'; // trava scroll atrás do menu
  };
  const close = () => {
    menu.classList.remove('open');
    btn.classList.remove('active');
    btn.setAttribute('aria-expanded','false');
    document.body.style.overflow = '';
  };
  const toggle = () => (menu.classList.contains('open') ? close() : open());

  btn.addEventListener('click', toggle);

  // Clique em links DENTRO do menu (mobile)
  menu.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return; // se não for âncora, ignora

    const id = a.getAttribute('href');
    const target = document.querySelector(id);
    if (!target) return;

    e.preventDefault();   // evita “pulo” brusco
    close();              // fecha o menu

    const y = target.getBoundingClientRect().top + window.pageYOffset - getHeaderOffset();
    window.scrollTo({ top: y, behavior: 'smooth' });
  });

  // Fecha com Esc
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  // Fecha se voltar ao desktop
  window.addEventListener('resize', () => { if (window.innerWidth > 820) close(); });

  // Clique em âncoras FORA do menu (ex.: CTA no hero)
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;

    const id = a.getAttribute('href');
    const target = document.querySelector(id);
    if (!target) return;

    // se o link está fora do nav mobile, também suaviza
    if (!menu.contains(a)) {
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.pageYOffset - getHeaderOffset();
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  });
})();

// ================================
//  ECG animado (complexos P-QRS-T) — canvas #ecg
// ================================
(function ecgAnim(){
  const ecg = qs('#ecg');
  if(!ecg) return;
  const ctx = ecg.getContext('2d');

  function resizeCanvas() {
    ecg.width = innerWidth;
    ecg.height = 120;
  }
  resizeCanvas();
  addEventListener('resize', resizeCanvas);

  let shift = 0;

  function wave(x) {
    const mid = ecg.height / 2;
    let y = mid;
    const t = (x + shift) % 420;

    // Onda P
    if (t > 30 && t < 50) y -= 10 * (1 - Math.abs((t - 40) / 10));
    // Segmento PR
    if (t > 110 && t < 118) y += 16 * (1 - Math.abs((t - 114) / 4));
    // QRS
    if (t >= 118 && t <= 128) y -= t === 123 ? 65 : 45 * (1 - Math.abs((t - 123) / 5));
    // S
    if (t > 128 && t < 138) y += 20 * (1 - Math.abs((t - 133) / 5));
    // T
    if (t > 200 && t < 250) y -= 18 * Math.sin(((t - 200) / 50) * Math.PI);

    return y;
  }

  (function drawECG(){
    ctx.clearRect(0, 0, ecg.width, ecg.height);

    // grade suave dourada
    ctx.strokeStyle = 'rgba(201,164,92,.15)';
    ctx.lineWidth = 1;
    for (let x = 0; x < ecg.width; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ecg.height); ctx.stroke();
    }
    for (let y = 0; y < ecg.height; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(ecg.width, y); ctx.stroke();
    }

    // traçado
    ctx.beginPath();
    ctx.moveTo(0, ecg.height / 2);
    for (let x = 0; x < ecg.width; x++) ctx.lineTo(x, wave(x));
    ctx.strokeStyle = '#C4343D';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(196,52,61,.35)';
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.shadowBlur = 0;

    shift += 2;
    requestAnimationFrame(drawECG);
  })();
})();

// ================================
//  Reveal on scroll (.fade → .show)
// ================================
(function revealOnScroll(){
  const els = qsa('.fade');
  if(!els.length) return;
  const io = new IntersectionObserver((entries)=>{
    entries.forEach((e)=>{
      if(e.isIntersecting){ e.target.classList.add('show'); }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
})();

// ================================
//  FAQ toggle
// ================================
(function faqToggle(){
  qsa('.faq-q').forEach(q => {
    q.addEventListener('click', () => q.parentElement.classList.toggle('active'));
  });
})();

// ================================
//  Contadores animados (#sobre .stat[data-target])
// ================================
(function counters(){
  const stats = qsa('.stat');
  const sobre = qs('#sobre');
  if(!stats.length || !sobre) return;

  let started = false;
  const io = new IntersectionObserver((entries)=>{
    entries.forEach((e)=>{
      if(e.isIntersecting && !started){
        started = true;
        stats.forEach(s=>{
          const target = +s.dataset.target;
          let count = 0;
          const step = Math.max(1, Math.floor(target / 120));
          const itv = setInterval(()=>{
            count += step;
            if(count >= target){ s.textContent = target; clearInterval(itv); }
            else { s.textContent = count; }
          }, 20);
        });
      }
    });
  }, { threshold: 0.4 });
  io.observe(sobre);
})();

// ================================
//  Planos Atendidos (carrossel opcional)
//  Requer:
//    <div id="plansViewport" class="plans-viewport">
//      <ul id="plansTrack" class="plans-track"> ... </ul>
//    </div>
//  Se não existir, ignora silenciosamente.
// ================================
(function planosAutoScroll(){
  const viewport = qs('#plansViewport');
  const track    = qs('#plansTrack');
  if (!viewport || !track) return;

  // Evita múltiplas inicializações
  if (track.dataset.init === '1') return;
  track.dataset.init = '1';

  // Duplica itens para rolagem contínua
  const originals = Array.from(track.children);
  originals.forEach(el => track.appendChild(el.cloneNode(true)));

  // lê o gap do CSS (grid/flex); fallback 24
  const styles = getComputedStyle(track);
  const GAP = parseFloat(styles.columnGap || styles.gap || 24) || 24;

  let x = 0;
  let speed = 0.8; // px/frame
  let halfWidth = 0;

  function medirMetade(){
    halfWidth = originals.reduce((acc, el, i)=>{
      const w = el.getBoundingClientRect().width;
      return acc + w + (i ? GAP : 0);
    }, 0);
  }

  function loop(){
    x -= speed;
    if (-x >= halfWidth) x = 0;
    track.style.transform = `translateX(${x}px)`;
    requestAnimationFrame(loop);
  }

  viewport.addEventListener('mouseenter', () => speed = 0);
  viewport.addEventListener('mouseleave', () => speed = 0.8);
  viewport.addEventListener('touchstart', () => speed = 0, {passive:true});
  viewport.addEventListener('touchend',   () => speed = 0.8, {passive:true});

  window.addEventListener('resize', () => { x = 0; track.style.transform = 'translateX(0)'; medirMetade(); });

  window.addEventListener('load', () => { medirMetade(); loop(); });
})();