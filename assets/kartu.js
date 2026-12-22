// Kartu ID gantung 3D: tarik untuk mengayun, ketuk untuk membalik
function wireKartu() {
  const stage = document.getElementById('kartu');
  if (!stage) return;

  const FOTO = 'https://files.catbox.moe/tyca03.jpg';
  const LAPIS = 7; // lapisan penyusun tebal kartu
  const edges = Array.from({ length: LAPIS }, (_, i) => `<i class="kartu-edge" style="transform:translateZ(${i - 3}px)"></i>`).join('');
  stage.innerHTML = `
    <svg aria-hidden="true"><path class="tali"/><path class="tali-serat"/><path class="tali-jahit"/></svg>
    <div class="kartu-card" tabindex="0" role="button" aria-label="Kartu profil, tekan untuk membalik">
      <div class="kartu-inner">
        ${edges}
        <div class="kartu-face"><img src="${FOTO}" alt="Foto profil" draggable="false"><i class="kartu-lubang"></i></div>
        <div class="kartu-face kartu-back"><i class="kartu-lubang"></i><h3>InuuTyzDev</h3><p>Developer Modal Ai</p></div>
      </div>
      <div class="kartu-kait" aria-hidden="true"><i class="kartu-klem"></i><i class="kartu-ring"></i></div>
    </div>
    <span class="kartu-hint">tarik kartunya · ketuk untuk membalik</span>`;

  const card = stage.querySelector('.kartu-card'), inner = stage.querySelector('.kartu-inner'), paths = stage.querySelectorAll(':scope > svg path');
  const N = 8, SEG = 120 / N, KAIT = 48, STEP = 1000 / 60;
  const rest = i => (i <= N ? SEG : KAIT + inner.offsetHeight / 2);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let ax = stage.clientWidth / 2;
  const pts = [];
  // posisi awal agak miring supaya kartu berayun saat halaman dibuka
  for (let i = 0; i <= N + 1; i++) {
    const x = ax + (calm ? 0 : i * 9), y = i <= N ? i * SEG * 0.85 : N * SEG * 0.85 + rest(N + 1);
    pts.push({ x, y, px: x, py: y });
  }
  const end = pts[N + 1];
  let drag = null, flip = 0, turn = 0, tilt = 0, last = 0, acc = 0;

  const local = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  card.addEventListener('pointerdown', e => {
    const p = local(e);
    drag = { dx: p.x - end.x, dy: p.y - end.y, sx: p.x, sy: p.y, x: end.x, y: end.y, moved: false };
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointermove', e => {
    if (!drag) return;
    const p = local(e);
    if (Math.hypot(p.x - drag.sx, p.y - drag.sy) > 6) drag.moved = true;
    let x = p.x - drag.dx - ax, y = p.y - drag.dy;
    const max = N * SEG + rest(N + 1), d = Math.hypot(x, y);
    if (d > max) { x *= max / d; y *= max / d; }
    drag.x = ax + x; drag.y = y;
  });
  card.addEventListener('pointerup', () => { if (drag && !drag.moved) flip += 180; drag = null; });
  card.addEventListener('pointercancel', () => { drag = null; });
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip += 180; } });

  function step(now) {
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i], vx = (p.x - p.px) * 0.97, vy = (p.y - p.py) * 0.97;
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 0.6;
    }
    for (let k = 0; k < 24; k++) {
      if (drag) { end.x = drag.x; end.y = drag.y; }
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        const f = (d - rest(i)) / d;
        const wa = i === 1 ? 0 : (drag && i === N + 1 ? 1 : 0.5), wb = drag && i === N + 1 ? 0 : 1 - wa;
        a.x += dx * f * wa; a.y += dy * f * wa; b.x -= dx * f * wb; b.y -= dy * f * wb;
      }
    }
    const speed = Math.max(-40, Math.min(40, (end.x - end.px) * 3));
    const idle = calm ? 0 : Math.sin(now / 1400) * 14; // goyang pelan saat diam
    turn += (flip + speed + idle - turn) * 0.1;
    tilt += (Math.max(-12, Math.min(12, (end.y - end.py) * -1.5)) - tilt) * 0.1;
  }

  function draw() {
    const top = pts[N], angle = Math.atan2(top.x - end.x, end.y - top.y);
    card.style.transform = `translate(${top.x - card.offsetWidth / 2}px, ${top.y}px) rotate(${angle}rad)`;
    inner.style.transform = `rotateX(${tilt}deg) rotateY(${turn}deg)`;
    inner.style.setProperty('--kilau', (50 + Math.sin(turn * Math.PI / 180) * 90) + '%');
    const d = `M${ax} -20 ` + pts.slice(0, N + 1).map(p => 'L' + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
    paths.forEach(p => p.setAttribute('d', d));
  }

  function frame(now) {
    if (!stage.isConnected) return; // berhenti saat pindah halaman
    ax = stage.clientWidth / 2;
    pts[0].x = ax; pts[0].y = 0;
    acc += Math.min(100, last ? now - last : STEP); last = now;
    while (acc >= STEP) { step(now); acc -= STEP; } // kecepatan sama di layar 60Hz maupun 120Hz
    draw();
    requestAnimationFrame(frame);
  }
  draw();
  requestAnimationFrame(frame);
}
