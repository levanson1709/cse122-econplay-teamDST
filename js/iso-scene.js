// Orthographic projection of a small economic district.
const districts = [
  { id: 'factory', name: 'Nhà máy', x: 0, y: 0, w: 3, d: 2, h: 2.2, color: '#538a9e' },
  { id: 'warehouse', name: 'Kho hàng', x: 4, y: 0, w: 2.5, d: 2, h: 1.5, color: '#bf8650' },
  { id: 'store', name: 'Cửa hàng', x: 0, y: 4, w: 2.6, d: 2, h: 1.7, color: '#5b9580' },
  { id: 'buyers', name: 'Người mua', x: 4, y: 4, w: 2, d: 2, h: 0.7, color: '#a57b9d' }
];

export function mountEconomyScene(container, initial = {}) {
  let state = initial, rotation = 0, zoom = 1, selected = 'factory';
  container.innerHTML = `<section class="economy-scene">
    <div class="scene-toolbar">
      <button type="button" data-scene-action="rotate">Xoay cảnh</button>
      <button type="button" data-scene-action="in" aria-label="Phóng to">+</button>
      <button type="button" data-scene-action="out" aria-label="Thu nhỏ">−</button>
      <button type="button" data-scene-action="reset">Đặt lại góc nhìn</button>
    </div>
    <svg class="scene-canvas" viewBox="0 0 600 365" aria-label="Sơ đồ khu chợ isometric"></svg>
    <div class="scene-select" aria-label="Chọn đối tượng">
      ${districts.map(d => `<button type="button" data-district="${d.id}">${d.name}</button>`).join('')}
    </div>
    <p class="scene-detail" aria-live="polite"></p>
  </section>`;
  const svg = container.querySelector('svg');
  const detail = container.querySelector('.scene-detail');
  const descriptions = () => ({
    factory: `Sản xuất minh họa ${state.supply ?? '—'} đơn vị. Chi phí tăng có thể làm cung giảm.`,
    warehouse: `Lượng giao dịch ${state.quantity ?? '—'} đơn vị. Hàng chưa bán được giữ trong kho.`,
    store: `Giá giao dịch ${state.price ?? '—'}. Giá ảnh hưởng lượng người mua muốn mua.`,
    buyers: `Lượng cầu ${state.demand ?? '—'} đơn vị. Thu nhập và giá hàng liên quan có thể làm cầu dịch chuyển.`
  });
  function project(x, y, z) {
    let a = x - 3.25, b = y - 3;
    for (let i = 0; i < rotation; i++) [a, b] = [-b, a];
    return [300 + (a - b) * 30 * zoom, 180 + (a + b) * 15 * zoom - z * 31 * zoom];
  }
  function polygon(points, fill, stroke = '#34505b') {
    return `<polygon points="${points.map(p => project(...p).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`;
  }
  function box(x, y, w, d, h, color) {
    const p = (a, b, c) => [x + a, y + b, c];
    return polygon([p(0,0,0),p(w,0,0),p(w,0,h),p(0,0,h)], color) +
      polygon([p(w,0,0),p(w,d,0),p(w,d,h),p(w,0,h)], '#54707c') +
      polygon([p(0,d,0),p(w,d,0),p(w,d,h),p(0,d,h)], color) +
      polygon([p(0,0,0),p(0,d,0),p(0,d,h),p(0,0,h)], '#54707c') +
      polygon([p(0,0,h),p(w,0,h),p(w,d,h),p(0,d,h)], '#e2e8df');
  }
  function draw() {
    const floor = polygon([[0,0,0],[6.7,0,0],[6.7,6.2,0],[0,6.2,0]], '#dce7df', '#8aa69d');
    const depth = d => {
      const p = project(d.x + d.w / 2, d.y + d.d / 2, 0);
      return p[1];
    };
    const objects = [...districts].sort((a,b) => depth(a)-depth(b)).map(d => {
      const [lx, ly] = project(d.x + d.w / 2, d.y + d.d / 2, d.h + 0.35);
      const extras = d.id === 'warehouse' ? Math.min(4, Math.ceil((state.inventory ?? state.quantity ?? 20) / 20)) : 0;
      let shape = box(d.x,d.y,d.w,d.d,d.h,d.color);
      for (let i=0;i<extras;i++) shape += box(d.x + 0.2 + i*0.43,d.y + 0.25,0.35,0.4,d.h+0.28,'#d3a45f');
      if (d.id === 'buyers') {
        for (let i=0;i<3;i++) {
          const x = d.x + 0.25 + i * 0.55, y = d.y + 0.4;
          shape += box(x,y,0.22,0.22,d.h+0.48,'#a57b9d');
          const [cx,cy] = project(x+0.11,y+0.11,d.h+0.62);
          shape += `<circle cx="${cx}" cy="${cy}" r="${5*zoom}" fill="#d49b76" stroke="#654b40"/>`;
        }
      }
      if (d.id === 'factory') {
        shape += box(d.x+0.25,d.y+0.25,0.3,0.3,d.h+0.8,'#859aa3');
      }
      return `<g data-object="${d.id}" class="scene-object ${selected === d.id ? 'selected' : ''}">
        <title>${d.name}</title>${shape}<text x="${lx}" y="${ly-4}" text-anchor="middle">${d.name}</text></g>`;
    }).join('');
    svg.innerHTML = floor + objects;
    detail.textContent = descriptions()[selected];
    container.querySelectorAll('[data-district]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.district === selected)));
  }
  container.addEventListener('click', event => {
    const object = event.target.closest('[data-object], [data-district]');
    if (object) { selected = object.dataset.object || object.dataset.district; draw(); return; }
    const action = event.target.closest('[data-scene-action]')?.dataset.sceneAction;
    if (!action) return;
    if (action === 'rotate') rotation = (rotation + 1) % 4;
    if (action === 'in') zoom = Math.min(1.35, zoom + 0.15);
    if (action === 'out') zoom = Math.max(0.65, zoom - 0.15);
    if (action === 'reset') { rotation = 0; zoom = 1; }
    draw();
  });
  draw();
  return { update(next) { state = next; draw(); } };
}
