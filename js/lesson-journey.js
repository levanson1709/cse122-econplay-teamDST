import { calculateMarket, calculateGdp, calculateInflation, calculateUnemploymentRate } from './learning-calculations.js';
import { normalizeText } from './storage.js';
import { calculatePolicyScenario } from './simulation.js';
import { consumerDecision, productionDecision, policyEconomy } from './studio-models.js';
import { extendedModels, extendedMetrics } from './extended-models.js';

const extendedExamples = {
  overview: [20, 45], scarcity: [12, 10], competition: [40, 15], monopoly: [15],
  externality: [40, 10, 2], factors: [25, 12], macroOverview: [100, 110, 10, 12],
  fiscal: [0.7, 15, 5], money: [150, 20], monetary: [2, 10],
  growth: [1000, 1100, 100, 105], open: [27000, 120, 140]
};

export function extendedSimulationMarkup(type) {
  const model = extendedModels[type];
  return `<section class="lesson-simulation" id="lesson-simulation">
    <p class="eyebrow">Mô phỏng tương tác</p><h2>${model.title}</h2><p>${model.note}</p>
    ${model.fields.map(([key, label, value, min, max]) => {
      const step = key === 'mpc' ? 0.1 : type === 'open' && key === 'rate' ? 100 : key === 'rate' ? 0.5 : 1;
      return `<label for="extended-${key}">${label}: <strong data-extended-output="${key}">${value}</strong></label>
        <input id="extended-${key}" data-extended-field="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">`;
    }).join('')}
    <div data-extended-chart></div>
    <p class="concept-note" data-extended-result aria-live="polite">${model.calculate(Object.fromEntries(model.fields.map(([key, , value]) => [key, value])))}</p>
    <button type="button" class="button button-ghost" data-extended-reset>Đặt lại</button>
    <button type="button" class="button button-ghost" data-extended-example>Thử tình huống mẫu</button>
    <p class="simulation-assumption">Kết quả dựa trên các giả định của mô hình minh họa.</p>
  </section>`;
}

function setupExtendedSimulation(type) {
  const model = extendedModels[type];
  const container = document.querySelector('#lesson-simulation');
  const baseline = Object.fromEntries(model.fields.map(([key, , value]) => [key, value]));
  const update = () => {
    const values = {};
    for (const [key, , , min, max] of model.fields) {
      const input = container.querySelector(`[data-extended-field="${key}"]`);
      values[key] = Math.min(max, Math.max(min, Number(input.value)));
      container.querySelector(`[data-extended-output="${key}"]`).textContent = values[key].toLocaleString('vi-VN');
    }
    container.querySelector('[data-extended-result]').textContent = normalizeText(model.calculate(values));
    const initialMetrics = extendedMetrics(type, baseline);
    const metrics = extendedMetrics(type, values);
    container.querySelector('[data-extended-chart]').innerHTML = `<p>So sánh từng chỉ số theo thang riêng. Xám là ban đầu, xanh là hiện tại.</p>
      <table class="data-table"><thead><tr><th>Chỉ số</th><th>Ban đầu</th><th>Hiện tại</th><th>So sánh</th></tr></thead>
      <tbody>${metrics.map(([label, value], index) => {
        const initial = initialMetrics[index][1];
        const max = Math.max(1, Math.abs(initial), Math.abs(value));
        const signed = initial < 0 || value < 0;
        const zero = signed ? 110 : 0, scale = (signed ? 105 : 210) / max;
        const bar = (n, y, color) => `<rect x="${n < 0 ? zero + n * scale : zero}" y="${y}" width="${Math.abs(n) * scale}" height="9" fill="${color}"/>`;
        return `<tr><th scope="row">${label}</th><td>${initial.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}</td>
          <td>${value.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}</td>
          <td><svg viewBox="0 0 215 26" role="img" aria-label="Ban đầu ${initial}, hiện tại ${value}">
          ${bar(initial, 2, '#9ca3af')}${bar(value, 15, '#2563eb')}<path d="M${zero} 0 V26" stroke="currentColor"/></svg></td></tr>`;
      }).join('')}</tbody></table>`;
  };
  container.querySelectorAll('[data-extended-field]').forEach(input => input.addEventListener('input', update));
  container.querySelector('[data-extended-reset]').addEventListener('click', () => {
    model.fields.forEach(([key, , value]) => { container.querySelector(`[data-extended-field="${key}"]`).value = value; });
    update();
  });
  container.querySelector('[data-extended-example]').addEventListener('click', () => {
    model.fields.forEach(([key], index) => { container.querySelector(`[data-extended-field="${key}"]`).value = extendedExamples[type][index]; });
    update();
  });
  update();
}

const prompts = {
  'micro-2-1': {
    question: 'Nếu giá giảm và các yếu tố khác giữ nguyên, lượng cầu thay đổi thế nào?',
    options: ['Tăng', 'Giảm', 'Đường cầu dịch sang phải'],
    answer: 0,
    reasons: ['Đúng. Giá giảm làm lượng cầu tăng dọc theo đường cầu.', 'Giá giảm thường làm lượng cầu tăng.', 'Thay đổi giá của chính hàng hóa tạo di chuyển dọc đường cầu.']
  },
  'micro-2-2': {
    question: 'Nếu giá bán tăng, lượng cung thay đổi thế nào khi chi phí không đổi?',
    options: ['Giảm', 'Tăng', 'Đường cung dịch trái'],
    answer: 1,
    reasons: ['Giá bán cao hơn thường khuyến khích cung thêm.', 'Đúng. Lượng cung tăng dọc đường cung.', 'Chi phí không đổi nên thay đổi giá không làm dịch chuyển đường cung.']
  },
  'micro-2-3': {
    question: 'Chi phí nguyên liệu tăng có thể làm đường cung thay đổi thế nào?',
    options: ['Dịch sang trái', 'Dịch sang phải', 'Không đổi trong mọi trường hợp'],
    answer: 0,
    reasons: ['Đúng. Chi phí cao hơn làm lượng cung giảm tại mỗi mức giá.', 'Chi phí tăng thường làm lượng cung giảm.', 'Chi phí là một yếu tố làm dịch chuyển cung.']
  },
  'micro-2-4': {
    question: 'Khi chỉ giá của chính hàng hóa thay đổi, điều gì xảy ra?',
    options: ['Di chuyển dọc đường cong', 'Dịch chuyển cả hai đường', 'Luôn giữ nguyên lượng'],
    answer: 0,
    reasons: ['Đúng. Giá thay đổi tạo di chuyển dọc đường cong.', 'Các yếu tố ngoài giá mới làm dịch chuyển đường cong.', 'Lượng thay đổi theo giá trong mô hình này.']
  },
  'micro-3-1': {
    question: 'Giá trần thấp hơn giá cân bằng gây ra điều gì?',
    options: ['Thiếu hụt', 'Dư thừa', 'Luôn cân bằng'], answer: 0,
    reasons: ['Đúng. Lượng cầu vượt lượng cung ở mức giá trần.', 'Dư thừa thường xuất hiện với giá sàn ràng buộc.', 'Giá trần dưới cân bằng làm lượng mua và bán khác nhau.']
  },
  'micro-4-1': {
    question: 'Trị tuyệt đối độ co giãn cầu bằng 2 cho biết điều gì khi giá tăng 1%?',
    options: ['Lượng cầu giảm khoảng 2%', 'Lượng cầu tăng 2%', 'Giá giảm 2%'], answer: 0,
    reasons: ['Đúng. Với thay đổi nhỏ, lượng cầu giảm khoảng 2%.', 'Cầu dốc xuống nên lượng cầu giảm khi giá tăng.', 'Độ co giãn đo phản ứng của lượng cầu với giá.']
  },
  'micro-5-1': {
    question: 'Với ngân sách và giá cố định, mua thêm hàng A có thể đòi hỏi điều gì?',
    options: ['Giảm lượng hàng B', 'Tăng cả hai mà không giới hạn', 'Giá A tự giảm'], answer: 0,
    reasons: ['Đúng. Ngân sách giới hạn tập hợp hàng có thể mua.', 'Tổng chi không thể vượt ngân sách.', 'Quyết định của một người không làm giá cố định trong mô hình thay đổi.']
  },
  'micro-6-1': {
    question: 'Nếu lao động và vốn cùng tăng gấp đôi trong Q = 10√(LK), sản lượng thế nào?',
    options: ['Tăng gấp đôi', 'Tăng gấp bốn', 'Không đổi'], answer: 0,
    reasons: ['Đúng. √(2L × 2K) bằng 2√(LK).', 'Tích tăng bốn lần nhưng còn lấy căn bậc hai.', 'Cả hai đầu vào tăng nên sản lượng tăng.']
  },
  'macro-2-1': {
    question: 'Một hộ mua hàng nhập khẩu. Vì sao cần trừ nhập khẩu trong GDP theo chi tiêu?',
    options: ['Để loại phần sản xuất ở nước ngoài', 'Vì hàng nhập khẩu không có giá trị', 'Để loại mọi tiêu dùng'], answer: 0,
    reasons: ['Đúng. Chi tiêu có thể chứa hàng sản xuất ngoài nước.', 'Hàng nhập khẩu có giá trị kinh tế.', 'Tiêu dùng hàng sản xuất trong nước vẫn được tính.']
  },
  'macro-3-1': {
    question: 'CPI tăng từ 100 lên 110. Sức mua của một đồng tiền thay đổi thế nào?',
    options: ['Tăng', 'Giảm', 'Không đổi'], answer: 1,
    reasons: ['Giá giỏ hàng tăng làm sức mua giảm.', 'Đúng. Một đồng tiền mua được ít hàng hơn.', 'CPI tăng làm sức mua thay đổi.']
  },
  'macro-4-1': {
    question: 'Người ngừng tìm việc và không sẵn sàng làm việc thường nằm ở đâu?',
    options: ['Trong lực lượng lao động', 'Ngoài lực lượng lao động', 'Trong số người có việc'], answer: 1,
    reasons: ['Định nghĩa thông thường yêu cầu tìm việc và sẵn sàng làm việc.', 'Đúng. Người này nằm ngoài lực lượng lao động.', 'Không có thông tin cho thấy người đó đang làm việc.']
  },
  'macro-5-1': {
    question: 'Trong mô hình minh họa, tổng cầu tăng khi tổng cung ngắn hạn giữ nguyên làm gì?',
    options: ['GDP và mức giá tăng', 'GDP và mức giá giảm', 'Chỉ thất nghiệp tăng'], answer: 0,
    reasons: ['Đúng. Giao điểm mới có sản lượng và mức giá cao hơn.', 'Tổng cầu dịch phải làm giao điểm dịch lên và sang phải.', 'Cần xét giao điểm tổng cung và tổng cầu.']
  }
};

export function getPredictionPrompt(lessonId, extendedItem = null) {
  if (prompts[lessonId]) return prompts[lessonId];
  if (extendedItem?.prediction && Array.isArray(extendedItem.prediction)) {
    const [question, options, answer, reasons] = extendedItem.prediction;
    return { question, options, answer, reasons };
  }
  return null;
}

export function mountLessonPrediction(lessonId, prompt, targetElement, { getProgress, saveProgress }) {
  if (!prompt || !targetElement) return;
  const groupName = `lesson-prediction-${lessonId}`;
  const box = document.createElement('section');
  box.className = 'concept-note lesson-prediction';
  box.innerHTML = `<p class="eyebrow">Dự đoán trước khi khám phá</p>
    <fieldset class="studio-options"><legend>${normalizeText(prompt.question)}</legend>
    ${prompt.options.map((option, index) => `<label><input type="radio" name="${groupName}" value="${index}"> ${normalizeText(option)}</label>`).join('')}</fieldset>
    <button type="button" class="button button-ghost" data-prediction-check>Kiểm tra dự đoán</button>
    <p data-prediction-feedback aria-live="polite"></p>`;
  targetElement.before(box);
  box.querySelector('[data-prediction-check]').addEventListener('click', () => {
    const selected = box.querySelector(`input[name="${groupName}"]:checked`);
    const feedback = box.querySelector('[data-prediction-feedback]');
    if (!selected) { feedback.textContent = 'Hãy chọn một dự đoán.'; return; }
    const index = Number(selected.value);
    feedback.textContent = normalizeText(prompt.reasons[index] || '');
    const prior = getProgress() || {};
    saveProgress(prior.state || 'in-progress', { ...prior, lastPredictionCorrect: index === prompt.answer, lastStudiedAt: new Date().toISOString() });
  });
}

export function mountExtendedModelPanel(type, container, prefix = type) {
  const model = extendedModels[type];
  if (!model || !container) return;
  const panel = document.createElement('details');
  panel.className = 'lesson-extended-model';
  panel.innerHTML = `<summary>Mô phỏng mở rộng (so sánh Ban đầu – Hiện tại): ${normalizeText(model.title)}</summary>
    <section class="lesson-simulation">
      <p class="eyebrow">Mô hình tương tác bổ sung</p>
      <h4>${normalizeText(model.title)}</h4>
      <p>${normalizeText(model.note)}</p>
      ${model.fields.map(([key, label, value, min, max]) => {
        const step = key === 'mpc' ? 0.1 : type === 'open' && key === 'rate' ? 100 : key === 'rate' ? 0.5 : 1;
        const inputId = `extended-${prefix}-${key}`;
        return `<label for="${inputId}">${normalizeText(label)}: <strong data-extended-output="${key}">${value}</strong></label>
          <input id="${inputId}" data-extended-field="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">`;
      }).join('')}
      <div data-extended-chart></div>
      <p class="concept-note" data-extended-result aria-live="polite"></p>
      <button type="button" class="button button-ghost" data-extended-reset>Đặt lại</button>
      <button type="button" class="button button-ghost" data-extended-example>Thử tình huống mẫu</button>
      <p class="simulation-assumption">Kết quả dựa trên các giả định của mô hình minh họa.</p>
    </section>`;
  container.after(panel);
  const baseline = Object.fromEntries(model.fields.map(([key, , value]) => [key, value]));
  const update = () => {
    const values = {};
    for (const [key, , , min, max] of model.fields) {
      const input = panel.querySelector(`[data-extended-field="${key}"]`);
      values[key] = Math.min(max, Math.max(min, Number(input.value)));
      panel.querySelector(`[data-extended-output="${key}"]`).textContent = values[key].toLocaleString('vi-VN');
    }
    panel.querySelector('[data-extended-result]').textContent = normalizeText(model.calculate(values));
    const initialMetrics = extendedMetrics(type, baseline);
    const metrics = extendedMetrics(type, values);
    panel.querySelector('[data-extended-chart]').innerHTML = `<p>So sánh từng chỉ số theo thang riêng. Xám là ban đầu, xanh là hiện tại.</p>
      <table class="data-table"><thead><tr><th>Chỉ số</th><th>Ban đầu</th><th>Hiện tại</th><th>So sánh</th></tr></thead>
      <tbody>${metrics.map(([label, value], index) => {
        const initial = initialMetrics[index][1];
        const max = Math.max(1, Math.abs(initial), Math.abs(value));
        const signed = initial < 0 || value < 0;
        const zero = signed ? 110 : 0, scale = (signed ? 105 : 210) / max;
        const bar = (n, y, color) => `<rect x="${n < 0 ? zero + n * scale : zero}" y="${y}" width="${Math.abs(n) * scale}" height="9" fill="${color}"/>`;
        return `<tr><th scope="row">${label}</th><td>${initial.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}</td>
          <td>${value.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}</td>
          <td><svg viewBox="0 0 215 26" role="img" aria-label="Ban đầu ${initial}, hiện tại ${value}">
          ${bar(initial, 2, '#9ca3af')}${bar(value, 15, '#2563eb')}<path d="M${zero} 0 V26" stroke="currentColor"/></svg></td></tr>`;
      }).join('')}</tbody></table>`;
  };
  panel.querySelectorAll('[data-extended-field]').forEach(input => input.addEventListener('input', update));
  panel.querySelector('[data-extended-reset]').addEventListener('click', () => {
    model.fields.forEach(([key, , value]) => { panel.querySelector(`[data-extended-field="${key}"]`).value = value; });
    update();
  });
  panel.querySelector('[data-extended-example]').addEventListener('click', () => {
    model.fields.forEach(([key], index) => { panel.querySelector(`[data-extended-field="${key}"]`).value = extendedExamples[type][index]; });
    update();
  });
  update();
}

const macroModels = {
  gdp: { title: 'GDP theo phương pháp chi tiêu', formula: 'GDP = C + I + G + X − M', fields: [['consumption', 'Tiêu dùng', 600], ['investment', 'Đầu tư', 180], ['government', 'Chi tiêu công', 200], ['exports', 'Xuất khẩu', 80], ['imports', 'Nhập khẩu', 60]] },
  inflation: { title: 'Tỷ lệ lạm phát', formula: 'Lạm phát = (CPI mới − CPI cũ) / CPI cũ × 100', fields: [['previous', 'CPI kỳ trước', 100], ['current', 'CPI kỳ này', 105]] },
  unemployment: { title: 'Tỷ lệ thất nghiệp', formula: 'Tỷ lệ thất nghiệp = Số người thất nghiệp / Lực lượng lao động × 100', fields: [['unemployed', 'Số người thất nghiệp', 50], ['laborForce', 'Lực lượng lao động', 1000]] }
};

const macroExamples = {
  gdp: [650, 160, 220, 90, 70],
  inflation: [100, 108],
  unemployment: [70, 1000]
};

export function microSimulationMarkup(type) {
  const applied = {
    consumer: { title: 'Phân bổ ngân sách', note: 'Giá hàng A bằng 10, hàng B bằng 15. Hữu dụng chỉ là thước đo minh họa.', fields: [['budget','Ngân sách',100,0,500],['a','Lượng hàng A',4,0,30],['b','Lượng hàng B',3,0,30]] },
    production: { title: 'Đầu vào và sản lượng', note: 'Q = 10√(LK). Chi phí bằng 8L + 12K trong mô hình.', fields: [['labor','Lao động',10,0,50],['capital','Vốn',10,0,50]] },
    adas: { title: 'Tổng cầu và tổng cung', note: 'Mô hình tuyến tính minh họa. Tổng cung ngắn hạn giữ nguyên khi thay đổi chính sách.', fields: [['spending','Thay đổi chi tiêu công',0,-20,20],['tax','Thay đổi thuế',0,-20,20],['rate','Thay đổi lãi suất',0,-3,3]] }
  }[type];
  if (applied) return `<section class="lesson-simulation" id="lesson-simulation">
    <p class="eyebrow">Thử nghiệm</p><h2>${applied.title}</h2><p>${applied.note}</p>
    ${applied.fields.map(([key,label,value,min,max]) => `<label>${label} <strong id="applied-${key}-value">${value}</strong><input type="range" min="${min}" max="${max}" step="${key === 'rate' ? 0.5 : 1}" value="${value}" data-applied-field="${key}"></label>`).join('')}
    ${type === 'adas' ? `<svg class="lesson-adas-chart" viewBox="0 0 420 250" role="img" aria-label="Đồ thị tổng cầu và tổng cung ngắn hạn">
      <path d="M45 20 V210 H395" class="adas-axis"/>
      <path id="adas-reference" class="adas-reference"/><path id="adas-demand" class="adas-demand"/><path id="adas-supply" class="adas-supply"/>
      <circle id="adas-point" r="6" class="adas-point"/><text x="8" y="18">P</text><text x="390" y="232">Y</text>
    </svg><p>AD là tổng cầu, AS là tổng cung ngắn hạn. Nét đứt là tổng cầu ban đầu.</p>` : ''}
    <p id="applied-result" aria-live="polite"></p><button class="button button-ghost" type="button" id="applied-reset">Đặt lại</button>
  </section>`;
  if (type === 'policy') return `<section class="lesson-simulation" id="lesson-simulation">
    <p class="eyebrow">Mô phỏng chính sách</p><h2>Can thiệp thị trường</h2>
    <p>Qd = 100 − 2P; Qs = 20 + 2P. Cân bằng ban đầu P* = 20, Q* = 60.</p>
    <label>Chính sách<select id="lesson-policy-type" class="select-field"><option value="tax">Thuế</option><option value="subsidy">Trợ cấp</option><option value="ceiling">Giá trần</option><option value="floor">Giá sàn</option></select></label>
    <label>Mức chính sách <strong id="lesson-policy-value">10</strong><input id="lesson-policy-range" type="range" min="0" max="40" value="10"></label>
    <p id="lesson-policy-result" aria-live="polite"></p>
    <button class="button button-ghost" id="lesson-policy-reset" type="button">Đặt lại</button>
    <a class="text-link" href="student-market-sim.html">Mở đồ thị chính sách →</a>
  </section>`;
  if (type === 'elasticity') return `<section class="lesson-simulation" id="lesson-simulation">
    <p class="eyebrow">Mô phỏng độ co giãn</p><h2>Độ co giãn tại một điểm</h2>
    <p>Với Qd = 100 − 2P và Qs = 20 + 2P, độ co giãn cầu theo giá có trị tuyệt đối 2P/Qd.</p>
    <label>Giá P <strong id="lesson-elastic-price">20</strong><input id="lesson-elastic-range" type="range" min="0" max="49" value="20"></label>
    <p id="lesson-elastic-result" aria-live="polite"></p>
    <button class="button button-ghost" id="lesson-elastic-reset" type="button">Đặt lại</button>
    <a class="text-link" href="student-graph.html">Mở phòng cung cầu →</a>
  </section>`;
  return '';
}

function setupAppliedSimulation(type) {
  const inputs = [...document.querySelectorAll('[data-applied-field]')];
  const initial = inputs.map(input => input.value);
  const format = n => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  const update = () => {
    const values = Object.fromEntries(inputs.map(input => {
      document.querySelector('#applied-' + input.dataset.appliedField + '-value').textContent = input.value;
      return [input.dataset.appliedField, Number(input.value)];
    }));
    let message;
    if (type === 'consumer') {
      const r = consumerDecision(values.budget, values.a, values.b);
      message = `Chi tiêu ${format(r.spent)}, ngân sách còn ${format(r.remaining)}. ${r.feasible ? 'Phương án khả thi.' : 'Vượt ngân sách, hãy giảm lượng mua.'} Hữu dụng minh họa ${format(r.utility)}.`;
    } else if (type === 'production') {
      const r = productionDecision(values.labor, values.capital);
      message = `Sản lượng ${format(r.output)}, chi phí ${format(r.cost)}. Chi phí bình quân ${r.averageCost === null ? 'chưa xác định' : format(r.averageCost)}.`;
    } else {
      const r = policyEconomy(values.spending, values.tax, values.rate);
      message = `GDP ${format(r.gdp)}, mức giá ${format(r.priceLevel)} so với mức gốc 100. Lạm phát và thất nghiệp trong phòng chính sách là các chỉ số minh họa.`;
      const x = y => 45 + (y - 900) / 200 * 350;
      const y = p => 210 - (p - 50) / 100 * 190;
      document.querySelector('#adas-reference').setAttribute('d', `M${x(900)} ${y(150)} L${x(1100)} ${y(50)}`);
      document.querySelector('#adas-demand').setAttribute('d', `M${x(900)} ${y(150 + r.adShift)} L${x(1100)} ${y(50 + r.adShift)}`);
      document.querySelector('#adas-supply').setAttribute('d', `M${x(900)} ${y(50)} L${x(1100)} ${y(150)}`);
      document.querySelector('#adas-point').setAttribute('cx', x(r.gdp));
      document.querySelector('#adas-point').setAttribute('cy', y(r.priceLevel));
    }
    document.querySelector('#applied-result').textContent = message;
  };
  inputs.forEach(input => input.addEventListener('input', update));
  document.querySelector('#applied-reset').addEventListener('click', () => { inputs.forEach((input, i) => { input.value = initial[i]; }); update(); });
  update();
}

function setupMicroSimulation(type) {
  const text = (id, value) => { document.querySelector(id).textContent = normalizeText(String(value)); };
  const format = n => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  if (type === 'policy') {
    const select = document.querySelector('#lesson-policy-type');
    const range = document.querySelector('#lesson-policy-range');
    const update = () => {
      range.max = ['ceiling', 'floor'].includes(select.value) ? '50' : '40';
      const result = calculatePolicyScenario(select.value, Number(range.value));
      text('#lesson-policy-value', result.policy);
      text('#lesson-policy-result', `Giá mua ${format(result.buyerPrice)}, giá bán ${format(result.sellerPrice)}, lượng giao dịch ${format(result.quantity)}. ${result.gap > 0 ? 'Thiếu hụt ' + format(result.gap) : result.gap < 0 ? 'Dư thừa ' + format(-result.gap) : 'Không có chênh lệch cung cầu tại giá giao dịch.'}`);
    };
    select.addEventListener('change', update); range.addEventListener('input', update);
    document.querySelector('#lesson-policy-reset').addEventListener('click', () => { select.value = 'tax'; range.value = 10; update(); });
    update();
  } else {
    const range = document.querySelector('#lesson-elastic-range');
    const update = () => {
      const price = Number(range.value), demand = 100 - 2 * price, supply = 20 + 2 * price;
      const elasticity = 2 * price / demand;
      text('#lesson-elastic-price', price);
      const classification = Math.abs(elasticity - 1) < 1e-9 ? 'Co giãn đơn vị.' : elasticity > 1 ? 'Cầu co giãn.' : 'Cầu kém co giãn.';
      text('#lesson-elastic-result', `Qd = ${format(demand)}, Qs = ${format(supply)}. |Ed| = ${format(elasticity)}. ${classification} Doanh thu theo đường cầu = P × Qd = ${format(price * demand)}.`);
    };
    range.addEventListener('input', update);
    document.querySelector('#lesson-elastic-reset').addEventListener('click', () => { range.value = 20; update(); });
    update();
  }
}

export function macroSimulationMarkup(type) {
  const model = macroModels[type];
  if (!model) return '';
  return `<section class="lesson-simulation" id="lesson-simulation">
    <p class="eyebrow">Mô phỏng vĩ mô</p><h2>${model.title}</h2>
    <p>${model.formula}</p><p>Số liệu minh họa. Dùng cùng đơn vị cho các giá trị cùng loại.</p>
    ${model.fields.map(([key, label, value]) => `<label class="studio-field">${label}<input type="number" class="select-field" min="0" step="any" data-macro-field="${key}" value="${value}"></label>`).join('')}
    <svg id="macro-lesson-chart" class="lesson-adas-chart" role="img" aria-label="So sánh giá trị ban đầu và hiện tại"></svg>
    <p>Nét xám là giá trị ban đầu, nét xanh là giá trị hiện tại.</p>
    <p id="macro-lesson-result" aria-live="polite"></p>
    <button type="button" class="button button-ghost" id="macro-lesson-reset">Đặt lại</button>
    <button type="button" class="button button-ghost" id="macro-lesson-example">Thử tình huống mẫu</button>
  </section>`;
}

function setupMacroSimulation(type) {
  const model = macroModels[type];
  const inputs = [...document.querySelectorAll('[data-macro-field]')];
  const output = document.querySelector('#macro-lesson-result');
  const update = () => {
    const values = Object.fromEntries(inputs.map(input => [input.dataset.macroField, Number(input.value)]));
    try {
      const result = type === 'gdp'
        ? calculateGdp({ consumption: values.consumption, investment: values.investment, governmentSpending: values.government, exports: values.exports, imports: values.imports })
        : type === 'inflation' ? calculateInflation({ currentCpi: values.current, previousCpi: values.previous })
          : calculateUnemploymentRate(values);
      output.textContent = `${model.title} = ${result.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}${type === 'gdp' ? '' : '%'}`;
      const chart = document.querySelector('#macro-lesson-chart');
      const maximum = Math.max(1, ...model.fields.flatMap(([key, , initial]) => [initial, values[key]]));
      const height = model.fields.length * 48 + 10;
      chart.setAttribute('viewBox', `0 0 500 ${height}`);
      chart.innerHTML = model.fields.map(([key, label, initial], index) => {
        const y = index * 48 + 8;
        return `<text x="4" y="${y + 15}">${label}</text>
          <rect x="180" y="${y}" width="${initial / maximum * 300}" height="12" fill="#9ca3af"/>
          <rect x="180" y="${y + 16}" width="${values[key] / maximum * 300}" height="12" fill="#2563eb"/>`;
      }).join('');
    } catch (error) {
      output.textContent = normalizeText(error.message);
      document.querySelector('#macro-lesson-chart').innerHTML = '';
    }
  };
  inputs.forEach(input => input.addEventListener('input', update));
  document.querySelector('#macro-lesson-reset').addEventListener('click', () => {
    inputs.forEach(input => { input.value = model.fields.find(([key]) => key === input.dataset.macroField)[2]; });
    update();
  });
  document.querySelector('#macro-lesson-example').addEventListener('click', () => {
    inputs.forEach((input, index) => { input.value = macroExamples[type][index]; });
    update();
  });
  update();
}

export function setupLessonJourney(lesson, { getProgress, saveProgress }) {
  const simulation = document.querySelector('#lesson-simulation');
  const slider = document.querySelector('#lesson-price');
  const demandShift = document.querySelector('#lesson-demand-shift');
  const supplyShift = document.querySelector('#lesson-supply-shift');
  if (!simulation) return;

  const text = (selector, value) => { document.querySelector(selector).textContent = normalizeText(String(value)); };
  const prompt = prompts[lesson.id] || lesson.prediction;
  if (prompt) {
    const box = document.createElement('section');
    box.className = 'concept-note lesson-prediction';
    box.innerHTML = `<p class="eyebrow">Dự đoán</p><h2>Trước khi khám phá</h2>
      <fieldset class="studio-options"><legend>${prompt.question}</legend>
      ${prompt.options.map((option, index) => `<label><input type="radio" name="lesson-prediction" value="${index}"> ${option}</label>`).join('')}</fieldset>
      <button type="button" class="button button-ghost" id="check-lesson-prediction">Kiểm tra và mở mô phỏng</button>
      <p id="lesson-prediction-feedback" aria-live="polite"></p>`;
    simulation.before(box);
    simulation.hidden = true;
    box.querySelector('button').addEventListener('click', () => {
      const selected = box.querySelector('input:checked');
      if (!selected) { text('#lesson-prediction-feedback', 'Hãy chọn một dự đoán.'); return; }
      const index = Number(selected.value);
      text('#lesson-prediction-feedback', prompt.reasons[index]);
      const prior = getProgress() || {};
      saveProgress(prior.state || 'in-progress', { ...prior, lastPredictionCorrect: index === prompt.answer, lastStudiedAt: new Date().toISOString() });
      simulation.hidden = false;
    });
  }

  if (extendedModels[lesson.simulation]) {
    setupExtendedSimulation(lesson.simulation);
    setupLessonReview(lesson, getProgress, saveProgress, text);
    return;
  }
  if (macroModels[lesson.simulation]) {
    setupMacroSimulation(lesson.simulation);
    setupLessonReview(lesson, getProgress, saveProgress, text);
    return;
  }
  if (['consumer', 'production', 'adas'].includes(lesson.simulation)) {
    setupAppliedSimulation(lesson.simulation);
    setupLessonReview(lesson, getProgress, saveProgress, text);
    return;
  }
  if (['policy', 'elasticity'].includes(lesson.simulation)) {
    setupMicroSimulation(lesson.simulation);
    setupLessonReview(lesson, getProgress, saveProgress, text);
    return;
  }
  if (!slider || !demandShift || !supplyShift) return;

  const update = () => {
    const price = Number(slider.value), demandOffset = Number(demandShift.value), supplyOffset = Number(supplyShift.value);
    const result = calculateMarket({ demandIntercept: 100 + demandOffset, supplyIntercept: 20 + supplyOffset, price });
    text('#lesson-price-output', price);
    text('#lesson-demand-output', demandOffset);
    text('#lesson-supply-output', supplyOffset);
    text('#lesson-qd', Math.round(result.quantityDemanded));
    text('#lesson-qs', Math.round(result.quantitySupplied));
    text('#lesson-market-state', { shortage: 'Thiếu hụt', surplus: 'Dư thừa', equilibrium: 'Cân bằng' }[result.state]);
    text('#lesson-sim-explanation', result.shortage
      ? `Ở P = ${price}, lượng cầu vượt lượng cung ${result.shortage} đơn vị.`
      : result.surplus ? `Ở P = ${price}, lượng cung vượt lượng cầu ${result.surplus} đơn vị.`
        : 'Ở mức giá này, lượng dự định mua bằng lượng dự định bán.');
    const x = q => 55 + q / 140 * 330;
    const y = p => 180 - p / 40 * 150;
    document.querySelector('#market-demand-line').setAttribute('d', `M${x(100 + demandOffset)} ${y(0)} L${x(20 + demandOffset)} ${y(40)}`);
    document.querySelector('#market-supply-line').setAttribute('d', `M${x(20 + supplyOffset)} ${y(0)} L${x(100 + supplyOffset)} ${y(40)}`);
    const equilibriumPrice = (80 + demandOffset - supplyOffset) / 4;
    const equilibriumQuantity = 100 + demandOffset - 2 * equilibriumPrice;
    const point = document.querySelector('#market-equilibrium-point');
    point.setAttribute('cx', x(equilibriumQuantity));
    point.setAttribute('cy', y(equilibriumPrice));
    text('#lesson-equilibrium-summary', `Cân bằng P* = ${equilibriumPrice.toFixed(1)}, Q* = ${equilibriumQuantity.toFixed(1)}.`);
  };
  const summary = document.createElement('p');
  summary.id = 'lesson-equilibrium-summary';
  summary.className = 'simulation-assumption';
  simulation.querySelector('.lesson-sim-results').after(summary);
  [slider, demandShift, supplyShift].forEach(input => input.addEventListener('input', update));
  document.querySelector('#lesson-sim-reset').addEventListener('click', () => {
    slider.value = 20; demandShift.value = 0; supplyShift.value = 0; update();
  });
  update();
  setupLessonReview(lesson, getProgress, saveProgress, text);
}

function setupLessonReview(lesson, getProgress, saveProgress, text) {
  document.querySelector('#check-lesson-answer').addEventListener('click', () => {
    const selected = document.querySelector('input[name="lesson-answer"]:checked');
    if (!selected) { text('#lesson-quiz-feedback', 'Hãy chọn một đáp án.'); return; }
    const correct = Number(selected.value) === lesson.correct;
    text('#lesson-quiz-feedback', correct ? 'Chính xác. ' + lesson.solution : 'Chưa đúng. Hãy xem lại phần giải thích rồi thử lại.');
    const prior = getProgress() || {};
    saveProgress(prior.state || 'in-progress', { ...prior, lastScore: correct ? 100 : 0, lastStudiedAt: new Date().toISOString() });
  });
  document.querySelector('#complete-lesson').addEventListener('click', () => {
    const prior = getProgress() || {};
    saveProgress('completed', { ...prior, completedAt: prior.completedAt || new Date().toISOString() });
    text('#complete-lesson', 'Đã hoàn thành ✓');
  });
  const exercise = document.querySelector('#exercise');
  exercise?.insertAdjacentHTML('beforeend', '<p><a class="text-link" href="student-exercise.html">Luyện tập thêm →</a> · <a class="text-link" href="student-studio.html#cases">Xem tình huống đời sống →</a></p>');
}
