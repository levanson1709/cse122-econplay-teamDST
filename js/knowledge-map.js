const node = (id, title, aliases, definition, example, lessonId, quiz, options, answer, explanation) => ({
  id, title, aliases, definition, example, lessonId, quiz, options, answer, explanation
});

export const knowledgeNodes = [
  node('demand', 'Cung cầu', ['cung và cầu', 'đường cầu', 'đường cung', 'giá cân bằng'],
    'Cung và cầu mô tả lượng người bán muốn bán và người mua muốn mua tại các mức giá.',
    'Mất mùa cà phê có thể làm cung giảm và giá cân bằng tăng.', 'micro-2-3',
    'Khi cung giảm và cầu giữ nguyên, giá cân bằng thường thế nào?', ['Tăng', 'Giảm', 'Không đổi'], 0,
    'Cung dịch trái làm giá cân bằng tăng trong mô hình thông thường.'),
  node('elasticity', 'Độ co giãn', ['co gian', 'độ co giãn cầu', 'độ co giãn cung'],
    'Độ co giãn đo phần trăm thay đổi của lượng khi giá thay đổi một phần trăm.',
    'Nếu giá tăng 2% và lượng cầu giảm 4%, trị tuyệt đối độ co giãn xấp xỉ 2.', 'micro-4-1',
    'Trị tuyệt đối độ co giãn bằng 0,5 cho biết điều gì?', ['Cầu kém co giãn', 'Cầu co giãn mạnh', 'Cầu bằng 0'], 0,
    'Trị tuyệt đối nhỏ hơn 1 nghĩa là lượng phản ứng theo tỷ lệ nhỏ hơn giá.'),
  node('consumer', 'Lựa chọn tiêu dùng', ['ngân sách', 'hữu dụng', 'người tiêu dùng'],
    'Người tiêu dùng lựa chọn trong giới hạn ngân sách và giá các hàng hóa.',
    'Với 100 đơn vị tiền, mua 5 hàng A giá 10 và 4 hàng B giá 15 cần 110.', 'micro-5-1',
    'Giỏ hàng có chi phí 110 và ngân sách 100 có khả thi không?', ['Có', 'Không'], 1,
    'Chi phí giỏ hàng vượt ngân sách 10.'),
  node('production', 'Sản xuất và chi phí', ['sản xuất', 'chi phí', 'lao động và vốn'],
    'Sản lượng phụ thuộc đầu vào; chi phí phụ thuộc lượng và giá đầu vào.',
    'Trong Q = 10√(LK), nếu L bằng 0 thì Q bằng 0.', 'micro-6-1',
    'Trong Q = 10√(LK), nếu cả L và K tăng gấp đôi thì Q thế nào?', ['Gấp đôi', 'Gấp bốn', 'Không đổi'], 0,
    'Căn bậc hai của 4LK bằng 2√(LK).'),
  node('market', 'Cấu trúc thị trường', ['độc quyền', 'cạnh tranh hoàn hảo', 'doanh thu cận biên'],
    'Trong cạnh tranh hoàn hảo doanh nghiệp chấp nhận giá. Doanh nghiệp độc quyền đối mặt với đường cầu dốc xuống.',
    'Doanh nghiệp độc quyền chọn lượng dựa trên doanh thu và chi phí cận biên.', 'micro-8-1',
    'Doanh nghiệp độc quyền tối đa hóa lợi nhuận nội tại khi nào?', ['MR = MC', 'P = 0', 'Chi phí bằng 0'], 0,
    'Tại nghiệm nội tại phù hợp, doanh thu cận biên bằng chi phí cận biên.'),
  node('externality', 'Ngoại tác', ['chi phí xã hội', 'ô nhiễm', 'hàng hóa công'],
    'Ngoại tác là tác động lên bên thứ ba chưa được phản ánh đầy đủ trong giá.',
    'Khói từ nhà máy có thể làm chi phí xã hội vượt chi phí tư nhân.', 'micro-9-1',
    'Ngoại tác tiêu cực làm chi phí xã hội cận biên thường thế nào?', ['Cao hơn chi phí tư nhân', 'Thấp hơn', 'Luôn bằng 0'], 0,
    'Chi phí ngoại tác cộng vào chi phí tư nhân.'),
  node('gdp', 'GDP', ['gdp', 'tổng sản phẩm', 'sản lượng thực', 'tăng trưởng'],
    'GDP đo giá trị hàng hóa và dịch vụ cuối cùng được sản xuất trong lãnh thổ trong một kỳ.',
    'GDP theo chi tiêu bằng C + I + G + X − M.', 'macro-2-1',
    'Nhập khẩu được trừ trong GDP theo chi tiêu vì sao?', ['Loại phần sản xuất ở nước ngoài', 'Loại toàn bộ tiêu dùng'], 0,
    'Các thành phần chi tiêu có thể chứa hàng sản xuất ở nước ngoài.'),
  node('inflation', 'Lạm phát', ['lạm phát', 'cpi', 'mức giá chung'],
    'Lạm phát là tốc độ tăng của mức giá chung theo thời gian.',
    'CPI từ 120 lên 126 tương ứng lạm phát 5%.', 'macro-3-1',
    'CPI từ 100 lên 108, lạm phát bằng bao nhiêu?', ['8%', '108%', '0,8%'], 0,
    '(108 − 100) / 100 × 100% = 8%.'),
  node('purchasing', 'Sức mua', ['thu nhập thực', 'sức mua', 'lương thực'],
    'Sức mua phụ thuộc thu nhập danh nghĩa và mức giá.',
    'Thu nhập tăng 5% và giá tăng 8% làm thu nhập thực giảm khoảng 2,8%.', 'macro-3-1',
    'Thu nhập giữ nguyên khi mức giá tăng. Sức mua thế nào?', ['Giảm', 'Tăng', 'Không đổi'], 0,
    'Cùng một khoản tiền mua được ít hàng hơn.'),
  node('unemployment', 'Thất nghiệp', ['tỷ lệ thất nghiệp', 'lực lượng lao động'],
    'Tỷ lệ thất nghiệp bằng số người thất nghiệp chia lực lượng lao động.',
    '80 người thất nghiệp trong lực lượng lao động 1.600 người tạo tỷ lệ 5%.', 'macro-4-1',
    'Có 50 người thất nghiệp trong lực lượng lao động 1.000 người. Tỷ lệ là bao nhiêu?', ['5%', '50%', '0,5%'], 0,
    '50 / 1.000 × 100% = 5%.'),
  node('fiscal', 'Chính sách tài khóa', ['tài khóa', 'chi tiêu công', 'thuế'],
    'Chính sách tài khóa điều chỉnh thuế và chi tiêu chính phủ.',
    'Trong mô hình Keynes đơn giản, tăng chi tiêu công có thể làm tổng cầu tăng.', 'macro-6-1',
    'MPC bằng 0,5 thì số nhân chi tiêu đơn giản bằng bao nhiêu?', ['2', '0,5', '1'], 0,
    'Số nhân bằng 1 / (1 − MPC) = 2 trong mô hình giả định.'),
  node('monetary', 'Chính sách tiền tệ', ['tiền tệ', 'lãi suất', 'đầu tư'],
    'Chính sách tiền tệ có thể tác động đến chi phí vay và tổng cầu.',
    'Lãi suất tăng có thể làm một số dự án đầu tư kém hấp dẫn.', 'macro-8-1',
    'Theo mô hình bài học, lãi suất tăng làm đầu tư thế nào?', ['Giảm', 'Tăng', 'Không đổi'], 0,
    'Chi phí vay cao hơn làm đầu tư giảm trong mô hình.'),
  node('adas', 'Tổng cung tổng cầu', ['ad as', 'tổng cầu', 'tổng cung'],
    'AD và AS mô tả quan hệ giữa mức giá chung và sản lượng toàn nền kinh tế.',
    'Trong mô hình ngắn hạn, tổng cầu tăng có thể làm mức giá và sản lượng tăng.', 'macro-5-1',
    'AD dịch phải, AS ngắn hạn giữ nguyên và dốc lên. Điều gì xảy ra?', ['Giá và sản lượng tăng', 'Cả hai giảm'], 0,
    'Giao điểm mới nằm cao hơn và bên phải trong mô hình.'),
  node('exchange', 'Tỷ giá', ['tỷ giá', 'xuất khẩu ròng', 'nhập khẩu'],
    'Tỷ giá biểu thị giá một đồng tiền bằng đồng tiền khác.',
    'Tỷ giá 25.000 VND/USD nghĩa là một USD đổi được 25.000 VND.', 'macro-10-1',
    'Tỷ giá VND/USD tăng có nghĩa gì?', ['Một USD đổi được nhiều VND hơn', 'Một USD đổi được ít VND hơn'], 0,
    'Cần đọc đúng đơn vị yết giá VND cho một USD.')
];

export const knowledgeLinks = [
  ['demand', 'elasticity', 'Độ co giãn đo mức phản ứng của lượng theo giá trên đường cầu.'],
  ['demand', 'consumer', 'Lựa chọn trong ngân sách góp phần hình thành cầu.'],
  ['demand', 'production', 'Chi phí đầu vào ảnh hưởng lượng cung tại mỗi mức giá.'],
  ['production', 'market', 'Chi phí cận biên giúp doanh nghiệp lựa chọn sản lượng.'],
  ['market', 'externality', 'Ngoại tác có thể khiến kết quả thị trường lệch khỏi hiệu quả xã hội.'],
  ['inflation', 'purchasing', 'Mức giá thay đổi làm sức mua của thu nhập thay đổi.'],
  ['inflation', 'monetary', 'Chính sách tiền tệ có thể ảnh hưởng lạm phát qua tổng cầu.'],
  ['gdp', 'unemployment', 'Sản lượng và thất nghiệp thường liên hệ trong chu kỳ kinh tế.'],
  ['gdp', 'adas', 'AD và AS giúp giải thích biến động sản lượng ngắn hạn.'],
  ['adas', 'fiscal', 'Chi tiêu và thuế có thể làm tổng cầu dịch chuyển.'],
  ['adas', 'monetary', 'Lãi suất có thể tác động đầu tư và tổng cầu.'],
  ['gdp', 'exchange', 'Xuất khẩu ròng là một thành phần trong GDP theo chi tiêu.']
];

export function relatedKnowledge(id) {
  return knowledgeLinks.filter(([a, b]) => a === id || b === id).map(([a, b, explanation]) => ({
    node: knowledgeNodes.find(item => item.id === (a === id ? b : a)), explanation
  }));
}

export function findKnowledge(question) {
  const searchText = value => String(value || '').toLocaleLowerCase('vi').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const text = searchText(question);
  const matches = knowledgeNodes.flatMap(item => [item.title, ...item.aliases].map(alias => ({
    item, alias: searchText(alias)
  }))).filter(match => text.includes(match.alias));
  return matches.sort((a, b) => b.alias.length - a.alias.length)[0]?.item || null;
}
