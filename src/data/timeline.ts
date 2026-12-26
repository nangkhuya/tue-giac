export type TimelineRegion = "all" | "india" | "vietnam";
export type EvidenceKind = "historical" | "scholarly" | "tradition";

export interface TimelineEvent {
  id: string;
  era: string;
  title: string;
  region: Exclude<TimelineRegion, "all">;
  evidence: EvidenceKind;
  summary: string;
  significance: string;
  sourceNote: string;
  relatedSuttaId?: string;
}

export const EVIDENCE_LABELS: Record<EvidenceKind, string> = {
  historical: "Xác nhận lịch sử / khảo cổ",
  scholarly: "Niên đại học thuật ước định",
  tradition: "Theo truyền thống Phật giáo",
};

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: "buddha-life",
    era: "K. thế kỷ 5–4 TCN",
    title: "Cuộc đời Đức Phật Siddhārtha Gautama",
    region: "india",
    evidence: "scholarly",
    summary:
      "Thái tử xứ Śākya (vùng Nepal – Bắc Ấn ngày nay) từ bỏ đời sống cung đình để tìm lời giải cho khổ đau, chứng ngộ và giảng dạy suốt khoảng 45 năm bằng ngôn ngữ địa phương.",
    significance:
      "Giới nghiên cứu hiện đại có sự khác biệt nhất định giữa niên đại sớm (563–483 TCN) và niên đại muộn hơn (khoảng 480–400 TCN), song đều thống nhất về bối cảnh xã hội lưu vực sông Hằng thời cổ.",
    sourceNote: "So sánh dữ liệu văn bản cổ và nghiên cứu lịch sử Ấn Độ cổ đại (Richard Gombrich, Heinz Bechert).",
    relatedSuttaId: "sn-56-11",
  },
  {
    id: "first-councils",
    era: "Thế kỷ 4–3 TCN",
    title: "Các kỳ kết tập truyền khẩu & hình thành Tam tạng",
    region: "india",
    evidence: "tradition",
    summary:
      "Sau khi Đức Phật nhập diệt, tăng đoàn tụng đọc chung để gìn giữ lời dạy (Kinh – Luật), từ đó hình thành kho tàng truyền khẩu Nikāya và Āgama qua nhiều thế hệ.",
    significance:
      "Các bản kinh Pāli và Hán dịch A-hàm cho phép học giả đối chiếu nhiều điểm tương đồng sâu sắc về giáo lý nền tảng (Tứ Thánh Đế, Duyên khởi, Vô thường).",
    sourceNote: "Truyền thống Luật tạng Theravāda và các bộ Luật Hán tạng.",
    relatedSuttaId: "an-3-65",
  },
  {
    id: "ashoka",
    era: "K. 268–232 TCN",
    title: "Vua A-dục (Aśoka) & Bia đá khắc giáo pháp",
    region: "india",
    evidence: "historical",
    summary:
      "Sau chiến tranh Kalinga, hoàng đế Maurya dựng các cột đá và bia đá khắc lời kêu gọi bất bạo động (ahiṃsā), tôn trọng đa tôn giáo và chăm lo phúc lợi xã hội.",
    significance:
      "Là những bằng chứng khảo cổ sớm nhất được xác nhận chắc chắn về sự phổ biến rộng rãi của đạo đức Phật giáo và các sứ đoàn ra ngoài Ấn Độ (bao gồm Sri Lanka).",
    sourceNote: "Hệ thống Bia đá và Trụ đá Aśoka (Ashokan Edicts).",
    relatedSuttaId: "snp-1-8",
  },
  {
    id: "pali-written-mahayana",
    era: "Thế kỷ 1 TCN – 2 SCN",
    title: "Ghi chép Kinh Pāli & khởi phát tư trào Đại thừa",
    region: "india",
    evidence: "scholarly",
    summary:
      "Truyền thống ghi nhận Tam tạng Pāli được viết ra trên lá buông tại Sri Lanka (thế kỷ 1 TCN). Đồng thời tại Ấn Độ, các bản kinh Bát-nhã sớm, Kim Cương và Pháp Hoa dần thành hình.",
    significance:
      "Các bộ kinh Đại thừa không thay thế mà đối thoại và đào sâu triết lý Duyên khởi – Vô ngã qua ngôn ngữ Tánh Không (Śūnyatā) và tâm Bồ-tát vị tha.",
    sourceNote: "Biên niên sử Dīpavaṃsa / Mahāvaṃsa và nghiên cứu văn bản học Bát-nhã sớm.",
    relatedSuttaId: "diamond-sutra-32",
  },
  {
    id: "luy-lau",
    era: "Thế kỷ 2–3 SCN",
    title: "Trung tâm Phật giáo Luy Lâu (Giao Châu)",
    region: "vietnam",
    evidence: "historical",
    summary:
      "Luy Lâu (Bắc Ninh ngày nay) trở thành một trong những trung tâm giao lưu Phật giáo sớm nhất khu vực Đông Á, tiếp nhận cả thương nhân Ấn Độ lẫn học giả Trung Hoa như Mâu Tử.",
    significance:
      "Phật giáo đến Việt Nam theo đường biển từ khá sớm và hòa quyện tự nhiên với tín ngưỡng bản địa, hình thành hệ thống Tứ Pháp.",
    sourceNote: "Lý Hoặc Luận (Mâu Tử) và các nghiên cứu lịch sử Phật giáo Việt Nam (Nguyễn Lang, Lê Mạnh Thát).",
    relatedSuttaId: "vn-heritage-overview",
  },
  {
    id: "nalanda-heart",
    era: "Thế kỷ 5–7 SCN",
    title: "Đại học Nālandā & Sự lan tỏa của Tâm Kinh, Thiền",
    region: "india",
    evidence: "historical",
    summary:
      "Nālandā phát triển thành trung tâm học thuật quốc tế lớn của Ấn Độ cổ đại, nơi các nhà tư tưởng luận giải sâu về Duyên khởi, Tánh Không và Duy thức. Các bản dịch Hán văn của ngài Huyền Trang (thế kỷ 7) trở nên phổ biến khắp Đông Á.",
    significance:
      "Tạo nên nền tảng học thuật cho Phật giáo Trung Hoa, Việt Nam, Hàn Quốc, Nhật Bản và Tây Tạng.",
    sourceNote: "Ghi chép hành hương của Pháp Hiển, Huyền Trang và di chỉ khảo cổ Nālandā.",
    relatedSuttaId: "heart-sutra",
  },
  {
    id: "platform-sutra",
    era: "Thế kỷ 7–8 SCN",
    title: "Thiền tông Lục Tổ Huệ Năng & Kinh Pháp Bảo Đàn",
    region: "india",
    evidence: "scholarly",
    summary:
      "Tư tưởng trực chỉ tâm tính của Huệ Năng (638–713) lan rộng từ phương Nam Trung Hoa, nhấn mạnh sự tỉnh thức ngay trong sinh hoạt bình thường thay vì hình thức chấp trước.",
    significance:
      "Các bản chép tay phát hiện tại Đôn Hoàng giúp giới nghiên cứu phân biệt rõ lớp văn bản sớm và các bản biên tập đời sau.",
    sourceNote: "Bản Đôn Hoàng và bản Tông Bảo của Kinh Pháp Bảo Đàn.",
    relatedSuttaId: "platform-sutra-mind",
  },
  {
    id: "ly-tran-vn",
    era: "Thế kỷ 11–13",
    title: "Phật giáo thời Lý – Trần & Hộ quốc an dân",
    region: "vietnam",
    evidence: "historical",
    summary:
      "Dưới triều Lý – Trần, Phật giáo đóng vai trò nền tảng văn hóa, giáo dục và đạo đức xã hội; nhiều thiền sư đồng thời là trí thức lớn góp phần ổn định đất nước.",
    significance:
      "Thể hiện nét đặc trưng khoan dung, gắn kết giữa đời sống tinh thần và trách nhiệm cộng đồng của Việt Nam.",
    sourceNote: "Thiền Uyển Tập Anh, Đại Việt Sử Ký Toàn Thư.",
    relatedSuttaId: "vn-heritage-overview",
  },
  {
    id: "truc-lam",
    era: "Năm 1299",
    title: "Phật hoàng Trần Nhân Tông & Thiền phái Trúc Lâm",
    region: "vietnam",
    evidence: "historical",
    summary:
      "Sau hai lần lãnh đạo chống ngoại xâm và nhường ngôi, Trần Nhân Tông xuất gia tại Yên Tử, hợp nhất các dòng thiền đương thời thành Thiền phái Trúc Lâm với tinh thần 'Cư trần lạc đạo'.",
    significance:
      "Di sản tư tưởng nhập thế độc đáo của Việt Nam: tu tập ngay giữa gia đình, công việc và trách nhiệm xã hội bằng tâm không dính mắc.",
    sourceNote: "Cư Trần Lạc Đạo Phú (chữ Nôm), Thượng Sĩ Hành Trạng.",
    relatedSuttaId: "truc-lam-cu-tran",
  },
  {
    id: "modern-revival",
    era: "Thế kỷ 20 – Nay",
    title: "Chấn hưng Phật giáo & Chánh niệm hiện đại",
    region: "vietnam",
    evidence: "historical",
    summary:
      "Phong trào chấn hưng tại Việt Nam từ đầu thế kỷ 20 thúc đẩy phiên dịch kinh điển ra chữ Quốc ngữ. Song song, thực hành chánh niệm và thiền quán được ứng dụng rộng rãi trong giáo dục, tâm lý học và chăm sóc sức khỏe trên toàn thế giới.",
    significance:
      "Tri thức Phật học bước vào kỷ nguyên số hóa (SuttaCentral, CBETA, thư viện mở) giúp mọi lứa tuổi tiếp cận trực tiếp nguồn kinh gốc.",
    sourceNote: "Lịch sử chấn hưng Phật giáo Việt Nam và các dự án số hóa kinh điển quốc tế.",
    relatedSuttaId: "mn-10",
  },
];
