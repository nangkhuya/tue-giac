export type ConceptCluster = "all" | "mind" | "laws" | "path";

export interface ConceptNode {
  id: string;
  label: string;
  subLabel: string;
  cluster: Exclude<ConceptCluster, "all">;
  x: number; // percentage on 1000x580 canvas
  y: number;
  summary: string;
  practicalTip: string;
  relatedSuttaId?: string;
  termId?: string;
}

export interface ConceptEdge {
  from: string;
  to: string;
  label: string;
}

export const CONCEPT_NODES: ConceptNode[] = [
  {
    id: "citta",
    label: "Tâm",
    subLabel: "Citta",
    cluster: "mind",
    x: 200,
    y: 120,
    summary:
      "Thái độ tâm đi trước lời nói và hành động. Hiểu tâm mình đang vội, giận hay bình tĩnh là cửa ngõ của mọi thực tập.",
    practicalTip: "Dừng 3 giây trước khi trả lời một tin nhắn khiến bạn chạnh lòng.",
    relatedSuttaId: "dhp-1-2",
    termId: "citta",
  },
  {
    id: "vedana",
    label: "Cảm thọ",
    subLabel: "Vedanā",
    cluster: "mind",
    x: 420,
    y: 120,
    summary:
      "Cảm giác dễ chịu, khó chịu hoặc trung tính nảy sinh ngay khi mắt, tai, thân, ý chạm cảnh.",
    practicalTip: "Gọi tên ngắn gọn: 'lưng đang mỏi', 'tiếng ồn hơi khó chịu' trước khi suy diễn thêm.",
    relatedSuttaId: "sn-36-6",
    termId: "vedana",
  },
  {
    id: "tanha",
    label: "Bám chấp",
    subLabel: "Taṇhā",
    cluster: "mind",
    x: 640,
    y: 120,
    summary:
      "Cơn khát muốn giữ mãi điều dễ chịu và đẩy bỏ ngay điều khó chịu — gốc rễ khiến ta bất an.",
    practicalTip: "Quan sát khoảnh khắc tay tự mở mạng xã hội dù mắt đã mỏi.",
    relatedSuttaId: "sn-56-11",
    termId: "tanha",
  },
  {
    id: "dukkha",
    label: "Khổ & Mũi tên 2",
    subLabel: "Dukkha",
    cluster: "mind",
    x: 840,
    y: 185,
    summary:
      "Sự bất toàn tự nhiên (mũi tên 1) cộng thêm câu chuyện than trách, lo sợ do tâm dựng lên (mũi tên 2).",
    practicalTip: "Tách rõ 'sự kiện thực tế' ra khỏi 'những suy diễn mình tự thêm vào'.",
    relatedSuttaId: "sn-36-6",
    termId: "dukkha",
  },
  {
    id: "anicca",
    label: "Vô thường",
    subLabel: "Anicca",
    cluster: "laws",
    x: 180,
    y: 300,
    summary:
      "Mọi cảm xúc, hoàn cảnh và mối quan hệ đều luôn thay đổi. Nhờ vậy nỗi buồn rồi cũng vơi, và giây phút hiện tại rất quý.",
    practicalTip: "Khi giận, nhắc nhẹ: 'cảm giác nóng này rồi cũng sẽ dịu xuống'.",
    relatedSuttaId: "an-5-57",
    termId: "anicca",
  },
  {
    id: "paticca",
    label: "Duyên khởi",
    subLabel: "Paṭiccasamuppāda",
    cluster: "laws",
    x: 430,
    y: 300,
    summary:
      "Không gì đứng một mình. Mọi thói quen hay cảm xúc đều sinh lên khi hội đủ điều kiện (duyên) và đổi khác khi ta thay một điều kiện.",
    practicalTip: "Hỏi 'mình đang đói, thiếu ngủ hay quá tải?' thay vì tự kết tội bản thân.",
    relatedSuttaId: "sn-12-15",
    termId: "paticcasamuppada",
  },
  {
    id: "anatta",
    label: "Vô ngã",
    subLabel: "Anattā",
    cluster: "laws",
    x: 640,
    y: 300,
    summary:
      "Không có 'cái tôi' đóng băng bất biến. Ta luôn có thể học hỏi và làm mới cách phản ứng của mình.",
    practicalTip: "Bớt gắn nhãn cố định 'mình lúc nào cũng nóng tính / vụng về'.",
    relatedSuttaId: "sn-12-15",
    termId: "anatta",
  },
  {
    id: "kamma",
    label: "Nghiệp",
    subLabel: "Kamma",
    cluster: "laws",
    x: 180,
    y: 475,
    summary:
      "Hành động có chủ ý lặp đi lặp lại tạo thành thói quen và ảnh hưởng trực tiếp tới đời sống hiện tại của chính mình.",
    practicalTip: "Chủ động gieo một lời nói nhẹ nhàng thay vì phản xạ cũ.",
    relatedSuttaId: "an-5-57",
    termId: "kamma",
  },
  {
    id: "sila",
    label: "Sống lành (Giới)",
    subLabel: "Sīla",
    cluster: "path",
    x: 390,
    y: 475,
    summary:
      "Giảm gây hại trong lời nói và hành động — nền móng bình an giúp tâm nhẹ nhõm, ít ân hận.",
    practicalTip: "Chọn một việc nhỏ để không gây tổn thương: nghe trọn câu người khác nói.",
    relatedSuttaId: "dhp-183",
    termId: "sila",
  },
  {
    id: "sati",
    label: "Chánh niệm & Định",
    subLabel: "Sati · Samādhi",
    cluster: "path",
    x: 615,
    y: 475,
    summary:
      "Quay về nhận biết hơi thở, cơ thể và tâm ý một cách vững vàng, không phán xét vội.",
    practicalTip: "Khi chuyển việc, thở đều 3 nhịp và cảm nhận hai bàn chân chạm sàn.",
    relatedSuttaId: "mn-10",
    termId: "sati",
  },
  {
    id: "panna",
    label: "Trí tuệ & Từ bi",
    subLabel: "Paññā · Mettā",
    cluster: "path",
    x: 840,
    y: 475,
    summary:
      "Thấy rõ sự thật về nhân quả và vô thường đi cùng lòng thương ấm áp, có ranh giới sáng suốt.",
    practicalTip: "Đối xử với chính mình dịu dàng như cách bạn động viên một người bạn thân.",
    relatedSuttaId: "snp-1-8",
    termId: "panna",
  },
];

export const CONCEPT_EDGES: ConceptEdge[] = [
  { from: "citta", to: "vedana", label: "nhận biết" },
  { from: "vedana", to: "tanha", label: "nếu phản ứng tự động" },
  { from: "tanha", to: "dukkha", label: "tạo thêm" },
  { from: "citta", to: "kamma", label: "định hướng" },
  { from: "anicca", to: "paticca", label: "biến đổi theo" },
  { from: "paticca", to: "anatta", label: "nên thấy rõ" },
  { from: "paticca", to: "vedana", label: "soi sáng" },
  { from: "dukkha", to: "sila", label: "bắt đầu tháo gỡ" },
  { from: "kamma", to: "sila", label: "nuôi dưỡng" },
  { from: "sila", to: "sati", label: "làm nền cho" },
  { from: "sati", to: "panna", label: "khai mở" },
  { from: "panna", to: "dukkha", label: "làm dịu" },
  { from: "sati", to: "vedana", label: "nhận diện sớm" },
  { from: "panna", to: "anatta", label: "hiểu sâu" },
];
