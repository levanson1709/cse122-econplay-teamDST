import { calculateEquilibrium } from './graph.js';

const BASE_MARKET = { a: 100, b: 2, c: 20, d: 2 };

// Each policy returns buyer price, seller price, traded quantity, and the market gap.
export function calculatePolicyScenario(type, amount) {
  const policy = Math.max(0, Number(amount) || 0);
  const base = calculateEquilibrium(BASE_MARKET);
  if (type === 'tax') {
    const quantity = Math.max(0, (BASE_MARKET.a - BASE_MARKET.c - (BASE_MARKET.b * BASE_MARKET.d / (BASE_MARKET.b + BASE_MARKET.d)) * policy) / (BASE_MARKET.b + BASE_MARKET.d));
    const sellerPrice = (BASE_MARKET.c + BASE_MARKET.d * (base.price - BASE_MARKET.b / (BASE_MARKET.b + BASE_MARKET.d) * policy));
    const buyerPrice = sellerPrice + policy;
    return { buyerPrice, sellerPrice, quantity, demand: Math.max(0, BASE_MARKET.a - BASE_MARKET.b * buyerPrice), supply: Math.max(0, BASE_MARKET.c + BASE_MARKET.d * sellerPrice), gap: 0, burdenBuyer: policy * BASE_MARKET.d / (BASE_MARKET.b + BASE_MARKET.d), burdenSeller: policy * BASE_MARKET.b / (BASE_MARKET.b + BASE_MARKET.d) };
  }
  if (type === 'subsidy') {
    const wedge = -policy;
    const quantity = Math.max(0, (BASE_MARKET.a - BASE_MARKET.c - (BASE_MARKET.b * BASE_MARKET.d / (BASE_MARKET.b + BASE_MARKET.d)) * wedge) / (BASE_MARKET.b + BASE_MARKET.d));
    const buyerPrice = base.price - BASE_MARKET.d / (BASE_MARKET.b + BASE_MARKET.d) * policy;
    const sellerPrice = buyerPrice + policy;
    return { buyerPrice, sellerPrice, quantity, demand: Math.max(0, BASE_MARKET.a - BASE_MARKET.b * buyerPrice), supply: Math.max(0, BASE_MARKET.c + BASE_MARKET.d * sellerPrice), gap: 0, burdenBuyer: 0, burdenSeller: 0 };
  }
  if (type === 'ceiling') {
    const buyerPrice = Math.min(policy, base.price);
    const demand = Math.max(0, BASE_MARKET.a - BASE_MARKET.b * buyerPrice);
    const supply = Math.max(0, BASE_MARKET.c + BASE_MARKET.d * buyerPrice);
    return { buyerPrice, sellerPrice: buyerPrice, quantity: Math.min(demand, supply), demand, supply, gap: demand - supply };
  }
  if (type === 'floor') {
    const buyerPrice = Math.max(policy, base.price);
    const demand = Math.max(0, BASE_MARKET.a - BASE_MARKET.b * buyerPrice);
    const supply = Math.max(0, BASE_MARKET.c + BASE_MARKET.d * buyerPrice);
    return { buyerPrice, sellerPrice: buyerPrice, quantity: Math.min(demand, supply), demand, supply, gap: supply - demand };
  }
  return { buyerPrice: base.price, sellerPrice: base.price, quantity: base.quantity, demand: base.quantity, supply: base.quantity, gap: 0 };
}

const SCENARIO_COPY = {
  normal: ['Thị trường cân bằng', 'Không có can thiệp: thị trường đạt cân bằng tại mức giá và sản lượng giao dịch tự do.'],
  tax: ['Tác động của thuế', 'Thuế tạo khoảng chênh giữa giá người mua trả và giá người bán nhận, đồng thời làm giảm lượng giao dịch.'],
  subsidy: ['Tác động của trợ cấp', 'Trợ cấp khuyến khích giao dịch: người mua trả thấp hơn, người bán nhận cao hơn giá trước trợ cấp.'],
  ceiling: ['Tác động của giá trần', 'Nếu giá trần thấp hơn giá cân bằng, lượng cầu vượt lượng cung và thị trường xuất hiện thiếu hụt.'],
  floor: ['Tác động của giá sàn', 'Nếu giá sàn cao hơn giá cân bằng, lượng cung vượt lượng cầu và thị trường xuất hiện dư thừa.']
};

function setBar(id, value, maximum) {
  const bar = document.querySelector(id);
  bar.style.width = `${Math.max(0, Math.min(100, value / maximum * 100))}%`;
}

export function setupSimulation() {
  const selector = document.querySelector('#scenario-select');
  if (!selector) return;
  const amount = document.querySelector('#policy-value');
  const label = document.querySelector('#policy-label');
  const help = document.querySelector('#policy-help');
  const copy = {
    normal: ['Mức chính sách', 'Mặc định 0: không có can thiệp chính sách.'],
    tax: ['Thuế mỗi đơn vị', 'Nhập số thuế tính trên một đơn vị hàng hóa.'],
    subsidy: ['Trợ cấp mỗi đơn vị', 'Nhập số tiền trợ cấp cho mỗi đơn vị hàng hóa.'],
    ceiling: ['Mức giá trần', 'Giá trần thấp hơn giá cân bằng sẽ tạo thiếu hụt.'],
    floor: ['Mức giá sàn', 'Giá sàn cao hơn giá cân bằng sẽ tạo dư thừa.']
  };
  const update = () => {
    const type = selector.value;
    const value = Math.max(0, Number(amount.value) || 0);
    [label.textContent, help.textContent] = copy[type];
    const result = calculatePolicyScenario(type, value);
    const [title, explanation] = SCENARIO_COPY[type];
    document.querySelector('#scenario-title').textContent = title;
    document.querySelector('#simulation-explanation').textContent = explanation;
    document.querySelector('#buyer-price').textContent = result.buyerPrice.toFixed(2);
    document.querySelector('#seller-price').textContent = result.sellerPrice.toFixed(2);
    document.querySelector('#market-quantity').textContent = result.quantity.toFixed(2);
    const gap = Math.abs(result.gap || 0);
    document.querySelector('#market-gap').textContent = `${gap.toFixed(2)} ${result.gap > 0 ? '(thiếu)' : result.gap < 0 ? '(dư)' : ''}`;
    document.querySelector('#demand-result').textContent = result.demand.toFixed(2);
    document.querySelector('#supply-result').textContent = result.supply.toFixed(2);
    setBar('#demand-bar', result.demand, 100);
    setBar('#supply-bar', result.supply, 100);
    const incidence = document.querySelector('#tax-incidence');
    incidence.textContent = type === 'tax' && value ? `Trong mô hình này, người mua gánh ${result.burdenBuyer.toFixed(2)} và người bán gánh ${result.burdenSeller.toFixed(2)} trên mỗi đơn vị thuế.` : '';
  };
  selector.addEventListener('change', update);
  amount.addEventListener('input', update);
  document.querySelector('#run-simulation').addEventListener('click', update);
  update();
}
