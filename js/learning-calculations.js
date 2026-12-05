const finiteNonNegative = (value, label) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new RangeError(`${label} phải là số không âm.`);
  return number;
};

export function calculateMarket({ demandIntercept = 100, demandSlope = 2, supplyIntercept = 20, supplySlope = 2, price = 20 }) {
  const a = finiteNonNegative(demandIntercept, 'Hệ số cầu');
  const b = finiteNonNegative(demandSlope, 'Độ dốc cầu');
  const c = finiteNonNegative(supplyIntercept, 'Hệ số cung');
  const d = finiteNonNegative(supplySlope, 'Độ dốc cung');
  const p = finiteNonNegative(price, 'Giá');
  const quantityDemanded = Math.max(0, a - b * p);
  const quantitySupplied = Math.max(0, c + d * p);
  return { price: p, quantityDemanded, quantitySupplied, shortage: Math.max(0, quantityDemanded - quantitySupplied), surplus: Math.max(0, quantitySupplied - quantityDemanded), state: quantityDemanded > quantitySupplied ? 'shortage' : quantitySupplied > quantityDemanded ? 'surplus' : 'equilibrium' };
}

export function calculateEquilibrium({ demandIntercept, demandSlope, supplyIntercept, supplySlope }) {
  const a = finiteNonNegative(demandIntercept, 'Hệ số cầu');
  const b = finiteNonNegative(demandSlope, 'Độ dốc cầu');
  const c = finiteNonNegative(supplyIntercept, 'Hệ số cung');
  const d = finiteNonNegative(supplySlope, 'Độ dốc cung');
  if (b + d === 0) throw new RangeError('Không xác định được cân bằng khi hai đường đều không có độ dốc.');
  const price = Math.max(0, (a - c) / (b + d));
  return { price, quantity: Math.max(0, a - b * price) };
}

export function calculateCpi({ currentBasketCost, baseBasketCost }) {
  const current = finiteNonNegative(currentBasketCost, 'Chi phí giỏ hàng hiện tại');
  const base = finiteNonNegative(baseBasketCost, 'Chi phí giỏ hàng năm gốc');
  if (base === 0) throw new RangeError('Chi phí giỏ hàng năm gốc phải lớn hơn 0.');
  return current / base * 100;
}

export function calculateInflation({ currentCpi, previousCpi }) {
  const current = finiteNonNegative(currentCpi, 'CPI hiện tại');
  const previous = finiteNonNegative(previousCpi, 'CPI kỳ trước');
  if (previous === 0) throw new RangeError('CPI kỳ trước phải lớn hơn 0.');
  return (current - previous) / previous * 100;
}

export function calculateUnemploymentRate({ unemployed, laborForce }) {
  const people = finiteNonNegative(unemployed, 'Số người thất nghiệp');
  const force = finiteNonNegative(laborForce, 'Lực lượng lao động');
  if (force === 0) throw new RangeError('Lực lượng lao động phải lớn hơn 0.');
  if (people > force) throw new RangeError('Số người thất nghiệp không thể vượt lực lượng lao động.');
  return people / force * 100;
}

export function calculateGdp({ consumption, investment, governmentSpending, exports, imports }) {
  const C = finiteNonNegative(consumption, 'Tiêu dùng');
  const I = finiteNonNegative(investment, 'Đầu tư');
  const G = finiteNonNegative(governmentSpending, 'Chi tiêu chính phủ');
  const X = finiteNonNegative(exports, 'Xuất khẩu');
  const M = finiteNonNegative(imports, 'Nhập khẩu');
  return C + I + G + X - M;
}
