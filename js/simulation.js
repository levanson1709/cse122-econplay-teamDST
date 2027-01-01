import { calculateEquilibrium } from './graph.js';
import { normalizeText } from './storage.js';

const BASE_MARKET = Object.freeze({ a: 100, b: 2, c: 20, d: 2 });
const CHART = Object.freeze({ width: 800, height: 500, left: 72, right: 770, top: 34, bottom: 420, maxQuantity: 120, maxPrice: 60 });
const POLICY_LIMITS = Object.freeze({ normal: 0, tax: 40, subsidy: 40, ceiling: 50, floor: 50 });
const SCENARIO_COPY = Object.freeze({
  normal: ['Thị trường cân bằng', 'Không có can thiệp: cung bằng cầu tại mức giá và sản lượng cân bằng.'],
  tax: ['Tác động của thuế', 'Thuế tạo khoảng chênh giữa giá người mua trả và giá người bán nhận; lượng giao dịch và thặng dư tổng thể giảm.'],
  subsidy: ['Tác động của trợ cấp', 'Trợ cấp làm người mua trả thấp hơn, người bán nhận cao hơn và khuyến khích lượng giao dịch tăng.'],
  ceiling: ['Tác động của giá trần', 'Giá trần có hiệu lực khi thấp hơn giá cân bằng. Khi đó lượng cầu vượt lượng cung và thị trường thiếu hụt.'],
  floor: ['Tác động của giá sàn', 'Giá sàn có hiệu lực khi cao hơn giá cân bằng. Khi đó lượng cung vượt lượng cầu và thị trường dư thừa.']
});

const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));
const clean = value => Math.abs(value) < 1e-9 ? 0 : value;

// Solve Qd = Qs using buyer and seller prices separately when a per-unit policy creates a wedge.
export function calculatePolicyScenario(type, amount) {
  const policy = clamp(Number.isFinite(Number(amount)) ? Number(amount) : 0, 0, POLICY_LIMITS[type] ?? 0);
  const base = calculateEquilibrium(BASE_MARKET);
  const { a, b, c, d } = BASE_MARKET;
  if (base.error) throw new Error(base.error);

  if (type === 'tax') {
    const quantity = Math.max(0, base.quantity - (b * d / (b + d)) * policy);
    const buyerPrice = base.price + d / (b + d) * policy;
    const sellerPrice = base.price - b / (b + d) * policy;
    return { buyerPrice, sellerPrice, quantity, demand: Math.max(0, a - b * buyerPrice), supply: Math.max(0, c + d * sellerPrice), gap: 0, burdenBuyer: buyerPrice - base.price, burdenSeller: base.price - sellerPrice, fiscal: policy * quantity, deadweight: 0.5 * policy * (base.quantity - quantity), base, policy, type, effective: policy > 0 };
  }

  if (type === 'subsidy') {
    const quantity = base.quantity + (b * d / (b + d)) * policy;
    const buyerPrice = base.price - d / (b + d) * policy;
    const sellerPrice = base.price + b / (b + d) * policy;
    return { buyerPrice, sellerPrice, quantity, demand: Math.max(0, a - b * buyerPrice), supply: Math.max(0, c + d * sellerPrice), gap: 0, burdenBuyer: 0, burdenSeller: 0, fiscal: policy * quantity, deadweight: 0.5 * policy * (quantity - base.quantity), base, policy, type, effective: policy > 0 };
  }

  if (type === 'ceiling' || type === 'floor') {
    const binding = type === 'ceiling' ? policy < base.price : policy > base.price;
    const price = binding ? policy : base.price;
    const demand = Math.max(0, a - b * price);
    const supply = Math.max(0, c + d * price);
    const quantity = Math.min(demand, supply);
    const gap = type === 'ceiling' ? demand - supply : supply - demand;
    return { buyerPrice: price, sellerPrice: price, quantity, demand, supply, gap: binding ? gap : 0, burdenBuyer: 0, burdenSeller: 0, fiscal: 0, deadweight: binding ? 0.5 * Math.abs(base.price - price) * Math.abs(demand - supply) : 0, base, policy, type, effective: binding };
  }

  return { buyerPrice: base.price, sellerPrice: base.price, quantity: base.quantity, demand: base.quantity, supply: base.quantity, gap: 0, burdenBuyer: 0, burdenSeller: 0, fiscal: 0, deadweight: 0, base, policy: 0, type: 'normal', effective: false };
}

function setText(selector, value) {
  const element = document.querySelector(selector);
  if (element) element.textContent = normalizeText(String(value));
}

function format(value) {
  return clean(value).toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function changeLabel(value, baseline) {
  const difference = clean(value - baseline);
  if (!difference) return 'Không đổi so với ban đầu';
  const percent = baseline ? ` (${format(difference / baseline * 100)}%)` : '';
  return `${difference > 0 ? '+' : '−'}${format(Math.abs(difference))}${percent} so với ban đầu`;
}

function marketChart(result) {
  const { left, right, top, bottom, maxQuantity, maxPrice } = CHART;
  const x = quantity => left + clamp(quantity / maxQuantity, 0, 1) * (right - left);
  const y = price => bottom - clamp(price / maxPrice, 0, 1) * (bottom - top);
  const ticks = [];
  for (let index = 0; index <= 6; index += 1) {
    const price = maxPrice * index / 6;
    const px = left + (right - left) * index / 6;
    const quantity = maxQuantity * index / 6;
    const py = bottom - (bottom - top) * index / 6;
    ticks.push(`<line class="chart-gridline" x1="${left}" y1="${py}" x2="${right}" y2="${py}"/><text class="chart-tick" x="${left - 12}" y="${py + 4}" text-anchor="end">${format(price)}</text>`);
    ticks.push(`<line class="chart-gridline" x1="${px}" y1="${top}" x2="${px}" y2="${bottom}"/><text class="chart-tick" x="${px}" y="${bottom + 22}" text-anchor="middle">${format(quantity)}</text>`);
  }
  const curve = (kind, cssClass, label) => {
    const points = [];
    for (let index = 0; index <= 40; index += 1) {
      const quantity = maxQuantity * index / 40;
      const price = kind === 'demand' ? (BASE_MARKET.a - quantity) / BASE_MARKET.b : (quantity - BASE_MARKET.c) / BASE_MARKET.d;
      if (price >= 0 && price <= maxPrice) points.push(`${points.length ? 'L' : 'M'} ${x(quantity)} ${y(price)}`);
    }
    return `<path class="${cssClass}" d="${points.join(' ')}" tabindex="0" role="img"><title>${label}</title></path>`;
  };

  const baseX = x(result.base.quantity);
  const baseY = y(result.base.price);
  const tradeX = x(result.quantity);
  const buyerY = y(result.buyerPrice);
  const sellerY = y(result.sellerPrice);
  let overlays = `<line class="base-guide" x1="${left}" y1="${baseY}" x2="${baseX}" y2="${baseY}"/><line class="base-guide" x1="${baseX}" y1="${baseY}" x2="${baseX}" y2="${bottom}"/><circle class="base-point" cx="${baseX}" cy="${baseY}" r="6" tabindex="0"><title>Cân bằng ban đầu E₀: P* = ${format(result.base.price)}, Q* = ${format(result.base.quantity)}</title></circle><text class="chart-label chart-label-base" x="${baseX + 9}" y="${baseY - 10}">E₀ · P* ${format(result.base.price)} · Q* ${format(result.base.quantity)}</text>`;

  if (result.type === 'tax' || result.type === 'subsidy') {
    const high = Math.min(buyerY, sellerY);
    const low = Math.max(buyerY, sellerY);
    const colorClass = result.type === 'tax' ? 'fiscal-tax' : 'fiscal-subsidy';
    overlays += `<rect class="${colorClass}" x="${left}" y="${high}" width="${Math.max(0, tradeX - left)}" height="${low - high}"><title>${result.type === 'tax' ? 'Thu ngân sách' : 'Chi ngân sách'}: ${format(result.fiscal)}</title></rect>`;
    const q0 = result.base.quantity;
    const q = result.quantity;
    const demandAtQ = (BASE_MARKET.a - q) / BASE_MARKET.b;
    const supplyAtQ = (q - BASE_MARKET.c) / BASE_MARKET.d;
    const polygon = `${x(q)},${y(demandAtQ)} ${x(q)},${y(supplyAtQ)} ${x(q0)},${baseY}`;
    overlays += `<polygon class="deadweight-area" points="${polygon}"><title>Tổn thất vô ích ước tính: ${format(result.deadweight)}</title></polygon><line class="wedge-line" x1="${tradeX}" y1="${buyerY}" x2="${tradeX}" y2="${sellerY}"><title>Khoảng chênh giá: ${format(Math.abs(result.buyerPrice - result.sellerPrice))}</title></line><circle class="policy-point" cx="${tradeX}" cy="${buyerY}" r="6" tabindex="0"><title>Giá người mua trả: ${format(result.buyerPrice)}</title></circle><circle class="policy-point policy-point-secondary" cx="${tradeX}" cy="${sellerY}" r="6" tabindex="0"><title>Giá người bán nhận: ${format(result.sellerPrice)}; lượng giao dịch: ${format(result.quantity)}</title></circle>`;
  } else if ((result.type === 'ceiling' || result.type === 'floor') && result.effective) {
    const qdX = x(result.demand);
    const qsX = x(result.supply);
    const gapLeft = Math.min(qdX, qsX);
    const gapWidth = Math.abs(qdX - qsX);
    overlays += `<rect class="shortage-area" x="${gapLeft}" y="${buyerY - 11}" width="${gapWidth}" height="22"><title>${result.type === 'ceiling' ? 'Vùng thiếu hụt' : 'Vùng dư thừa'}: ${format(Math.abs(result.gap))} đơn vị</title></rect><line class="policy-price-line" x1="${left}" y1="${buyerY}" x2="${right}" y2="${buyerY}"><title>Giá ${result.type === 'ceiling' ? 'trần' : 'sàn'}: ${format(result.policy)}</title></line><circle class="policy-point" cx="${qdX}" cy="${buyerY}" r="5" tabindex="0"><title>Lượng cầu tại mức giá chính sách: ${format(result.demand)}</title></circle><circle class="policy-point policy-point-secondary" cx="${qsX}" cy="${buyerY}" r="5" tabindex="0"><title>Lượng cung tại mức giá chính sách: ${format(result.supply)}</title></circle><circle class="policy-point" cx="${tradeX}" cy="${buyerY}" r="6" tabindex="0"><title>Lượng giao dịch thực tế: ${format(result.quantity)}</title></circle>`;
  } else {
    overlays += `<circle class="policy-point" cx="${tradeX}" cy="${buyerY}" r="7" tabindex="0"><title>Cân bằng hiện tại: P = ${format(result.buyerPrice)}, Q = ${format(result.quantity)}</title></circle>`;
  }

  const labels = `<text class="axis-title" x="${(left + right) / 2}" y="${CHART.height - 12}" text-anchor="middle">Sản lượng (Q)</text><text class="axis-title" transform="translate(18 ${(top + bottom) / 2}) rotate(-90)" text-anchor="middle">Giá (P)</text><text class="curve-label demand-label" x="${x(24)}" y="${y((BASE_MARKET.a - 24) / BASE_MARKET.b) - 12}">D</text><text class="curve-label supply-label" x="${x(82)}" y="${y((82 - BASE_MARKET.c) / BASE_MARKET.d) - 12}">S</text>`;
  return `<g class="chart-grid">${ticks.join('')}</g><line class="chart-axis" x1="${left}" y1="${top}" x2="${left}" y2="${bottom}"/><line class="chart-axis" x1="${left}" y1="${bottom}" x2="${right}" y2="${bottom}"/>${curve('demand', 'demand-curve', 'Đường cầu D: Qd = 100 − 2P')}${curve('supply', 'supply-curve', 'Đường cung S: Qs = 20 + 2P')}${overlays}${labels}`.normalize('NFC');
}

function updatePredictionPrompt(type, value, binding) {
  const prompts = {
    normal: ['Khi chưa có can thiệp, thị trường ở trạng thái nào?', 'balanced'],
    tax: ['Khi áp thuế trên mỗi đơn vị, lượng giao dịch thay đổi thế nào?', 'lower'],
    subsidy: ['Khi tăng trợ cấp trên mỗi đơn vị, lượng giao dịch thay đổi thế nào?', 'higher'],
    ceiling: [binding ? 'Giá trần thấp hơn cân bằng tạo ra trạng thái nào?' : 'Giá trần cao hơn hoặc bằng cân bằng có tác động gì?', binding ? 'lower' : 'balanced'],
    floor: [binding ? 'Giá sàn cao hơn cân bằng tạo ra trạng thái nào?' : 'Giá sàn thấp hơn hoặc bằng cân bằng có tác động gì?', binding ? 'higher' : 'balanced']
  };
  const [question, answer] = prompts[type];
  setText('#prediction-question', question);
  return answer;
}

function updateExplanation(result) {
  let detail = SCENARIO_COPY[result.type][1];
  if (result.type === 'tax') detail += ` Giá người mua tăng ${format(result.burdenBuyer)}, giá người bán giảm ${format(result.burdenSeller)}; lượng giao dịch ${format(result.quantity)}. Thu ngân sách ước tính ${format(result.fiscal)} và tổn thất vô ích ${format(result.deadweight)}.`;
  if (result.type === 'subsidy') detail += ` Người mua trả ${format(result.buyerPrice)}, người bán nhận ${format(result.sellerPrice)}; sản lượng tăng ${format(result.quantity - result.base.quantity)}. Chi ngân sách ước tính ${format(result.fiscal)}; tổn thất vô ích ${format(result.deadweight)}.`;
  if (result.type === 'ceiling') detail = result.effective ? `Giá trần ${format(result.policy)} thấp hơn giá cân bằng ${format(result.base.price)}. Lượng cầu là ${format(result.demand)}, lượng cung ${format(result.supply)}, tạo thiếu hụt ${format(result.gap)} đơn vị.` : 'Mức giá trần không thấp hơn giá cân bằng nên chưa ràng buộc thị trường; kết quả giữ nguyên như ban đầu.';
  if (result.type === 'floor') detail = result.effective ? `Giá sàn ${format(result.policy)} cao hơn giá cân bằng ${format(result.base.price)}. Lượng cung là ${format(result.supply)}, lượng cầu ${format(result.demand)}, tạo dư thừa ${format(result.gap)} đơn vị.` : 'Mức giá sàn không cao hơn giá cân bằng nên chưa ràng buộc thị trường; kết quả giữ nguyên như ban đầu.';
  setText('#simulation-explanation', detail);
  let explore = 'Thử thay đổi mức chính sách và quan sát các giá trị trước/sau trên đồ thị.';
  if (result.type === 'tax') explore = 'Khám phá thêm: tăng thuế dần và theo dõi phần thu ngân sách so với tổn thất vô ích.';
  if (result.type === 'subsidy') explore = 'Khám phá thêm: so sánh mức sản lượng tăng thêm với chi ngân sách khi trợ cấp tăng.';
  if (result.type === 'ceiling') explore = 'Khám phá thêm: tăng giá trần qua mức cân bằng để thấy khi nào thiếu hụt biến mất.';
  if (result.type === 'floor') explore = 'Khám phá thêm: giảm giá sàn qua mức cân bằng để thấy khi nào dư thừa biến mất.';
  setText('#simulation-explore', explore);
}

export function setupSimulation() {
  const selector = document.querySelector('#scenario-select');
  if (!selector) return;
  const amount = document.querySelector('#policy-value');
  const range = document.querySelector('#policy-range');
  const output = document.querySelector('#policy-value-output');
  const label = document.querySelector('#policy-label');
  const help = document.querySelector('#policy-help');
  const copy = {
    normal: ['Mức chính sách', 'Không cần tham số khi thị trường không có can thiệp.'],
    tax: ['Thuế mỗi đơn vị', 'Chọn mức thuế từ 0 đến 40; mô hình dùng cùng một đơn vị giá cho các hệ số.'],
    subsidy: ['Trợ cấp mỗi đơn vị', 'Chọn mức trợ cấp từ 0 đến 40; mô hình giữ giá người mua không âm.'],
    ceiling: ['Mức giá trần', 'Giá trần có hiệu lực khi thấp hơn giá cân bằng 20.'],
    floor: ['Mức giá sàn', 'Giá sàn có hiệu lực khi cao hơn giá cân bằng 20.']
  };
  let predictionAnswer = 'balanced';

  const update = () => {
    const type = selector.value;
    const max = POLICY_LIMITS[type] ?? 0;
    const value = clamp(Number(amount.value) || 0, 0, max);
    amount.max = String(max);
    amount.disabled = max === 0;
    range.max = String(max);
    range.disabled = max === 0;
    amount.value = String(value);
    range.value = String(value);
    output.value = String(value);
    output.textContent = String(value);
    [label.textContent, help.textContent] = copy[type];
    const result = calculatePolicyScenario(type, value);
    const [title] = SCENARIO_COPY[type];
    setText('#scenario-title', title);
    setText('#buyer-price', format(result.buyerPrice));
    setText('#seller-price', format(result.sellerPrice));
    setText('#market-quantity', format(result.quantity));
    const absoluteGap = Math.abs(result.gap);
    setText('#market-gap', `${format(absoluteGap)}${result.gap ? result.gap > 0 ? ' · thiếu' : ' · dư' : ''}`);
    setText('#buyer-change', changeLabel(result.buyerPrice, result.base.price));
    setText('#seller-change', changeLabel(result.sellerPrice, result.base.price));
    setText('#quantity-change', changeLabel(result.quantity, result.base.quantity));
    setText('#market-quantity-note', result.gap > 0 ? `Cầu vượt cung ${format(absoluteGap)} đơn vị` : result.gap < 0 ? `Cung vượt cầu ${format(absoluteGap)} đơn vị` : 'Lượng mua và bán bằng nhau');
    document.querySelector('#market-chart-content').innerHTML = marketChart(result);
    const description = `Cân bằng ban đầu P ${format(result.base.price)}, Q ${format(result.base.quantity)}. Sau chính sách, người mua trả ${format(result.buyerPrice)}, người bán nhận ${format(result.sellerPrice)}, lượng giao dịch ${format(result.quantity)}.`;
    setText('#market-chart-description', description);
    document.querySelector('#market-chart').classList.remove('chart-updated');
    requestAnimationFrame(() => document.querySelector('#market-chart')?.classList.add('chart-updated'));
    const outcomes = document.querySelector('#policy-outcomes');
    const fiscalLabel = type === 'tax' ? 'Thu ngân sách ước tính' : 'Chi ngân sách ước tính';
    outcomes.innerHTML = type === 'tax' || type === 'subsidy'
      ? `<span>${fiscalLabel}<strong>${format(result.fiscal)}</strong></span><span>Tổn thất vô ích ước tính<strong>${format(result.deadweight)}</strong></span>`
      : type === 'ceiling' || type === 'floor'
        ? `<span>${type === 'ceiling' ? 'Lượng cầu tại giá trần' : 'Lượng cung tại giá sàn'}<strong>${format(type === 'ceiling' ? result.demand : result.supply)}</strong></span><span>${type === 'ceiling' ? 'Lượng cung tại giá trần' : 'Lượng cầu tại giá sàn'}<strong>${format(type === 'ceiling' ? result.supply : result.demand)}</strong></span>`
        : `<span>Giá cân bằng<strong>${format(result.base.price)}</strong></span><span>Sản lượng cân bằng<strong>${format(result.base.quantity)}</strong></span>`;
    updateExplanation(result);
    const incidence = type === 'tax' && value ? `Gánh nặng thuế trên mỗi đơn vị: người mua ${format(result.burdenBuyer)}; người bán ${format(result.burdenSeller)}.` : '';
    setText('#tax-incidence', incidence);
    predictionAnswer = updatePredictionPrompt(type, value, result.effective);
    setText('#prediction-feedback', '');
    document.querySelectorAll('input[name="simulation-prediction"]').forEach(input => { input.checked = false; });
  };

  selector.addEventListener('change', update);
  amount.addEventListener('input', update);
  range.addEventListener('input', () => { amount.value = range.value; update(); });
  document.querySelector('#run-simulation').addEventListener('click', update);
  document.querySelector('#check-prediction').addEventListener('click', () => {
    const selected = document.querySelector('input[name="simulation-prediction"]:checked');
    if (!selected) { setText('#prediction-feedback', 'Hãy chọn một dự đoán trước.'); return; }
    setText('#prediction-feedback', selected.value === predictionAnswer ? 'Chính xác. Hãy đối chiếu dự đoán với kết quả và các đường biểu diễn.' : 'Chưa đúng trong giả định của mô hình. Hãy quan sát đồ thị và thử lại với một mức khác.');
  });
  update();
}
