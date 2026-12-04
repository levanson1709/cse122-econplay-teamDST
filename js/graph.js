const GRAPH = { width: 640, height: 380, left: 58, right: 600, top: 36, bottom: 320 };

// INPUT: demand and supply coefficients. PROCESS: solve Qd = Qs. OUTPUT: equilibrium price and quantity.
export function calculateEquilibrium({ a, b, c, d }) {
  if (![a, b, c, d].every(Number.isFinite) || a < 0 || b <= 0 || c < 0 || d <= 0) {
    return { error: 'Nhập số hợp lệ; a, c không âm và b, d phải lớn hơn 0.' };
  }
  const price = (a - c) / (b + d);
  const quantity = a - b * price;
  if (price < 0 || quantity < 0 || !Number.isFinite(price + quantity)) {
    return { error: 'Bộ tham số này không tạo ra cân bằng với giá và sản lượng không âm.' };
  }
  return { price, quantity };
}

function coordinate(quantity, price, maxQuantity, maxPrice) {
  const x = GRAPH.left + (quantity / maxQuantity) * (GRAPH.right - GRAPH.left);
  const y = GRAPH.bottom - (price / maxPrice) * (GRAPH.bottom - GRAPH.top);
  return { x, y };
}

function renderAxes(maxQuantity, maxPrice) {
  const grid = document.querySelector('#graph-grid');
  const axes = document.querySelector('#graph-axes');
  const horizontal = Array.from({ length: 5 }, (_, index) => {
    const y = GRAPH.top + index * (GRAPH.bottom - GRAPH.top) / 4;
    const label = Math.round(maxPrice * (1 - index / 4));
    return `<line x1="${GRAPH.left}" y1="${y}" x2="${GRAPH.right}" y2="${y}" class="gridline"/><text x="${GRAPH.left - 12}" y="${y + 4}" text-anchor="end" class="chart-tick">${label}</text>`;
  }).join('');
  const vertical = Array.from({ length: 5 }, (_, index) => {
    const x = GRAPH.left + index * (GRAPH.right - GRAPH.left) / 4;
    const label = Math.round(maxQuantity * index / 4);
    return `<line x1="${x}" y1="${GRAPH.top}" x2="${x}" y2="${GRAPH.bottom}" class="gridline"/><text x="${x}" y="${GRAPH.bottom + 24}" text-anchor="middle" class="chart-tick">${label}</text>`;
  }).join('');
  grid.innerHTML = horizontal + vertical;
  axes.innerHTML = `<line x1="${GRAPH.left}" y1="${GRAPH.top}" x2="${GRAPH.left}" y2="${GRAPH.bottom}" class="axis"/><line x1="${GRAPH.left}" y1="${GRAPH.bottom}" x2="${GRAPH.right}" y2="${GRAPH.bottom}" class="axis"/>`;
}

export function renderGraph(parameters) {
  const result = calculateEquilibrium(parameters);
  const error = document.querySelector('#graph-error');
  if (result.error) {
    error.textContent = result.error;
    document.querySelector('#equilibrium-price').textContent = '—';
    document.querySelector('#equilibrium-quantity').textContent = '—';
    return;
  }
  error.textContent = '';
  const { a, b, c, d } = parameters;
  const maxQuantity = Math.max(20, a * 1.08, c + d * result.price * 1.1, result.quantity * 1.3);
  const maxPrice = Math.max(10, result.price * 1.35, a / b * .75);
  renderAxes(maxQuantity, maxPrice);
  const demandPoints = Array.from({ length: 31 }, (_, index) => {
    const price = maxPrice * index / 30;
    return coordinate(Math.max(0, a - b * price), price, maxQuantity, maxPrice);
  });
  const supplyPoints = Array.from({ length: 31 }, (_, index) => {
    const price = maxPrice * index / 30;
    return coordinate(c + d * price, price, maxQuantity, maxPrice);
  });
  const pathFor = points => points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ');
  document.querySelector('#graph-demand').setAttribute('d', pathFor(demandPoints));
  document.querySelector('#graph-supply').setAttribute('d', pathFor(supplyPoints));
  const point = coordinate(result.quantity, result.price, maxQuantity, maxPrice);
  const marker = document.querySelector('#graph-equilibrium');
  marker.setAttribute('cx', point.x);
  marker.setAttribute('cy', point.y);
  const verticalGuide = document.querySelector('#graph-guide-x');
  verticalGuide.setAttribute('x1', point.x); verticalGuide.setAttribute('x2', point.x);
  verticalGuide.setAttribute('y1', point.y); verticalGuide.setAttribute('y2', GRAPH.bottom);
  const horizontalGuide = document.querySelector('#graph-guide-y');
  horizontalGuide.setAttribute('x1', GRAPH.left); horizontalGuide.setAttribute('x2', point.x);
  horizontalGuide.setAttribute('y1', point.y); horizontalGuide.setAttribute('y2', point.y);
  document.querySelector('#equilibrium-price').textContent = result.price.toFixed(2);
  document.querySelector('#equilibrium-quantity').textContent = result.quantity.toFixed(2);
  document.querySelector('#graph-price-label').textContent = `P* = ${result.price.toFixed(1)}`;
  document.querySelector('#graph-price-label').setAttribute('x', GRAPH.left + 5);
  document.querySelector('#graph-price-label').setAttribute('y', point.y - 8);
  document.querySelector('#graph-quantity-label').textContent = `Q* = ${result.quantity.toFixed(1)}`;
  document.querySelector('#graph-quantity-label').setAttribute('x', point.x + 8);
  document.querySelector('#graph-quantity-label').setAttribute('y', GRAPH.bottom - 8);
  document.querySelector('#graph-explanation').textContent = `Khi giá là ${result.price.toFixed(2)}, người mua muốn mua ${result.quantity.toFixed(2)} đơn vị và người bán muốn bán đúng lượng đó. Đây là điểm cân bằng của thị trường.`;
}

export function setupGraph() {
  const form = document.querySelector('#graph-parameters');
  if (!form) return;
  const update = () => renderGraph(Object.fromEntries(['a', 'b', 'c', 'd'].map(key => [key, Number(form.elements[key].value)])));
  form.addEventListener('input', update);
  update();
}
