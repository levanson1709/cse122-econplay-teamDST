// Synthetic monthly series for learning. Units describe each original series.
export const stories = [
  {
    title: 'Giá xăng và chi phí sinh hoạt', topic: 'Chi phí sinh hoạt',
    description: 'Theo dõi giá xăng và chi phí một giỏ hàng giả định. Hai chuỗi có thể cùng biến động do nhiều yếu tố.',
    series: [
      { name: 'Giá xăng', unit: 'nghìn đồng/lít', values: [20, 21, 23, 22, 24, 25] },
      { name: 'Chi phí giỏ hàng', unit: 'nghìn đồng', values: [100, 102, 105, 106, 109, 111] }
    ]
  },
  {
    title: 'Lạm phát và sức mua', topic: 'Lạm phát',
    description: 'So sánh mức giá với thu nhập danh nghĩa để tính sức mua của thu nhập.',
    series: [
      { name: 'Chỉ số giá', unit: 'điểm chỉ số', values: [100, 102, 104, 106, 107, 109] },
      { name: 'Thu nhập danh nghĩa', unit: 'nghìn đồng', values: [100, 101, 102, 104, 105, 106] }
    ]
  },
  {
    title: 'GDP và tăng trưởng', topic: 'GDP',
    description: 'Đọc GDP thực và sản lượng công nghiệp minh họa qua sáu tháng.',
    series: [
      { name: 'GDP thực', unit: 'tỷ đơn vị tiền cố định', values: [100, 102, 101, 104, 106, 108] },
      { name: 'Chỉ số công nghiệp', unit: 'điểm chỉ số', values: [100, 103, 102, 105, 108, 110] }
    ]
  },
  {
    title: 'Lãi suất và nhu cầu nhà ở', topic: 'Lãi suất',
    description: 'Quan sát lãi suất vay và số yêu cầu xem nhà. Dữ liệu minh họa không chứng minh quan hệ nhân quả.',
    series: [
      { name: 'Lãi suất vay', unit: '%/năm', values: [6, 6.2, 6.5, 6.8, 7, 7.2] },
      { name: 'Yêu cầu xem nhà', unit: 'lượt', values: [200, 195, 190, 184, 180, 175] }
    ]
  },
  {
    title: 'Tỷ giá và thương mại', topic: 'Tỷ giá',
    description: 'So sánh tỷ giá niêm yết và giá trị xuất khẩu giả định bằng USD.',
    series: [
      { name: 'Tỷ giá', unit: 'VND/USD', values: [24000, 24100, 24300, 24400, 24600, 24800] },
      { name: 'Xuất khẩu', unit: 'triệu USD', values: [100, 102, 101, 103, 105, 107] }
    ]
  },
  {
    title: 'Giá vàng và tỷ giá', topic: 'Tỷ giá',
    description: 'Giá vàng quy đổi chịu ảnh hưởng của giá quốc tế và tỷ giá. Giá trong nước còn có các yếu tố khác.',
    series: [
      { name: 'Giá vàng quốc tế', unit: 'USD/ounce', values: [2000, 2020, 2010, 2040, 2070, 2100] },
      { name: 'Tỷ giá', unit: 'VND/USD', values: [24000, 24100, 24300, 24400, 24600, 24800] }
    ]
  },
  {
    title: 'Thất nghiệp và tăng trưởng', topic: 'Thất nghiệp',
    description: 'Đọc tỷ lệ thất nghiệp và GDP thực. Quan hệ giữa hai chỉ số thay đổi theo bối cảnh.',
    series: [
      { name: 'Tỷ lệ thất nghiệp', unit: '% lực lượng lao động', values: [6, 6.5, 7, 6.8, 6.4, 6] },
      { name: 'GDP thực', unit: 'tỷ đơn vị tiền cố định', values: [100, 99, 98, 100, 102, 104] }
    ]
  }
];

export function compareStory(story, start, end) {
  if (!story || !Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end > 5 || start > end) {
    throw new RangeError('Khoảng tháng không hợp lệ.');
  }
  return story.series.map(series => {
    const values = series.values.slice(start, end + 1);
    const first = values[0], last = values.at(-1);
    return { ...series, values, index: values.map(value => value / first * 100), change: (last / first - 1) * 100 };
  });
}
