import { policyEconomy } from './studio-models.js';
const fmt = n => Number(n).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const fields = (...items) => items;

// Each model uses illustrative units and states its assumptions in the lesson.
export const extendedModels = {
  scarcity: {
    title: 'Phân bổ nguồn lực', note: 'Một ngày có 24 giờ. Thời gian còn lại dành cho hoạt động khác.',
    fields: fields(['study','Giờ học',6,0,24],['work','Giờ làm',8,0,24]),
    calculate: ({study,work}) => study + work > 24 ? 'Tổng thời gian vượt 24 giờ. Hãy giảm một hoạt động.' : `Còn ${fmt(24-study-work)} giờ. Thêm một giờ học khi ngày đã đầy đòi hỏi giảm thời gian khác.`
  },
  competition: {
    title: 'Doanh nghiệp cạnh tranh', note: 'Giá thị trường cho trước. Chi phí cố định 50, chi phí biến đổi 10Q + Q².',
    fields: fields(['price','Giá thị trường',30,0,60],['quantity','Sản lượng',10,0,30]),
    calculate: ({price,quantity}) => {
      const revenue=price*quantity, cost=50+10*quantity+quantity**2, optimum=Math.max(0,(price-10)/2);
      return `Doanh thu ${fmt(revenue)}, chi phí ${fmt(cost)}, lợi nhuận ${fmt(revenue-cost)}. Mức tối ưu liên tục Q = ${fmt(optimum)} theo điều kiện P = MC khi P > 10.`;
    }
  },
  monopoly: {
    title: 'Giá và sản lượng độc quyền', note: 'Cầu nghịch đảo P = 100 − 2Q. Chi phí biến đổi bằng 20Q + Q².',
    fields: fields(['quantity','Sản lượng',10,0,50]),
    calculate: ({quantity:q}) => {
      const price=100-2*q, profit=price*q-(20*q+q*q), optimum=80/6;
      return `Giá ${fmt(price)}, lợi nhuận ${fmt(profit)}. Tối đa hóa lợi nhuận tại MR = MC cho Q = ${fmt(optimum)}, P = ${fmt(100-2*optimum)}.`;
    }
  },
  externality: {
    title: 'Chi phí xã hội và hàng hóa công', note: 'Lợi ích cận biên 100 − Q, chi phí tư nhân cận biên 20 + Q. Chi phí ngoại tác mỗi đơn vị không đổi.',
    fields: fields(['external','Chi phí ngoại tác mỗi đơn vị',20,0,60],['contribution','Đóng góp của bạn',5,0,20],['other','Đóng góp của người khác',5,0,20]),
    calculate: ({external,contribution,other}) => {
      const social=Math.max(0,(80-external)/2), publicReturn=1.5*(contribution+other)/2;
      return `Sản lượng tư nhân 40, sản lượng hiệu quả xã hội ${fmt(social)}. Trong trò đóng góp hai người, lợi ích của bạn từ quỹ là ${fmt(publicReturn)}, lợi ích ròng ${fmt(20-contribution+publicReturn)}.`;
    }
  },
  factors: {
    title: 'Thị trường lao động', note: 'Cầu lao động Qd = 100 − 2w + năng suất bổ sung; cung Qs = 20 + 2w.',
    fields: fields(['wage','Tiền lương',20,0,40],['productivity','Dịch chuyển cầu lao động',0,0,20]),
    calculate: ({wage,productivity}) => {
      const demand=100-2*wage+productivity, supply=20+2*wage, equilibrium=(80+productivity)/4;
      return `Cầu lao động ${fmt(demand)}, cung ${fmt(supply)}. Lương cân bằng ${fmt(equilibrium)}, lượng cân bằng ${fmt(20+2*equilibrium)}. ${demand>supply?'Thiếu lao động '+fmt(demand-supply):supply>demand?'Dư lao động '+fmt(supply-demand):'Thị trường cân bằng.'}`;
    }
  },
  overview: {
    title: 'Chi phí cơ hội', note: 'Một nguồn lực có thể sản xuất hai hàng hóa. Đường giới hạn tuyến tính trong ví dụ.',
    fields: fields(['a','Sản lượng A',40,0,100],['b','Sản lượng B',30,0,50]),
    calculate: ({a,b}) => a+2*b>100 ? 'Phương án nằm ngoài giới hạn sản xuất.' : `Nguồn lực còn lại ${fmt(100-a-2*b)}. Mỗi B dùng nguồn lực tương đương 2 A.`
  },
  macroOverview: {
    title: 'Đọc GDP thực và danh nghĩa', note: 'Một hàng hóa đại diện, sản lượng và giá trong hai kỳ.',
    fields: fields(['oldQ','Sản lượng kỳ gốc',100,1,200],['newQ','Sản lượng kỳ này',105,0,200],['oldP','Giá kỳ gốc',10,1,50],['newP','Giá kỳ này',12,1,50]),
    calculate: ({oldQ,newQ,oldP,newP}) => `GDP danh nghĩa kỳ này ${fmt(newQ*newP)}, GDP thực theo giá gốc ${fmt(newQ*oldP)}. Tăng trưởng thực ${fmt((newQ-oldQ)/oldQ*100)}%.`
  },
  fiscal: {
    title: 'Số nhân tài khóa', note: 'Mô hình Keynes đơn giản, giá cố định, nền kinh tế đóng, thuế gộp. Không tính lấn át.',
    fields: fields(['mpc','Khuynh hướng tiêu dùng cận biên',0.6,0,0.9],['spending','Thay đổi chi tiêu công',10,-20,20],['tax','Thay đổi thuế',0,-20,20]),
    calculate: ({mpc,spending,tax}) => `Số nhân chi tiêu ${fmt(1/(1-mpc))}. Thay đổi sản lượng dự kiến trong mô hình ΔY = ${fmt((spending-mpc*tax)/(1-mpc))}.`
  },
  money: {
    title: 'Tiền gửi và dự trữ', note: 'Mô hình số nhân tiền đơn giản, không giữ tiền mặt và ngân hàng không giữ dự trữ vượt mức.',
    fields: fields(['deposit','Tiền gửi ban đầu',100,0,500],['reserve','Tỷ lệ dự trữ (%)',10,1,100]),
    calculate: ({deposit,reserve}) => `Số nhân lý thuyết ${fmt(100/reserve)}. Tổng tiền gửi tối đa trong mô hình ${fmt(deposit/(reserve/100))}.`
  },
  monetary: {
    title: 'Lãi suất và đầu tư', note: 'Mô hình minh họa giữ các yếu tố khác cố định, với đầu tư giảm 10 đơn vị khi lãi suất tăng một điểm phần trăm.',
    fields: fields(['rate','Thay đổi lãi suất (điểm phần trăm)',0,-3,3],['spending','Thay đổi chi tiêu công',0,-20,20]),
    calculate: ({rate,spending}) => { const r=policyEconomy(spending,0,rate); return `Đầu tư ${fmt(r.investment)}, GDP mô hình ${fmt(r.gdp)}, mức giá ${fmt(r.priceLevel)}.`; }
  },
  growth: {
    title: 'Tăng trưởng thực và bình quân đầu người', note: 'Dùng GDP thực cùng năm gốc và dân số cùng đơn vị giữa hai kỳ.',
    fields: fields(['oldGdp','GDP thực kỳ trước',1000,1,2000],['newGdp','GDP thực kỳ này',1050,0,2200],['oldPop','Dân số kỳ trước',100,1,500],['newPop','Dân số kỳ này',102,1,500]),
    calculate: ({oldGdp,newGdp,oldPop,newPop}) => `Tăng trưởng GDP ${fmt((newGdp/oldGdp-1)*100)}%. Tăng trưởng GDP thực mỗi người ${fmt(((newGdp/newPop)/(oldGdp/oldPop)-1)*100)}%.`
  },
  open: {
    title: 'Tỷ giá và xuất khẩu ròng', note: 'Giả sử giá trị xuất nhập khẩu tính bằng USD không đổi. Tỷ giá là VND cho một USD.',
    fields: fields(['rate','VND/USD',25000,20000,30000],['exports','Xuất khẩu (USD)',100,0,500],['imports','Nhập khẩu (USD)',120,0,500]),
    calculate: ({rate,exports,imports}) => `Xuất khẩu ròng ${fmt(exports-imports)} USD, tương đương ${fmt((exports-imports)*rate)} VND. Mô hình chưa xét phản ứng lượng hàng với tỷ giá.`
  }
};

// Metrics keep their own units. Charts compare each metric with its initial value.
export function extendedMetrics(type, v) {
  switch (type) {
    case 'overview': return [['Hàng A', v.a], ['Hàng B', v.b], ['Nguồn lực đã dùng', v.a + 2 * v.b]];
    case 'scarcity': return [['Giờ học', v.study], ['Giờ làm', v.work], ['Giờ còn lại', 24 - v.study - v.work]];
    case 'competition': return [['Sản lượng', v.quantity], ['Doanh thu', v.price * v.quantity],
      ['Chi phí', 50 + 10 * v.quantity + v.quantity ** 2]];
    case 'monopoly': return [['Sản lượng', v.quantity], ['Giá', 100 - 2 * v.quantity],
      ['Lợi nhuận', (100 - 2 * v.quantity) * v.quantity - (20 * v.quantity + v.quantity ** 2)]];
    case 'externality': return [['Lượng tư nhân', 40], ['Lượng hiệu quả xã hội', Math.max(0, (80 - v.external) / 2)],
      ['Lợi ích từ quỹ', 1.5 * (v.contribution + v.other) / 2]];
    case 'factors': return [['Cầu lao động', 100 - 2 * v.wage + v.productivity], ['Cung lao động', 20 + 2 * v.wage]];
    case 'macroOverview': return [['GDP danh nghĩa', v.newQ * v.newP], ['GDP thực', v.newQ * v.oldP]];
    case 'fiscal': return [['Số nhân', 1 / (1 - v.mpc)], ['Thay đổi sản lượng', (v.spending - v.mpc * v.tax) / (1 - v.mpc)]];
    case 'money': return [['Số nhân', 100 / v.reserve], ['Tổng tiền gửi', v.deposit / (v.reserve / 100)]];
    case 'monetary': {
      const r = policyEconomy(v.spending, 0, v.rate);
      return [['Đầu tư', r.investment], ['GDP', r.gdp], ['Mức giá', r.priceLevel]];
    }
    case 'growth': return [['Tăng trưởng GDP (%)', (v.newGdp / v.oldGdp - 1) * 100],
      ['Tăng trưởng mỗi người (%)', ((v.newGdp / v.newPop) / (v.oldGdp / v.oldPop) - 1) * 100]];
    case 'open': return [['Xuất khẩu ròng (USD)', v.exports - v.imports],
      ['Xuất khẩu ròng (VND)', (v.exports - v.imports) * v.rate]];
    default: return [];
  }
}
