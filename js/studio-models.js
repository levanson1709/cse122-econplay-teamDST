const bounded = (value, min, max) => Math.min(max, Math.max(min, Number.isFinite(Number(value)) ? Number(value) : min));

export const marketRounds = [
  { name: 'Chợ cà phê', cost: 12, willingness: 24, stock: 20, budget: 360, note: 'Nhu cầu và chi phí ở mức ban đầu.' },
  { name: 'Nhu cầu tăng', cost: 12, willingness: 30, stock: 20, budget: 420, note: 'Khách sẵn sàng trả nhiều hơn khi nhu cầu tăng.' },
  { name: 'Chi phí nguyên liệu tăng', cost: 18, willingness: 26, stock: 16, budget: 380, note: 'Chi phí cao hơn làm giá chào bán tối thiểu tăng.' },
  { name: 'Nguồn cung giảm', cost: 14, willingness: 26, stock: 12, budget: 360, suppliers: 8, note: 'Mất mùa làm số đơn vị chào bán của đối tác giảm.' },
  { name: 'Thêm người bán', cost: 12, willingness: 24, stock: 20, budget: 360, suppliers: 24, note: 'Đối thủ mới đưa thêm hàng ra thị trường.' },
  { name: 'Thuế mỗi đơn vị', cost: 12, willingness: 26, stock: 20, budget: 360, tax: 4, note: 'Người bán nộp thuế 4 đơn vị tiền cho mỗi đơn vị hàng giao dịch.' }
];

// Changes are illustrative shifts in quantity intercepts, holding slopes fixed.
export function labMarket(income, relatedPrice, inputCost, relation = 'substitute') {
  const incomeChange = bounded(income, -20, 20);
  const relatedChange = bounded(relatedPrice, -20, 20);
  const costChange = bounded(inputCost, -10, 10);
  const demandIntercept = 100 + 0.5 * incomeChange + (relation === 'complement' ? -0.4 : 0.4) * relatedChange;
  const supplyIntercept = 20 - costChange;
  const price = (demandIntercept - supplyIntercept) / 4;
  return { demandIntercept, supplyIntercept, price, quantity: demandIntercept - 2 * price };
}

// Sort unit bids and asks, then clear mutually acceptable orders at one price.
export function playMarket(round, role, price, units) {
  const index = Math.max(0, Math.floor(Number(round) || 0));
  const market = marketRounds[index % marketRounds.length];
  const offer = Math.round(bounded(price, 0, 50));
  const requested = Math.floor(bounded(units, 0, market.stock));
  const tax = market.tax || 0;
  const bids = Array.from({ length: 20 }, (_, i) => ({ value: market.willingness - Math.floor(i / 2), player: false }));
  const asks = Array.from({ length: market.suppliers ?? 20 }, (_, i) => ({ value: market.cost + Math.floor(i * 0.6) + tax, player: false }));
  if (role === 'buyer') {
    const affordable = offer ? Math.floor(market.budget / offer) : requested;
    for (let i = 0; i < Math.min(requested, affordable); i++) bids.push({ value: offer, player: true });
  } else if (role === 'seller') {
    for (let i = 0; i < requested; i++) asks.push({ value: offer + tax, player: true });
  }
  // Stable sorting gives existing orders priority when prices tie.
  bids.sort((a, b) => b.value - a.value);
  asks.sort((a, b) => a.value - b.value);
  let trades = 0, quantity = 0;
  while (trades < bids.length && trades < asks.length && bids[trades].value >= asks[trades].value) {
    if (bids[trades].player || asks[trades].player) quantity++;
    trades++;
  }
  const marketPrice = trades ? (Math.max(asks[trades - 1].value, bids[trades]?.value ?? 0) +
    Math.min(bids[trades - 1].value, asks[trades]?.value ?? Infinity)) / 2 : null;
  const netPrice = marketPrice === null ? 0 : marketPrice - tax;
  const spending = role === 'buyer' ? (marketPrice || 0) * quantity : 0;
  const revenue = role === 'seller' ? netPrice * quantity : 0;
  const cost = role === 'seller' ? market.cost * quantity : 0;
  return { market, price: offer, marketPrice, quantity, trades, demandOrders: bids.length, supplyOrders: asks.length,
    revenue, cost, profit: revenue - cost, remaining: market.stock - quantity,
    spending, unspent: market.budget - spending, taxPaid: role === 'seller' ? tax * quantity : 0, role };
}

export function businessDecision(price, quantity, unitCost, fixedCost, promotion, employees = 10) {
  const p = bounded(price, 1, 100), q = Math.floor(bounded(quantity, 0, 100));
  const variable = bounded(unitCost, 0, 100), marketing = bounded(promotion, 0, 500);
  const fixed = bounded(fixedCost, 0, 1000) + marketing;
  const capacity = Math.floor(bounded(employees, 0, 20) * 10);
  const produced = Math.min(q, capacity);
  const demand = Math.max(0, Math.floor(100 - p + Math.sqrt(marketing)));
  const sales = Math.min(produced, demand);
  const revenue = p * sales, cost = variable * produced + fixed;
  const optimalQuantity = p > variable ? Math.min(demand, capacity, 100) : 0;
  return { sales, produced, capacity, inventory: produced - sales, revenue, cost, profit: revenue - cost, optimalQuantity,
    breakEven: p > variable ? Math.ceil(fixed / (p - variable)) : null };
}

export function consumerDecision(budget, first, second) {
  const money = bounded(budget, 0, 1000), a = Math.floor(bounded(first, 0, 50)), b = Math.floor(bounded(second, 0, 50));
  const spent = 10 * a + 15 * b;
  return { spent, remaining: money - spent, feasible: spent <= money, utility: 12 * Math.sqrt(a) + 15 * Math.sqrt(b) };
}

export function productionDecision(labor, capital) {
  const l = bounded(labor, 0, 50), k = bounded(capital, 0, 50);
  const output = 10 * Math.sqrt(l * k), cost = 8 * l + 12 * k;
  return { output, cost, averageCost: output ? cost / output : null };
}

// Illustrative demand response with fixed coefficients, not an economic forecast.
export const policyScenarios = [
  { title: 'Nền kinh tế ban đầu', description: 'Các biến chính sách và cú sốc đều bằng 0.' },
  { title: 'Tăng thuế', description: 'Chính phủ tăng thuế trong nền kinh tế ban đầu.', tax: 10 },
  { title: 'Tăng chi tiêu công', description: 'Chính phủ mở rộng chi tiêu.', spending: 10 },
  { title: 'Tăng lãi suất', description: 'Ngân hàng trung ương thắt chặt.', rate: 1 },
  { title: 'Giảm lãi suất', description: 'Ngân hàng trung ương nới lỏng.', rate: -1 },
  { title: 'Áp lực lạm phát', description: 'Cầu tăng gây áp lực lên giá trong mô hình ngắn hạn.', demandShock: 15 },
  { title: 'Suy giảm tăng trưởng', description: 'Tiêu dùng tự định giảm làm tổng cầu giảm.', demandShock: -15 },
  { title: 'Thất nghiệp gia tăng', description: 'Cầu suy yếu làm sản lượng giảm và thất nghiệp minh họa tăng.', demandShock: -20 },
  { title: 'Tỷ giá biến động', description: 'Giả sử xuất khẩu ròng tăng 10 đơn vị sau biến động tỷ giá.', netExportShock: 10 }
];

export function policyEconomy(spending, tax, rate, { demandShock = 0, netExportShock = 0 } = {}) {
  const g = bounded(spending, -20, 20), t = bounded(tax, -20, 20), r = bounded(rate, -3, 3);
  const consumption = 600 - 0.6 * t + bounded(demandShock, -30, 30);
  const investment = Math.max(0, 180 - 10 * r);
  const government = 200 + g, netExports = 20 + bounded(netExportShock, -30, 30);
  const gdp = consumption + investment + government + netExports;
  const gap = (gdp - 1000) / 1000 * 100;
  // AD: P = 100 + shift - 0.5(Y - 1000); SRAS: P = 100 + 0.5(Y - 1000).
  // The intersection is Y = 1000 + shift and P = 100 + 0.5 * shift.
  const shift = gdp - 1000;
  return { consumption, investment, government, netExports, gdp, growth: gap,
    adShift: shift, priceLevel: 100 + 0.5 * shift,
    inflation: Math.max(0, 3 + 0.4 * gap), unemployment: Math.max(0, 5 - 0.3 * gap) };
}
