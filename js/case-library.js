// All values are illustrative. Each comparison uses the same unit in both periods.
const market = (a, c) => {
  const price = (a - c) / 4;
  return { price, quantity: a - 2 * price };
};
const metric = (label, before, after, unit) => ({ label, before, after, unit });
const equilibrium = (a, c) => {
  const before = market(100, 20), after = market(a, c);
  return [metric('Giá cân bằng', before.price, after.price, 'đơn vị tiền'),
    metric('Lượng cân bằng', before.quantity, after.quantity, 'đơn vị hàng')];
};

export const caseLibrary = [
  {
    title: 'Giá vé máy bay dịp Tết', topic: 'Cung cầu', categories: ['Vi mô', 'Thị trường'],
    context: 'Nhu cầu về quê tăng trước Tết. Trong ví dụ ngắn hạn, lượng ghế có thể cung ứng tăng theo giá và các yếu tố khác giữ nguyên.',
    question: 'Khi cầu tăng, giá và lượng cân bằng thay đổi thế nào?',
    options: ['Cả hai tăng', 'Giá giảm, lượng tăng', 'Giá tăng, lượng giảm'], answer: 0,
    reasons: ['Cầu dịch phải làm giá và lượng cân bằng tăng trong mô hình.', 'Giá tăng khi cung giữ nguyên và cầu tăng.', 'Lượng cân bằng tăng theo đường cung dốc lên.'],
    lesson: 'Cầu tăng khi các yếu tố ngoài giá làm người mua muốn mua nhiều hơn ở mỗi mức giá.',
    formula: 'Qd = 116 − 2P sau cú sốc; Qs = 20 + 2P.',
    compare: () => equilibrium(116, 20), link: 'student-lesson.html?id=micro-2-3'
  },
  {
    title: 'Cà phê tăng giá khi mất mùa', topic: 'Cung cầu', categories: ['Vi mô', 'Thị trường'],
    context: 'Mưa kéo dài làm sản lượng cà phê thu hoạch giảm. Giả sử nhu cầu giữ nguyên.',
    question: 'Giá và lượng cân bằng thay đổi thế nào?',
    options: ['Giá tăng, lượng giảm', 'Giá giảm, lượng tăng', 'Cả hai tăng'], answer: 0,
    reasons: ['Cung giảm làm giá tăng và lượng giao dịch giảm.', 'Cung giảm làm giá tăng khi cầu giữ nguyên.', 'Lượng cân bằng giảm khi cung dịch trái.'],
    lesson: 'Giá tăng do cung giảm có thể đi cùng lượng giao dịch giảm.',
    formula: 'Qd = 100 − 2P; Qs = 10 + 2P sau mất mùa.',
    compare: () => equilibrium(100, 10), link: 'student-lesson.html?id=micro-2-3'
  },
  {
    title: 'Cửa hàng giảm giá để bán tồn kho', topic: 'Cung cầu', categories: ['Vi mô', 'Doanh nghiệp', 'Người tiêu dùng'],
    context: 'Cửa hàng còn 70 sản phẩm. Cửa hàng thử giảm giá từ 20 xuống 15 đơn vị tiền, giữ đường cầu không đổi.',
    question: 'Trong mô hình, lượng bán được thay đổi thế nào?',
    options: ['Giảm 10', 'Tăng 10', 'Không đổi'], answer: 1,
    reasons: ['Giá thấp hơn làm lượng cầu tăng.', 'Qd tăng từ 60 lên 70, vừa đủ bán hết tồn kho.', 'Giá thay đổi làm lượng cầu thay đổi trên cùng đường.'],
    lesson: 'Giảm giá có thể giảm tồn kho. Doanh thu và lợi nhuận còn phụ thuộc giá và chi phí.',
    formula: 'Qd = 100 − 2P; lượng bán không vượt tồn kho 70.',
    compare: () => [metric('Lượng bán', 60, 70, 'sản phẩm'), metric('Tồn kho', 10, 0, 'sản phẩm'), metric('Doanh thu', 1200, 1050, 'đơn vị tiền')],
    link: 'student-lesson.html?id=micro-2-1'
  },
  {
    title: 'Lãi suất và nhu cầu mua nhà', topic: 'Lãi suất', categories: ['Vi mô', 'Thị trường', 'Chính sách'],
    context: 'Chi phí vay mua nhà tăng. Giả sử nhu cầu giảm ở mỗi mức giá và nguồn cung trong kỳ giữ nguyên.',
    question: 'Điều gì xảy ra với cân bằng trong mô hình?',
    options: ['Giá và lượng giảm', 'Giá tăng, lượng giảm', 'Giá giảm, lượng tăng'], answer: 0,
    reasons: ['Cầu giảm làm cả giá và lượng cân bằng giảm.', 'Cầu dịch trái khiến giá giảm khi cung giữ nguyên.', 'Lượng cân bằng giảm dọc đường cung.'],
    lesson: 'Lãi suất có thể ảnh hưởng nhu cầu nhà ở qua chi phí vay. Thị trường thực còn phụ thuộc nhiều yếu tố.',
    formula: 'Qd = 88 − 2P sau cú sốc; Qs = 20 + 2P.',
    compare: () => equilibrium(88, 20), link: 'student-studio.html#policy'
  },
  {
    title: 'Lương tăng và sức mua', topic: 'Sức mua', categories: ['Vĩ mô', 'Người tiêu dùng'],
    context: 'Thu nhập danh nghĩa tăng 5% trong khi mức giá chung tăng 8% trong ví dụ giả định.',
    question: 'Sức mua thay đổi thế nào?',
    options: ['Tăng 13%', 'Giảm khoảng 2,8%', 'Không đổi'], answer: 1,
    reasons: ['Cần chia chỉ số thu nhập cho chỉ số giá.', '1,05 / 1,08 − 1 ≈ −2,8%.', 'Giá tăng nhanh hơn thu nhập nên sức mua giảm.'],
    lesson: 'Đánh giá sức mua cần điều chỉnh thu nhập theo mức giá.',
    formula: 'Chỉ số thu nhập thực = chỉ số thu nhập danh nghĩa / chỉ số giá × 100.',
    compare: () => [metric('Thu nhập danh nghĩa', 100, 105, 'chỉ số'), metric('Mức giá', 100, 108, 'chỉ số'), metric('Thu nhập thực', 100, 105 / 108 * 100, 'chỉ số')],
    link: 'student-lesson.html?id=macro-3-1'
  },
  {
    title: 'Giá xăng và chi phí vận chuyển', topic: 'Cung cầu', categories: ['Vi mô', 'Thị trường', 'Doanh nghiệp'],
    context: 'Giá xăng tăng làm chi phí vận chuyển mỗi đơn vị tăng. Giả sử cầu hàng hóa giữ nguyên.',
    question: 'Đường cung hàng hóa thường dịch thế nào?',
    options: ['Sang phải', 'Sang trái', 'Không dịch chuyển'], answer: 1,
    reasons: ['Chi phí cao hơn làm lượng cung giảm tại cùng mức giá.', 'Cung dịch trái khi chi phí đầu vào tăng.', 'Chi phí đầu vào là yếu tố dịch chuyển cung.'],
    lesson: 'Chi phí vận chuyển tăng có thể làm giá cân bằng tăng và lượng giảm.',
    formula: 'Qd = 100 − 2P; Qs = 12 + 2P sau cú sốc chi phí.',
    compare: () => equilibrium(100, 12), link: 'student-studio.html#lab'
  },
  {
    title: 'Doanh thu tăng nhưng lợi nhuận giảm', topic: 'Sản xuất và chi phí', categories: ['Vi mô', 'Doanh nghiệp'],
    context: 'Một cửa hàng bán được nhiều hơn, nhưng tổng chi phí tăng nhanh hơn doanh thu. Các số liệu đều là minh họa.',
    question: 'Vì sao lợi nhuận giảm?',
    options: ['Doanh thu giảm', 'Chi phí tăng nhiều hơn doanh thu', 'Lợi nhuận bằng doanh thu'], answer: 1,
    reasons: ['Doanh thu tăng từ 1.000 lên 1.200.', 'Chi phí tăng 250 trong khi doanh thu tăng 200.', 'Lợi nhuận bằng doanh thu trừ chi phí.'],
    lesson: 'Doanh thu cao hơn chưa đủ để kết luận lợi nhuận cao hơn.',
    formula: 'Lợi nhuận = doanh thu − tổng chi phí.',
    compare: () => [metric('Doanh thu', 1000, 1200, 'đơn vị tiền'), metric('Chi phí', 700, 950, 'đơn vị tiền'), metric('Lợi nhuận', 300, 250, 'đơn vị tiền')],
    link: 'student-studio.html#role'
  }
];
