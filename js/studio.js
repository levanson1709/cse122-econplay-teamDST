import { getData, saveData, normalizeText } from './storage.js';
import { getCurrentUser } from './auth.js';
import { marketRounds, playMarket, businessDecision, consumerDecision, productionDecision, policyEconomy, policyScenarios, labMarket } from './studio-models.js';
import { calculateInflation, calculateUnemploymentRate } from './learning-calculations.js';
import { caseLibrary } from './case-library.js';
import { stories, compareStory } from './story-data.js';
import { knowledgeNodes, relatedKnowledge, findKnowledge } from './knowledge-map.js';
import { learningSummary } from './learning-recommendations.js';
import { challenges, checkPrediction, formatDiscoveryValue } from './discovery.js';
import { mountEconomyScene } from './iso-scene.js';

const activities = [
  ['lab', 'Phòng thí nghiệm'],
  ['cases', 'Tình huống đời sống'], ['predict', 'Dự đoán và khám phá'],
  ['market', 'Trò chơi thị trường'], ['role', 'Nhập vai kinh tế'],
  ['data', 'Kể chuyện bằng dữ liệu'], ['map', 'Bản đồ kiến thức'],
  ['progress', 'Lộ trình cá nhân'], ['policy', 'Chính sách vĩ mô'], ['tutor', 'Trợ giảng quy tắc']
];

const fmt = value => Number(value).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const esc = value => normalizeText(String(value)).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

function recordActivity(topic, correct) {
  const user = getCurrentUser();
  if (!user) return;
  const records = getData('studioProgress', []);
  saveData('studioProgress', [...records, { userId: user.id, topic, correct, at: new Date().toISOString() }]);
}

export function setupStudio() {
  const nav = document.querySelector('#studio-nav');
  const content = document.querySelector('#studio-content');
  if (!nav || !content) return;
  let current = 'cases', caseIndex = 0, caseCategory = 'Tất cả', predictionIndex = 0, round = 0, marketRole = 'seller', role = 'business', story = 0, concept = 0;
  let marketResults = [];
  let answered = false;
  const heading = (title, description) => `<h2>${title}</h2><p class="studio-description">${description}</p>`;
  const field = (id, label, value, min, max, step = 1) => `<label class="studio-field" for="${id}">${label}<input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"><output for="${id}">${value}</output></label>`;
  const value = id => Number(content.querySelector('#' + id).value);
  const result = html => { content.querySelector('#studio-result').innerHTML = html; };
  const cards = items => `<div class="studio-metrics">${items.map(([label, val]) => `<div><span>${esc(label)}</span><strong>${esc(val)}</strong></div>`).join('')}</div>`;
  const select = (id, label, options, selected) => `<label class="studio-field" for="${id}">${label}<select id="${id}" class="select-field">${options.map((o, i) => `<option value="${i}" ${i === selected ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
  const bindRanges = update => {
    content.querySelectorAll('input[type=range]').forEach(input => input.addEventListener('input', () => {
      input.nextElementSibling.textContent = input.value;
      update();
    }));
    update();
  };
  const renderLab = () => {
    content.innerHTML = heading('Phòng thí nghiệm cung cầu', 'Thay đổi thu nhập, giá hàng liên quan và chi phí đầu vào. Các hệ số dùng để minh họa.') +
      '<label class="studio-field">Quan hệ hàng hóa<select id="lab-relation" class="select-field"><option value="substitute">Thay thế</option><option value="complement">Bổ sung</option></select></label>' +
      '<div id="lab-scene"></div>' + field('lab-income', 'Thay đổi thu nhập', 0, -20, 20) +
      field('lab-related', 'Thay đổi giá hàng liên quan', 0, -20, 20) +
      field('lab-cost', 'Thay đổi chi phí đầu vào', 0, -10, 10) +
      '<button type="button" class="button button-ghost" id="lab-reset">Đặt lại</button><div id="studio-result"></div>' +
      '<p class="simulation-assumption">Qd = 100 + 0,5Δthu nhập ± 0,4Δgiá liên quan − 2P. Qs = 20 − Δchi phí + 2P. Thu nhập tác động như với hàng hóa thông thường.</p>' +
      '<p><a class="text-link" href="student-market-sim.html">Thử thuế, trợ cấp và kiểm soát giá →</a></p>';
    const scene = mountEconomyScene(content.querySelector('#lab-scene'));
    const update = () => {
      const r = labMarket(value('lab-income'), value('lab-related'), value('lab-cost'), content.querySelector('#lab-relation').value);
      scene.update({ price: fmt(r.price), quantity: fmt(r.quantity), supply: fmt(r.quantity), demand: fmt(r.quantity) });
      const x = q => 45 + q / 140 * 410, y = p => 235 - p / 60 * 205;
      const line = (a, b, color) => `<path d="${a}" stroke="${color}" stroke-width="3" fill="none" ${b ? 'stroke-dasharray="5 5"' : ''}/>`;
      const demand = a => `M${x(a)} ${y(0)} L${x(a - 120)} ${y(60)}`;
      const supply = c => `M${x(c)} ${y(0)} L${x(c + 120)} ${y(60)}`;
      result(`<svg class="studio-chart" viewBox="0 0 500 275" role="img" aria-label="Cân bằng giá ${fmt(r.price)}, lượng ${fmt(r.quantity)}">
        <defs><clipPath id="lab-clip"><rect x="45" y="30" width="410" height="205"/></clipPath></defs>
        <path class="studio-axis" d="M45 30 V235 H455"/>
        <g clip-path="url(#lab-clip)">${line(demand(100), true, '#2563eb')}${line(supply(20), true, '#ea580c')}
        ${line(demand(r.demandIntercept), false, '#2563eb')}${line(supply(r.supplyIntercept), false, '#ea580c')}
        <circle cx="${x(r.quantity)}" cy="${y(r.price)}" r="6" class="studio-point"/></g>
        <text x="45" y="20">Giá</text><text x="408" y="260">Lượng</text></svg>
        <p>Đường xanh là cầu, đường cam là cung. Nét đứt là trạng thái ban đầu.</p>` +
        cards([['Giá cân bằng', fmt(r.price)], ['Lượng cân bằng', fmt(r.quantity)]]) +
        '<p>Giá cân bằng giải từ Qd = Qs. So sánh vị trí các đường với trạng thái ban đầu.</p>');
    };
    bindRanges(update);
    content.querySelector('#lab-relation').onchange = update;
    content.querySelector('#lab-reset').onclick = renderLab;
  };
  const renderCase = () => {
    const items = caseLibrary.filter(item => caseCategory === 'Tất cả' || item.categories.includes(caseCategory));
    const index = caseIndex;
    const item = items[index];
    content.innerHTML = heading('Tình huống đời sống', 'Chọn tình huống, dự đoán và đọc giải thích sau khi trả lời.') +
      `<label class="studio-field">Lọc theo chủ đề<select id="case-category" class="select-field">
        ${['Tất cả', 'Vi mô', 'Vĩ mô', 'Thị trường', 'Doanh nghiệp', 'Người tiêu dùng', 'Chính sách'].map(category =>
          `<option ${category === caseCategory ? 'selected' : ''}>${category}</option>`).join('')}</select></label>` +
      select('case-select', 'Tình huống', items.map(c => c.title), index) +
      `<h3>${item.title}</h3><p>${item.context}</p><fieldset class="studio-options"><legend>${item.question}</legend>${item.options.map((option, i) => `<label><input type="radio" name="case-answer" value="${i}"> ${option}</label>`).join('')}</fieldset><button class="button button-primary" id="case-check">Kiểm tra dự đoán</button><button class="button button-ghost" id="case-retry">Thử lại</button><div id="studio-result"></div>`;
    answered = false;
    const category = content.querySelector('#case-category');
    if (category) category.onchange = event => { caseCategory = event.target.value; caseIndex = 0; renderCase(); };
    content.querySelector('#case-select').onchange = event => {
      caseIndex = Number(event.target.value);
      renderCase();
    };
    content.querySelector('#case-retry').onclick = renderCase;
    content.querySelector('#case-check').onclick = () => {
      const selected = content.querySelector('input[name="case-answer"]:checked');
      if (!selected) { result('<p>Hãy chọn một đáp án.</p>'); return; }
      const index = Number(selected.value), correct = index === item.answer;
      if (!answered) { recordActivity(item.topic || item.categories[0], correct); answered = true; }
      const comparison = item.compare ? `<h3>Kết quả mô hình minh họa</h3><p>${item.formula}</p>
        <table class="data-table"><thead><tr><th>Chỉ số</th><th>Trước</th><th>Sau</th><th>Đơn vị</th></tr></thead>
        <tbody>${item.compare().map(m => `<tr><th scope="row">${m.label}</th><td>${fmt(m.before)}</td><td>${fmt(m.after)}</td><td>${m.unit}</td></tr>`).join('')}</tbody></table>
        <p>${item.lesson}</p>` : '';
      result(`<div class="concept-note"><strong>${correct ? 'Chính xác' : 'Chưa chính xác'}</strong><p>${item.reasons[index]}</p><p>${item.reasons[item.answer]}</p>
        ${comparison}${item.categories.includes('Thị trường') ? '<div class="case-illustration"></div>' : ''}<a class="text-link" href="${item.link}">Khám phá mô hình →</a></div>`);
      const metrics = item.compare();
      const illustration = content.querySelector('.case-illustration');
      if (illustration) mountEconomyScene(illustration, {
        price: metrics.find(m => m.label === 'Giá cân bằng')?.after,
        quantity: metrics.find(m => m.label === 'Lượng cân bằng' || m.label === 'Lượng bán')?.after,
        inventory: metrics.find(m => m.label === 'Tồn kho')?.after
      });
    };
  };
  let predictionLevel = 'Tất cả';
  const renderPredict = () => {
    const items = challenges.filter(item => predictionLevel === 'Tất cả' || item.level === predictionLevel);
    const item = items[predictionIndex];
    content.innerHTML = heading('Dự đoán và khám phá', 'Dự đoán trước, sau đó thay đổi biến để kiểm tra mô hình.') +
      `<label class="studio-field">Mức độ<select id="predict-level" class="select-field">
        ${['Tất cả', 'Cơ bản', 'Nâng cao'].map(level => `<option ${level === predictionLevel ? 'selected' : ''}>${level}</option>`).join('')}</select></label>` +
      select('predict-select', 'Câu hỏi', items.map(c => c.title), predictionIndex) +
      `<p class="eyebrow">${item.level}</p>
      ${item.topic === 'Cung cầu' ? '<div id="prediction-scene"></div>' :
        `<div class="prediction-timeline"><span>Trạng thái ban đầu</span><b aria-hidden="true">→</b><span>${item.input} · ${item.initial}</span></div>`}
      <form id="predict-form"><fieldset class="studio-options"><legend>${item.question}</legend>
        ${item.mode === 'direction'
          ? ['Tăng', 'Giảm', 'Không đổi'].map((option, i) => `<label><input type="radio" name="prediction" value="${i}" required> ${option}</label>`).join('')
          : '<label>Nhập kết quả <input name="prediction" type="number" step="any" required></label>'}
        </fieldset><button type="submit" class="button button-primary">Kiểm tra dự đoán</button></form>
      <div id="prediction-result" aria-live="polite"></div>`;
    const predictionScene = content.querySelector('#prediction-scene');
    if (predictionScene) mountEconomyScene(predictionScene);
    content.querySelector('#predict-level').onchange = event => { predictionLevel = event.target.value; predictionIndex = 0; renderPredict(); };
    content.querySelector('#predict-select').onchange = event => { predictionIndex = Number(event.target.value); renderPredict(); };
    content.querySelector('#predict-form').onsubmit = event => {
      event.preventDefault();
      const answer = new FormData(event.currentTarget).get('prediction');
      const check = checkPrediction(item, answer);
      if (!check.valid) return;
      recordActivity(item.topic, check.correct);
      event.currentTarget.querySelector('button').disabled = true;
      const expected = item.mode === 'direction' ? ['Tăng', 'Giảm', 'Không đổi'][check.expected] : formatDiscoveryValue(check.expected);
      const target = content.querySelector('#prediction-result');
      target.innerHTML = `<div class="concept-note"><strong>${check.correct ? 'Chính xác' : 'Chưa chính xác'}</strong>
        <p>Đáp án mô hình ${expected}. Giá trị trước ${formatDiscoveryValue(check.before)}, sau ${formatDiscoveryValue(check.after)}.</p>
        <p>${item.evaluate(item.initial).explanation}</p></div>
        ${field('predict-variable', item.input, item.initial, item.min, item.max, item.step || 1)}
        <div id="prediction-metrics"></div><button type="button" class="button button-ghost" id="predict-reset">Đặt lại biến</button>
        <button type="button" class="button button-ghost" id="predict-retry">Làm lại câu hỏi</button>
        <p><a class="text-link" href="${item.link}">Mở nội dung liên quan →</a></p>`;
      const slider = target.querySelector('#predict-variable');
      const update = () => {
        slider.nextElementSibling.textContent = slider.value;
        const r = item.evaluate(Number(slider.value));
        target.querySelector('#prediction-metrics').innerHTML = cards(r.metrics.map(([label, value]) => [label, formatDiscoveryValue(value)])) +
          `<p>${r.explanation}</p>`;
      };
      slider.oninput = update;
      target.querySelector('#predict-reset').onclick = () => { slider.value = item.initial; update(); };
      target.querySelector('#predict-retry').onclick = renderPredict;
      update();
    };
  };
  const renderMarket = () => {
    const market = marketRounds[round % marketRounds.length];
    content.innerHTML = heading('Trò chơi thị trường', 'Lệnh mua và bán minh họa được xếp theo giá. Các lệnh khớp giao dịch ở một mức giá chung.') +
      `<p class="eyebrow">Vòng ${round + 1} / ${marketRounds.length} · ${market.name}</p><p>${market.note}</p>
      <label class="studio-field">Vai trò<select id="market-role" class="select-field">
        <option value="seller" ${marketRole === 'seller' ? 'selected' : ''}>Người bán</option>
        <option value="buyer" ${marketRole === 'buyer' ? 'selected' : ''}>Người mua</option></select></label>
      <p>Giá mua cao nhất của đối tác ${market.willingness}, chi phí của bạn ${market.cost} mỗi đơn vị.
        Ngân sách ${market.budget}, lượng hàng tối đa ${market.stock}. Thuế mỗi đơn vị ${market.tax || 0}.</p>` +
      '<div id="market-scene"></div>' + field('market-price', marketRole === 'buyer' ? 'Giá mua tối đa' : 'Giá bán tối thiểu trước thuế', 20, 0, 50) + field('market-units', 'Số lượng đề nghị', 10, 0, market.stock) +
      `<button class="button button-primary" id="market-trade">Thực hiện giao dịch</button>
      <button class="button button-ghost" id="market-next" disabled>${round === marketRounds.length - 1 ? 'Xem tổng kết' : 'Vòng tiếp theo'}</button><div id="studio-result"></div>`;
    content.querySelector('#market-role').onchange = event => { marketRole = event.target.value; renderMarket(); };
    content.querySelectorAll('input[type=range]').forEach(input => input.oninput = () => { input.nextElementSibling.textContent = input.value; });
      const scene = mountEconomyScene(content.querySelector('#market-scene'), { supply: market.stock, inventory: market.stock });
    const showTrade = resultData => {
      scene.update({ price: resultData.marketPrice === null ? '—' : fmt(resultData.marketPrice), quantity: resultData.quantity,
        supply: resultData.supplyOrders, demand: resultData.demandOrders });
      const roleMetrics = resultData.role === 'seller'
        ? [['Doanh thu sau thuế', fmt(resultData.revenue)], ['Chi phí', fmt(resultData.cost)], ['Thuế đã nộp', fmt(resultData.taxPaid)], ['Lợi nhuận', fmt(resultData.profit)], ['Hàng còn lại', resultData.remaining]]
        : [['Chi tiêu', fmt(resultData.spending)], ['Ngân sách còn', fmt(resultData.unspent)], ['Giá trị tối đa mỗi đơn vị', market.willingness]];
      result(cards([['Giá thị trường', resultData.marketPrice === null ? '—' : fmt(resultData.marketPrice)],
        ['Lệnh mua', resultData.demandOrders], ['Lệnh bán', resultData.supplyOrders], ['Giao dịch toàn thị trường', resultData.trades],
        ['Lượng của bạn', resultData.quantity], ...roleMetrics]) +
        `<p class="concept-note">${resultData.quantity ? 'Lệnh của bạn được khớp theo thứ tự giá.' : 'Lệnh của bạn chưa được khớp. Hãy xét giá và thứ tự ưu tiên của các lệnh khác.'}
        Giá chung nằm trong khoảng chấp nhận của các lệnh đã khớp.</p>`);
      content.querySelectorAll('input[type=range], #market-role').forEach(input => { input.disabled = true; });
      content.querySelector('#market-trade').disabled = true;
      content.querySelector('#market-next').disabled = false;
    };
    content.querySelector('#market-trade').onclick = () => {
      if (marketResults[round]) return;
      const resultData = playMarket(round, content.querySelector('#market-role').value, value('market-price'), value('market-units'));
      marketResults[round] = resultData;
      const user = getCurrentUser();
      if (user) {
        const games = getData('studioGames', []);
        saveData('studioGames', [...games, { userId: user.id, round, role: resultData.role, price: resultData.price,
          quantity: resultData.quantity, marketPrice: resultData.marketPrice, profit: resultData.profit, spent: resultData.spending, at: new Date().toISOString() }]);
      }
      showTrade(resultData);
    };
    if (marketResults[round]) showTrade(marketResults[round]);
    content.querySelector('#market-next').onclick = () => {
      if (round < marketRounds.length - 1) { round += 1; renderMarket(); return; }
      content.innerHTML = heading('Tổng kết thị trường', 'Kết quả các vòng vừa chơi.') +
        `<table class="data-table"><thead><tr><th>Vòng</th><th>Giá</th><th>Lượng của bạn</th><th>Vai trò</th></tr></thead>
        <tbody>${marketResults.map((r, i) => `<tr><td>${i + 1}</td><td>${r.marketPrice === null ? '—' : fmt(r.marketPrice)}</td>
          <td>${r.quantity}</td><td>${r.role === 'seller' ? 'Người bán' : 'Người mua'}</td></tr>`).join('')}</tbody></table>
        <button class="button button-primary" id="market-restart">Chơi lại</button>`;
      content.querySelector('#market-restart').onclick = () => { round = 0; marketResults = []; renderMarket(); };
    };
  };
  const renderRole = () => {
    const fields = {
      business: field('price', 'Giá bán', 30, 1, 100) + field('quantity', 'Sản lượng sản xuất', 30, 0, 100) + field('employees', 'Số nhân viên', 10, 0, 20) + field('unit-cost', 'Chi phí mỗi đơn vị', 12, 0, 100) + field('fixed', 'Chi phí cố định', 100, 0, 1000, 10) + field('promotion', 'Chi phí khuyến mãi', 0, 0, 500, 10),
      consumer: field('budget', 'Ngân sách', 100, 0, 1000, 10) + field('goods-a', 'Hàng A (giá 10)', 4, 0, 50) + field('goods-b', 'Hàng B (giá 15)', 3, 0, 50),
      producer: field('labor', 'Lao động', 10, 0, 50) + field('capital', 'Vốn', 10, 0, 50),
      government: field('spending', 'Thay đổi chi tiêu công', 0, -20, 20) + field('tax', 'Thay đổi thuế', 0, -20, 20) + field('rate', 'Thay đổi lãi suất', 0, -3, 3, 0.5)
    };
    content.innerHTML = heading('Nhập vai kinh tế', 'Thử quyết định trong mô hình minh họa và quan sát sự đánh đổi.') +
      `<label class="studio-field">Vai trò<select id="role-select" class="select-field">${[['business','Chủ doanh nghiệp'],['consumer','Người tiêu dùng'],['producer','Nhà sản xuất'],['government','Chính phủ']].map(([key,label]) => `<option value="${key}" ${key === role ? 'selected' : ''}>${label}</option>`).join('')}</select></label>` + '<div id="role-scene"></div>' + fields[role] + '<div id="studio-result"></div>';
    const scene = mountEconomyScene(content.querySelector('#role-scene'));
    content.querySelector('#role-select').onchange = event => { role = event.target.value; renderRole(); };
    bindRanges(() => {
      if (role === 'business') {
        const r = businessDecision(value('price'), value('quantity'), value('unit-cost'), value('fixed'), value('promotion'), value('employees'));
        scene.update({ price: value('price'), supply: r.produced, quantity: r.sales, demand: r.sales });
        result(cards([['Sản xuất', r.produced], ['Bán được', r.sales], ['Tồn kho', r.inventory], ['Doanh thu', fmt(r.revenue)], ['Chi phí', fmt(r.cost)], ['Lợi nhuận', fmt(r.profit)], ['Hòa vốn nếu bán hết', r.breakEven ?? 'Không đạt'], ['Sản lượng tốt nhất tại giá này', r.optimalQuantity]]) + '<p>Mỗi nhân viên sản xuất tối đa 10 đơn vị. Cầu giả định bằng 100 trừ giá cộng căn bậc hai của chi phí khuyến mãi. Chi phí tính cho toàn bộ sản lượng.</p>');
      } else if (role === 'consumer') {
        const r = consumerDecision(value('budget'), value('goods-a'), value('goods-b'));
        scene.update({ price: '10 / 15', demand: value('goods-a') + value('goods-b'), quantity: r.feasible ? value('goods-a') + value('goods-b') : 0 });
        result(cards([['Chi tiêu', fmt(r.spent)], ['Còn lại', fmt(r.remaining)], ['Hữu dụng minh họa', fmt(r.utility)]]) + `<p>${r.feasible ? 'Phương án nằm trong ngân sách.' : 'Phương án vượt ngân sách. Hãy giảm lượng mua.'}</p>`);
      } else if (role === 'producer') {
        const r = productionDecision(value('labor'), value('capital'));
        scene.update({ supply: fmt(r.output), quantity: fmt(r.output) });
        result(cards([['Sản lượng', fmt(r.output)], ['Chi phí', fmt(r.cost)], ['Chi phí bình quân', r.averageCost === null ? '—' : fmt(r.averageCost)]]) + '<p>Mô hình Q = 10√(L × K), chi phí bằng 8L + 12K.</p>');
      } else renderPolicyResult();
    });
  };
  let policyScenario = 0, comparison = null;
  const renderPolicyResult = (scenario = {}) => {
    const r = policyEconomy(value('spending'), value('tax'), value('rate'), scenario);
    const x = y => 48 + (y - 900) / 200 * 420;
    const y = p => 245 - (p - 50) / 100 * 210;
    const chart = `<svg class="studio-chart" viewBox="0 0 500 285" role="img" aria-label="Tổng cung và tổng cầu tại GDP ${fmt(r.gdp)}">
      <defs><clipPath id="studio-plot-clip"><rect x="48" y="35" width="420" height="210"/></clipPath></defs>
      <path class="studio-axis" d="M48 35 V245 H468"/>
      <g clip-path="url(#studio-plot-clip)">
      <path class="studio-reference" d="M${x(900)} ${y(150)} L${x(1100)} ${y(50)}"/>
      <path class="studio-ad" d="M${x(900)} ${y(150 + r.adShift)} L${x(1100)} ${y(50 + r.adShift)}"/>
      <path class="studio-as" d="M${x(900)} ${y(50)} L${x(1100)} ${y(150)}"/>
      <circle cx="${x(1000)}" cy="${y(100)}" r="5" class="studio-base"><title>Cân bằng ban đầu</title></circle>
      <circle cx="${x(r.gdp)}" cy="${y(r.priceLevel)}" r="6" class="studio-point"><title>GDP ${fmt(r.gdp)}, mức giá ${fmt(r.priceLevel)}</title></circle></g>
      <text x="48" y="22">Mức giá (chỉ số)</text><text x="350" y="272">GDP thực</text>
      <text x="57" y="62">AD</text><text x="420" y="47">AS</text>
    </svg>`;
    result(cards([['GDP', fmt(r.gdp)], ['Thay đổi so với gốc', fmt(r.growth) + '%'], ['Lạm phát giả định', fmt(r.inflation) + '%'], ['Thất nghiệp giả định', fmt(r.unemployment) + '%']]) +
      chart + `<p>C = ${fmt(r.consumption)}, I = ${fmt(r.investment)}, G = ${fmt(r.government)}, X − M = ${fmt(r.netExports)}. GDP = C + I + G + (X − M).</p><p>Đường nét đứt là tổng cầu ban đầu. Mô hình giả định tổng cầu và tổng cung ngắn hạn tuyến tính, với mức giá ban đầu bằng 100. Hệ số phản ứng cố định chỉ dùng để học. Lạm phát và thất nghiệp là chỉ số minh họa theo chênh lệch GDP, không phải dự báo.</p>`);
  };
  const renderPolicy = () => {
    content.innerHTML = heading('Mô phỏng chính sách vĩ mô', 'So sánh với GDP ban đầu 1.000 trong mô hình giáo dục giản lược.') +
      `<label class="studio-field">Bối cảnh<select id="policy-scenario" class="select-field">${policyScenarios.map((s, i) => `<option value="${i}" ${i === policyScenario ? 'selected' : ''}>${s.title}</option>`).join('')}</select></label>` +
      `<p>${policyScenarios[policyScenario].description}</p>` +
      field('spending', 'Thay đổi chi tiêu công', policyScenarios[policyScenario].spending || 0, -20, 20) + field('tax', 'Thay đổi thuế', policyScenarios[policyScenario].tax || 0, -20, 20) +
      field('rate', 'Thay đổi lãi suất (điểm phần trăm)', policyScenarios[policyScenario].rate || 0, -3, 3, 0.5) +
      '<button class="button button-ghost" id="policy-reset">Đặt lại</button><button class="button button-ghost" id="policy-compare">Lưu phương án để so sánh</button><div id="studio-result"></div><p id="policy-comparison" aria-live="polite"></p>' +
      `<section class="macro-indicators"><h3>Đọc chỉ số vĩ mô</h3><p>Dùng số liệu minh họa cùng đơn vị giữa hai kỳ.</p>
      <div class="macro-fields">${[['gdp-old','GDP thực kỳ trước',1000],['gdp-new','GDP thực kỳ này',1050],['cpi-old','CPI kỳ trước',100],['cpi-new','CPI kỳ này',104],['unemployed','Số người thất nghiệp',50],['labor','Lực lượng lao động',1000]].map(([id, label, initial]) =>
        `<label class="studio-field">${label}<input type="number" min="0" step="any" id="${id}" value="${initial}" class="select-field"></label>`).join('')}</div><div id="macro-result" aria-live="polite"></div></section>`;
    const scenario = policyScenarios[policyScenario];
    const updateComparison = () => {
      const target = content.querySelector('#policy-comparison');
      if (!comparison) return;
      const current = policyEconomy(value('spending'), value('tax'), value('rate'), scenario);
      target.textContent = `So với phương án đã lưu, GDP chênh ${fmt(current.gdp - comparison.gdp)}, mức giá chênh ${fmt(current.priceLevel - comparison.priceLevel)}. Hãy cân nhắc đánh đổi giữa sản lượng và áp lực giá.`;
    };
    bindRanges(() => { renderPolicyResult(scenario); updateComparison(); });
    content.querySelector('#policy-scenario').onchange = event => { policyScenario = Number(event.target.value); renderPolicy(); };
    content.querySelector('#policy-reset').onclick = () => { policyScenario = 0; comparison = null; renderPolicy(); };
    content.querySelector('#policy-compare').onclick = () => {
      comparison = policyEconomy(value('spending'), value('tax'), value('rate'), scenario);
      updateComparison();
    };
    const indicators = () => {
      const target = content.querySelector('#macro-result');
      try {
        const old = value('gdp-old'), current = value('gdp-new');
        if (old <= 0 || current < 0) throw new RangeError('GDP kỳ trước phải lớn hơn 0 và GDP kỳ này không âm.');
        const growth = (current - old) / old * 100;
        const inflation = calculateInflation({ currentCpi: value('cpi-new'), previousCpi: value('cpi-old') });
        const unemployment = calculateUnemploymentRate({ unemployed: value('unemployed'), laborForce: value('labor') });
        target.innerHTML = cards([['Tăng trưởng GDP', fmt(growth) + '%'], ['Lạm phát', fmt(inflation) + '%'], ['Thất nghiệp', fmt(unemployment) + '%']]);
      } catch (error) { target.textContent = error.message; }
    };
    content.querySelectorAll('.macro-fields input').forEach(input => input.addEventListener('input', indicators));
    indicators();
  };
  let storyStart = 0, storyEnd = 5;
  const renderData = () => {
    const item = stories[story];
    content.innerHTML = heading('Kể chuyện bằng dữ liệu', 'Tất cả chuỗi dưới đây là dữ liệu minh họa theo tháng.') +
      select('story-select', 'Câu chuyện', stories.map(s => s.title), story) +
      `<p>${item.description}</p>
      <label class="studio-field">Từ tháng<select id="story-start" class="select-field"></select></label>
      <label class="studio-field">Đến tháng<select id="story-end" class="select-field"></select></label>
      <div id="studio-result"></div>`;
    const start = content.querySelector('#story-start'), end = content.querySelector('#story-end');
    const months = Array.from({ length: 6 }, (_, i) => `<option value="${i}">Tháng ${i + 1}</option>`).join('');
    start.innerHTML = end.innerHTML = months;
    start.value = storyStart;
    end.value = storyEnd;
    const update = () => {
      storyStart = Number(start.value);
      storyEnd = Number(end.value);
      if (storyStart > storyEnd) { result('<p>Tháng bắt đầu phải trước hoặc bằng tháng kết thúc.</p>'); return; }
      const series = compareStory(item, storyStart, storyEnd);
      const all = series.flatMap(s => s.index);
      const low = Math.floor(Math.min(...all) / 5) * 5 - 5;
      const high = Math.ceil(Math.max(...all) / 5) * 5 + 5;
      const x = i => 52 + i / Math.max(1, storyEnd - storyStart) * 390;
      const y = v => 220 - (v - low) / (high - low) * 180;
      const colors = ['#2563eb', '#c2410c'];
      const chart = `<svg class="studio-chart" viewBox="0 0 500 265" role="img" aria-label="Chỉ số hai chuỗi, tháng đầu bằng 100">
        <path class="studio-axis" d="M52 40 V220 H442"/>
        <text x="52" y="22">Chỉ số, tháng đầu = 100</text>
        ${[low, (low + high) / 2, high].map(v => `<text x="44" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join('')}
        ${series.map((s, j) => `<polyline points="${s.index.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="${colors[j]}" stroke-width="3"/>
          ${s.index.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${colors[j]}"><title>${s.name}: ${fmt(s.values[i])} ${s.unit}</title></circle>`).join('')}`).join('')}
        ${series[0].values.map((_, i) => `<text x="${x(i)}" y="245" text-anchor="middle">T${storyStart + i + 1}</text>`).join('')}
      </svg>`;
      const difference = series[0].change - series[1].change;
      const answer = Math.abs(difference) < 1e-8 ? 2 : difference > 0 ? 0 : 1;
      result(chart + `<p><span style="color:${colors[0]}">● ${series[0].name}</span> · <span style="color:${colors[1]}">● ${series[1].name}</span></p>
        <table class="data-table"><thead><tr><th>Tháng</th>${series.map(s => `<th>${s.name} (${s.unit})</th>`).join('')}</tr></thead>
        <tbody>${series[0].values.map((_, i) => `<tr><th scope="row">${storyStart + i + 1}</th>
          ${series.map(s => `<td>${fmt(s.values[i])}</td>`).join('')}</tr>`).join('')}</tbody></table>
        <fieldset class="studio-options"><legend>Chuỗi nào có mức thay đổi phần trăm lớn hơn?</legend>
          ${[series[0].name, series[1].name, 'Bằng nhau'].map((name, i) => `<label><input type="radio" name="story-answer" value="${i}"> ${name}</label>`).join('')}
        </fieldset><button type="button" class="button button-primary" id="story-check">Kiểm tra phân tích</button>
        <p id="story-feedback" aria-live="polite"></p>`);
      let checked = false;
      content.querySelector('#story-check').onclick = () => {
        const selected = content.querySelector('input[name="story-answer"]:checked');
        const feedback = content.querySelector('#story-feedback');
        if (!selected) { feedback.textContent = 'Hãy chọn một phương án.'; return; }
        const correct = Number(selected.value) === answer;
        if (!checked) { recordActivity(item.topic, correct); checked = true; }
        feedback.textContent = `${correct ? 'Chính xác.' : 'Chưa chính xác.'} ${series[0].name}: ${fmt(series[0].change)}%; ${series[1].name}: ${fmt(series[1].change)}%. 
          So sánh theo (giá trị cuối / giá trị đầu − 1) × 100. Biến động cùng lúc chưa chứng minh quan hệ nhân quả.`;
      };
    };
    start.onchange = end.onchange = update;
    content.querySelector('#story-select').onchange = event => { story = Number(event.target.value); renderData(); };
    update();
  };
  let mapZoom = 1;
  const renderMap = () => {
    const item = knowledgeNodes[concept];
    const related = relatedKnowledge(item.id);
    const user = getCurrentUser();
    const progress = getData('lessonProgress').filter(p => p.userId === user?.id);
    const completed = node => progress.some(p => p.lessonId === node.lessonId && p.state === 'completed');
    const next = related.find(link => !completed(link.node));
    content.innerHTML = heading('Bản đồ kiến thức', 'Chọn khái niệm để khám phá các mối liên hệ và bài học tương ứng.') +
      select('concept-select', 'Khái niệm', knowledgeNodes.map(node => node.title), concept) +
      `<div class="scene-toolbar">
        <button type="button" data-map-zoom="in">Phóng to</button>
        <button type="button" data-map-zoom="out">Thu nhỏ</button>
        <button type="button" data-map-zoom="reset">Đặt lại</button></div>
      <svg class="knowledge-visual" viewBox="0 0 500 320" aria-label="Liên kết khái niệm">
        <g transform="translate(250 160) scale(${mapZoom}) translate(-250 -160)">
          ${related.map((link, i) => {
            const angle = i * Math.PI * 2 / Math.max(1, related.length) - Math.PI / 2;
            const x = 250 + Math.cos(angle) * 155, y = 160 + Math.sin(angle) * 105;
            return `<line x1="250" y1="160" x2="${x}" y2="${y}" stroke="#779b96" stroke-width="2"/>
              <g data-concept="${link.node.id}" tabindex="0" role="button" aria-label="${link.node.title}">
                <rect x="${x-65}" y="${y-18}" width="130" height="36" rx="12" fill="#e0eee7" stroke="#537d72"/>
                <text x="${x}" y="${y+5}" text-anchor="middle">${link.node.title}</text></g>`;
          }).join('')}
          <rect x="180" y="140" width="140" height="40" rx="12" fill="#17365d"/>
          <text x="250" y="165" text-anchor="middle" fill="white">${item.title}</text>
        </g>
      </svg>` +
      `<div class="concept-note"><h3>${item.title}</h3><p>${item.definition}</p><p>Ví dụ. ${item.example}</p>
        <p>${completed(item) ? 'Đã hoàn thành bài liên quan' : 'Bài liên quan chưa hoàn thành'}</p>
        <a class="text-link" href="student-lesson.html?id=${item.lessonId}">Mở bài học →</a></div>
      <h3>Khái niệm liên quan</h3>
      ${related.map(link => `<article class="concept-note">
        <button type="button" class="button button-ghost" data-concept="${link.node.id}">${link.node.title}</button>
        <p>${link.explanation}</p></article>`).join('')}
      ${next ? `<p>Gợi ý tiếp theo. <a class="text-link" href="student-lesson.html?id=${next.node.lessonId}">${next.node.title} →</a></p>` : ''}`;
    content.querySelector('#concept-select').onchange = event => { concept = Number(event.target.value); renderMap(); };
    content.querySelectorAll('[data-map-zoom]').forEach(button => {
      button.onclick = () => {
        mapZoom = button.dataset.mapZoom === 'reset' ? 1 : Math.min(1.5, Math.max(0.65, mapZoom + (button.dataset.mapZoom === 'in' ? 0.2 : -0.2)));
        renderMap();
      };
    });
    content.querySelectorAll('[data-concept]').forEach(button => {
      button.onclick = () => { concept = knowledgeNodes.findIndex(node => node.id === button.dataset.concept); renderMap(); };
      if (button.tagName.toLowerCase() === 'g') button.onkeydown = event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); button.onclick(); }
      };
    });
  };
  const renderProgress = () => {
    const user = getCurrentUser();
    const mine = key => getData(key).filter(record => record.userId === user?.id);
    const lessons = mine('lessonProgress'), attempts = mine('studioProgress');
    const submissions = mine('submissions'), games = mine('studioGames');
    const summary = learningSummary({ lessons, attempts, submissions, games });
    const assessed = new Map(summary.topics.map(topic => [topic.node.id, topic]));
    content.innerHTML = heading('Lộ trình cá nhân', 'Tỷ lệ đúng dựa trên câu trả lời đã lưu. Việc mở bài hoặc chơi một vòng không được tính là năng lực.') +
      cards([['Bài học hoàn thành', summary.completed], ['Bài đã nộp', submissions.length],
        ['Câu dự đoán đã làm', attempts.length], ['Vòng thị trường', games.length]]) +
      `<h3>Bản đồ năng lực</h3><div class="table-scroll"><table class="data-table">
        <thead><tr><th>Chủ đề</th><th>Kết quả</th><th>Ôn tập</th></tr></thead>
        <tbody>${knowledgeNodes.map(node => {
          const score = assessed.get(node.id);
          return `<tr><th scope="row">${node.title}</th><td>${score ? score.percent + '% · ' + score.correct + '/' + score.total : 'Chưa đánh giá'}</td>
            <td><a class="text-link" href="student-lesson.html?id=${node.lessonId}">Mở bài →</a></td></tr>`;
        }).join('')}</tbody></table></div>
      <h3>Gợi ý tiếp theo</h3>
      ${summary.next ? `<div class="concept-note"><p>${summary.review.length ? 'Ưu tiên ôn chủ đề có tỷ lệ đúng thấp nhất.' : 'Tiếp tục với bài chưa hoàn thành.'}</p>
        <a class="text-link" href="student-lesson.html?id=${summary.next.lessonId}">Học ${summary.next.title} →</a></div>` : '<p>Hãy thử thêm bài tập vận dụng.</p>'}
      <h3>Hoạt động gần đây</h3>
      ${summary.history.length ? `<ul>${summary.history.map(item => `<li>${esc(item.title)} · ${new Date(item.at).toLocaleDateString('vi-VN')}</li>`).join('')}</ul>`
        : '<p>Chưa có hoạt động được lưu.</p>'}`;
  };
  const renderTutor = () => {
    content.innerHTML = heading('Trợ giảng theo quy tắc', 'Trợ giảng tìm nội dung trong bản đồ kiến thức bằng từ khóa. Chức năng này chưa kết nối dịch vụ AI.') +
      `<form id="tutor-form"><label class="studio-field">Câu hỏi của bạn
        <input id="tutor-question" class="select-field" required placeholder="Ví dụ. Vì sao lạm phát làm giảm sức mua?"></label>
        <button class="button button-primary" type="submit">Xem giải thích</button></form><div id="studio-result"></div>`;
    content.querySelector('#tutor-form').onsubmit = event => {
      event.preventDefault();
      const item = findKnowledge(content.querySelector('#tutor-question').value);
      if (!item) { result('<p>Chưa tìm thấy nội dung phù hợp. Hãy thử GDP, cung cầu, lạm phát hoặc lãi suất.</p>'); return; }
      const links = relatedKnowledge(item.id);
      result(`<article class="concept-note"><h3>${item.title}</h3><p>${item.definition}</p>
        <p>Ví dụ. ${item.example}</p><p>${links[0]?.explanation || ''}</p>
        <a class="text-link" href="student-lesson.html?id=${item.lessonId}">Mở bài học và mô phỏng →</a></article>
        <fieldset class="studio-options"><legend>${item.quiz}</legend>
        ${item.options.map((option, i) => `<label><input type="radio" name="tutor-answer" value="${i}"> ${option}</label>`).join('')}</fieldset>
        <button type="button" class="button button-primary" id="tutor-check">Kiểm tra hiểu bài</button>
        <p id="tutor-feedback" aria-live="polite"></p>`);
      let checked = false;
      content.querySelector('#tutor-check').onclick = () => {
        const selected = content.querySelector('input[name="tutor-answer"]:checked');
        const feedback = content.querySelector('#tutor-feedback');
        if (!selected) { feedback.textContent = 'Hãy chọn một đáp án.'; return; }
        const correct = Number(selected.value) === item.answer;
        if (!checked) { recordActivity(item.title, correct); checked = true; }
        feedback.textContent = (correct ? 'Chính xác. ' : 'Chưa chính xác. ') + item.explanation;
      };
    };
  };
  function render() {
    nav.querySelectorAll('button').forEach(button => button.setAttribute('aria-current', button.dataset.activity === current ? 'page' : 'false'));
    if (current === 'lab') renderLab();
    else if (current === 'cases') renderCase();
    else if (current === 'predict') renderPredict();
    else if (current === 'market') renderMarket();
    else if (current === 'role') renderRole();
    else if (current === 'data') renderData();
    else if (current === 'map') renderMap();
    else if (current === 'progress') renderProgress();
    else if (current === 'policy') renderPolicy();
    else renderTutor();
  }
  const tutorEnabled = getData('settings', {}).tutorEnabled !== false;
  const availableActivities = activities.filter(([key]) => key !== 'tutor' || tutorEnabled);
  const fromHash = () => availableActivities.some(([key]) => key === location.hash.slice(1)) ? location.hash.slice(1) : 'cases';
  current = fromHash();
  nav.innerHTML = availableActivities.map(([key, label]) => `<button type="button" data-activity="${key}">${label}</button>`).join('');
  nav.addEventListener('click', event => {
    const button = event.target.closest('[data-activity]');
    if (button) location.hash = button.dataset.activity;
  });
  window.addEventListener('hashchange', () => { current = fromHash(); render(); });
  render();
}
