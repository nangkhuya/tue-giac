export interface MicroPractice {
  id: string;
  title: string;
  duration: string;
  whenLabel: string;
  essence: string;
  steps: string[];
  gentleCue: string;
  relatedSuttaId?: string;
}

export const MICRO_PRACTICES: MicroPractice[] = [
  {
    id: "mp-walking",
    title: "Đi bộ chậm 3 phút",
    duration: "3 phút",
    whenLabel: "Giữa buổi làm hoặc chiều mát",
    essence: "Đưa sự chú ý từ đầu óc bận rộn trở về cảm giác bàn chân chạm mặt đất.",
    steps: [
      "Đi chậm hơn bình thường khoảng một nửa tốc độ.",
      "Cảm nhận rõ gót chân rồi mũi chân chạm đất, từng bước một.",
      "Nếu tâm nghĩ sang việc khác, chỉ mỉm cười nhẹ rồi quay lại bước kế tiếp.",
    ],
    gentleCue: "Không cần đi thật đẹp hay thật chậm — chỉ cần biết mình đang đi.",
    relatedSuttaId: "mn-10",
  },
  {
    id: "mp-eating",
    title: "Ba miếng cơm đầu trong yên lặng",
    duration: "3 phút",
    whenLabel: "Đầu bữa trưa hoặc bữa tối",
    essence: "Cảm nhận hương vị thật sự và biết ơn những điều kiện tạo nên bữa ăn.",
    steps: [
      "Đặt điện thoại xuống, ngắm bát cơm vài giây trước khi cầm đũa.",
      "Nhai chậm ba miếng đầu tiên, để ý vị ngọt, độ ấm và mùi thơm.",
      "Nghĩ thầm đến nắng, mưa và đôi tay đã làm nên bữa cơm này.",
    ],
    gentleCue: "Chỉ cần ba miếng đầu thôi, cả bữa ăn sau đó thường tự dịu lại.",
    relatedSuttaId: "sn-12-1",
  },
  {
    id: "mp-tea",
    title: "Ngụm trà / nước tĩnh lặng",
    duration: "2–3 phút",
    whenLabel: "Khi thấy mỏi mắt hoặc hơi vội",
    essence: "Tạo một khoảng nghỉ nhỏ giữa hai đầu việc nối tiếp nhau.",
    steps: [
      "Cầm ly nước hoặc tách trà bằng hai tay, cảm nhận nhiệt độ.",
      "Hít vào một hơi nhẹ, ngửi hương thoang thoảng nếu là trà.",
      "Uống từng ngụm nhỏ, thở ra dài và thả lỏng đôi vai.",
    ],
    gentleCue: "Mỗi khi uống nước là một lần nhỏ để 'quay về nhà'.",
    relatedSuttaId: "mn-118",
  },
  {
    id: "mp-listening",
    title: "Lắng nghe trọn vẹn không ngắt lời",
    duration: "3 phút",
    whenLabel: "Khi trò chuyện cùng người thân",
    essence: "Cho người đối diện cảm giác được nghe thực sự thay vì chỉ chờ lượt mình nói.",
    steps: [
      "Cất điện thoại khỏi tầm nhìn, quay mặt nhẹ về phía người đang nói.",
      "Tạm gác ý muốn khuyên ngay hoặc so sánh với câu chuyện của mình.",
      "Nghe hết rồi hỏi lại nhẹ: “Mình hiểu ý bạn là… đúng không?”",
    ],
    gentleCue: "Lắng nghe hiền hòa thường quý hơn một lời khuyên thật hay.",
    relatedSuttaId: "an-4-125",
  },
  {
    id: "mp-hands",
    title: "Rửa tay tỉnh thức",
    duration: "1–2 phút",
    whenLabel: "Vừa đi ngoài đường về nhà",
    essence: "Mượn dòng nước mát để gác lại những bận rộn bên ngoài cửa.",
    steps: [
      "Mở vòi nước vừa đủ dùng, cảm nhận làn nước chảy qua từng ngón tay.",
      "Tập trung vào tiếng nước nhẹ và cảm giác xà phòng mềm.",
      "Lau tay xong, thở ra một hơi như vừa đặt chiếc túi nặng xuống.",
    ],
    gentleCue: "Nước rửa bụi bên ngoài, hơi thở rửa bớt căng thẳng bên trong.",
    relatedSuttaId: "dn-22-satipatthana",
  },
  {
    id: "mp-sleep",
    title: "Thả lỏng cơ thể trước khi ngủ",
    duration: "3 phút",
    whenLabel: "Nằm trên giường cuối ngày",
    essence: "Chấp nhận ngày hôm nay đã xong để tâm yên nghỉ nhẹ nhàng.",
    steps: [
      "Thả lỏng trán, hàm răng, hai vai và đôi bàn tay đang đặt trên chăn.",
      "Thở ra chậm rãi 5 nhịp, mỗi nhịp cảm giác lưng chìm nhẹ xuống nệm.",
      "Nhắc thầm: “Hôm nay làm được đến đây là đủ rồi. Chúc mọi người ngủ yên.”",
    ],
    gentleCue: "Nếu còn nhớ việc chưa xong, ghi ra giấy rồi để sang sáng mai.",
    relatedSuttaId: "snp-1-8",
  },
];
