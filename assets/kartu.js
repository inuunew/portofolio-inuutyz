// Kartu gantung 3D: tarik untuk mengayun, ketuk untuk membalik
function wireKartu() {
  const stage = document.getElementById('kartu');
  if (!stage) return;
  const card = stage.querySelector('.kartu-card'), inner = stage.querySelector('.kartu-inner'), path = stage.querySelector('path');
  const N = 8, SEG = 130 / N;
  const H = () => card.offsetHeight, rest = i => (i <= N ? SEG : H() / 2);
  let ax = stage.clientWidth / 2;
  const pts = [];
  for (let i = 0; i <= N + 1; i++) { const x = ax + i * 9, y = i * SEG * 0.8; pts.push({ x, y, px: x, py: y }); }
  const end = pts[N + 1];
  let drag = null, flip = 0, turn = 0;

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
    const max = N * SEG + H() / 2, d = Math.hypot(x, y);
    if (d > max) { x *= max / d; y *= max / d; }
    drag.x = ax + x; drag.y = y;
  });
  card.addEventListener('pointerup', () => { if (drag && !drag.moved) flip += 180; drag = null; });
  card.addEventListener('pointercancel', () => { drag = null; });
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip += 180; } });

  function frame() {
    if (!stage.isConnected) return; // berhenti saat pindah halaman
    ax = stage.clientWidth / 2;
    pts[0].x = ax; pts[0].y = 0;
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
    const top = pts[N], angle = Math.atan2(top.x - end.x, end.y - top.y);
    const speed = Math.max(-35, Math.min(35, (end.x - end.px) * 2.5));
    turn += (flip + speed - turn) * 0.12;
    card.style.transform = `translate(${top.x - card.offsetWidth / 2}px, ${top.y}px) rotate(${angle}rad)`;
    inner.style.transform = `rotateY(${turn}deg)`;
    path.setAttribute('d', 'M' + pts.slice(0, N + 1).map(p => p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' L'));
    requestAnimationFrame(frame);
  }
  frame();
}
