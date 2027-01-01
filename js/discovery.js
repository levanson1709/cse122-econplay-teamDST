import { calculatePolicyScenario } from './simulation.js';
import { calculateInflation, calculateUnemploymentRate } from './learning-calculations.js';
import { labMarket, policyEconomy, productionDecision } from './studio-models.js';

const result = (value, metrics, explanation) => ({ value, metrics, explanation });
const fmt = value => Number(value).toLocaleString('vi-VN', { maximumFractionDigits: 2 });

// The initial intervention is fixed until the learner makes a prediction.
export const challenges = [
  {
    title: 'Thuế trên mỗi đơn vị', topic: 'Cung cầu', level: 'Cơ bản', mode: 'direction',
    question: 'Thuế 10 đơn vị tiền làm lượng cân bằng thay đổi thế nào?',
    input: 'Thuế mỗi đơn vị', min: 0, max: 40, initial: 10, baseline: 0,
    evaluate: tax => {
      const r = calculatePolicyScenario('tax', tax);
      return result(r.quantity, [['Giá mua', r.buyerPrice], ['Giá bán', r.sellerPrice], ['Lượng', r.quantity]],
        'Thuế tạo chênh lệch giữa giá mua và giá bán.');
    }, link: 'student-market-sim.html'
  },
  {
    title: 'Giá trần', topic: 'Cung cầu', level: 'Cơ bản', mode: 'number',
    question: 'Với giá trần 10, lượng thiếu hụt bằng bao nhiêu?',
    input: 'Giá trần', min: 0, max: 40, initial: 10, baseline: 20,
    evaluate: price => {
      const r = calculatePolicyScenario('ceiling', price);
      return result(r.gap, [['Lượng cầu', r.demand], ['Lượng cung', r.supply], ['Thiếu hụt', r.gap]],
        'Giá trần dưới giá cân bằng làm lượng cầu vượt lượng cung.');
    }, link: 'student-market-sim.html'
  },
  {
    title: 'Chi phí đầu vào tăng', topic: 'Cung cầu', level: 'Cơ bản', mode: 'direction',
    question: 'Chi phí đầu vào tăng 10 làm giá cân bằng thay đổi thế nào?',
    input: 'Thay đổi chi phí', min: -10, max: 10, initial: 10, baseline: 0,
    evaluate: cost => {
      const r = labMarket(0, 0, cost);
      return result(r.price, [['Giá cân bằng', r.price], ['Lượng cân bằng', r.quantity]],
        'Chi phí tăng làm cung dịch trái khi cầu giữ nguyên.');
    }, link: 'student-studio.html#lab'
  },
  {
    title: 'Tính lạm phát', topic: 'Lạm phát', level: 'Cơ bản', mode: 'number',
    question: 'CPI từ 120 lên 126. Tỷ lệ lạm phát là bao nhiêu phần trăm?',
    input: 'CPI kỳ này', min: 100, max: 160, initial: 126, baseline: 120,
    evaluate: cpi => {
      const inflation = calculateInflation({ currentCpi: cpi, previousCpi: 120 });
      return result(inflation, [['CPI trước', 120], ['CPI hiện tại', cpi], ['Lạm phát (%)', inflation]],
        '(CPI hiện tại − CPI trước) / CPI trước × 100.');
    }, link: 'student-lesson.html?id=macro-3-1'
  },
  {
    title: 'Tỷ lệ thất nghiệp', topic: 'Thất nghiệp', level: 'Cơ bản', mode: 'number',
    question: 'Có 80 người thất nghiệp trong lực lượng lao động 1.600 người. Tỷ lệ là bao nhiêu phần trăm?',
    input: 'Số người thất nghiệp', min: 0, max: 160, initial: 80, baseline: 0,
    evaluate: unemployed => {
      const rate = calculateUnemploymentRate({ unemployed, laborForce: 1600 });
      return result(rate, [['Lực lượng lao động', 1600], ['Thất nghiệp', unemployed], ['Tỷ lệ (%)', rate]],
        'Chia số người thất nghiệp cho lực lượng lao động rồi nhân 100.');
    }, link: 'student-lesson.html?id=macro-4-1'
  },
  {
    title: 'Lãi suất và đầu tư', topic: 'Chính sách tiền tệ', level: 'Nâng cao', mode: 'direction',
    question: 'Lãi suất tăng 2 điểm phần trăm. Đầu tư trong mô hình thay đổi thế nào?',
    input: 'Thay đổi lãi suất (điểm phần trăm)', min: -3, max: 3, step: 0.5, initial: 2, baseline: 0,
    evaluate: rate => {
      const r = policyEconomy(0, 0, rate);
      return result(r.investment, [['Đầu tư', r.investment], ['GDP mô hình', r.gdp]],
        'Mô hình giả định đầu tư giảm 10 đơn vị khi lãi suất tăng một điểm phần trăm.');
    }, link: 'student-studio.html#policy'
  },
  {
    title: 'Tài khóa và tổng cầu', topic: 'Chính sách tài khóa', level: 'Nâng cao', mode: 'number',
    question: 'Chi tiêu công tăng 10, các biến khác giữ nguyên. GDP mô hình tăng bao nhiêu?',
    input: 'Thay đổi chi tiêu công', min: -20, max: 20, initial: 10, baseline: 0,
    evaluate: spending => {
      const r = policyEconomy(spending, 0, 0);
      return result(r.gdp - 1000, [['GDP mô hình', r.gdp], ['Thay đổi GDP', r.gdp - 1000], ['Mức giá', r.priceLevel]],
        'Trong mô hình kế toán giản lược này, G tăng một đơn vị làm GDP tăng một đơn vị.');
    }, link: 'student-studio.html#policy'
  },
  {
    title: 'Mở rộng quy mô sản xuất', topic: 'Sản xuất và chi phí', level: 'Nâng cao', mode: 'number',
    question: 'Khi L = K = 20, Q = 10√(LK) bằng bao nhiêu?',
    input: 'L và K', min: 0, max: 50, initial: 20, baseline: 10,
    evaluate: scale => {
      const r = productionDecision(scale, scale);
      return result(r.output, [['Sản lượng', r.output], ['Chi phí', r.cost]],
        'Khi L và K cùng tăng theo một tỷ lệ, sản lượng trong hàm này tăng cùng tỷ lệ.');
    }, link: 'student-lesson.html?id=micro-6-1'
  }
];

export function checkPrediction(challenge, response) {
  const before = challenge.evaluate(challenge.baseline).value;
  const after = challenge.evaluate(challenge.initial).value;
  const expected = challenge.mode === 'direction' ? (after > before ? 0 : after < before ? 1 : 2) : after;
  const valid = response !== '' && response !== null && Number.isFinite(Number(response));
  return { valid, correct: valid && Math.abs(Number(response) - expected) < 1e-6, expected, before, after };
}

export { fmt as formatDiscoveryValue };
