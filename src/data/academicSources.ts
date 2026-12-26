import { SuttaLesson } from "../types/dharma";

export interface AcademicMeta {
  confidencePct: number;
  confidenceLabel: string;
  basisNote: string;
  references: string[];
  citation: string;
}

export const TIMELINE_CONFIDENCE: Record<
  string,
  { pct: number; note: string }
> = {
  "buddha-life": {
    pct: 75,
    note: "Bối cảnh lịch sử được đồng thuận cao; niên đại sinh–mất cụ thể còn sai khác khoảng 80–100 năm giữa các học giả.",
  },
  "first-councils": {
    pct: 60,
    note: "Ghi chép truyền thống thống nhất về việc kết tập truyền khẩu; chi tiết từng kỳ còn là giả thuyết văn bản học.",
  },
  ashoka: {
    pct: 95,
    note: "Xác nhận trực tiếp qua nhiều bia đá và trụ đá khảo cổ thế kỷ 3 TCN.",
  },
  "pali-written-mahayana": {
    pct: 80,
    note: "Đối chiếu biên niên sử Sri Lanka và bản thảo cổ Gandhāra/Đôn Hoàng.",
  },
  "luy-lau": {
    pct: 85,
    note: "Chứng cứ văn bản cổ (Lý Hoặc Luận) và nghiên cứu sử học Phật giáo Việt Nam.",
  },
  "nalanda-heart": {
    pct: 90,
    note: "Xác nhận qua di chỉ khảo cổ Nālandā và sử liệu hành hương thế kỷ 5–7.",
  },
  "platform-sutra": {
    pct: 80,
    note: "So sánh bản chép tay Đôn Hoàng sớm với các bản biên tập Tống–Nguyên.",
  },
  "ly-tran-vn": {
    pct: 90,
    note: "Tư liệu bia ký, Thiền Uyển Tập Anh và chính sử triều Lý–Trần.",
  },
  "truc-lam": {
    pct: 95,
    note: "Ghi nhận rõ ràng qua chính sử Đại Việt và tác phẩm Nôm của Trần Nhân Tông.",
  },
  "modern-revival": {
    pct: 95,
    note: "Tư liệu lịch sử cận–hiện đại và ấn phẩm xuất bản được lưu trữ đầy đủ.",
  },
};

export function getLessonAcademicMeta(lesson: SuttaLesson): AcademicMeta {
  const isVnHistory =
    lesson.id === "vn-heritage-overview" || lesson.id === "truc-lam-cu-tran";
  const isZenOrMahayana = [
    "heart-sutra",
    "diamond-sutra-32",
    "lotus-expedient",
    "platform-sutra-mind",
  ].includes(lesson.id);

  if (lesson.id === "truc-lam-cu-tran") {
    return {
      confidencePct: 90,
      confidenceLabel: "Đồng thuận học thuật cao",
      basisNote:
        "Ước lượng dựa trên văn bản Nôm Cư Trần Lạc Đạo Phú và sử liệu triều Trần; phần bài giảng & thực tập hiện đại là diễn giải biên soạn mới.",
      references: [
        "Trần Nhân Tông, Cư Trần Lạc Đạo Phú (văn bản Nôm, thế kỷ XIII–XIV).",
        "Nguyễn Lang, Việt Nam Phật Giáo Sử Luận (NXB Văn Học).",
      ],
      citation: `Trần Nhân Tông, “${lesson.title}” (${lesson.refCode}), ${lesson.collection}. Bản tổng hợp học tập trên Tuệ Giác.`,
    };
  }

  if (lesson.id === "vn-heritage-overview") {
    return {
      confidencePct: 85,
      confidenceLabel: "Đồng thuận học thuật khá cao",
      basisNote:
        "Các mốc Luy Lâu, Lý–Trần và Chấn hưng có sử liệu đối chiếu; chi tiết truyền thuyết dân gian sớm được tách biệt rõ.",
      references: [
        "Thiền Uyển Tập Anh (tài liệu lịch sử Thiền tông Việt Nam).",
        "Lê Mạnh Thát, Lịch Sử Phật Giáo Việt Nam.",
        "Nguyễn Lang, Việt Nam Phật Giáo Sử Luận.",
      ],
      citation: `“${lesson.title}” (${lesson.refCode}), ${lesson.collection}. Tham khảo Thiền Uyển Tập Anh & sử liệu Phật giáo Việt Nam.`,
    };
  }

  if (isZenOrMahayana) {
    return {
      confidencePct: 82,
      confidenceLabel: "Đối chiếu văn bản cổ Hán–Phạn",
      basisNote:
        "Nội dung trích yếu bám sát các bản kinh lưu hành rộng rãi (Taishō / Đôn Hoàng); niên đại biên tập gốc và lời giải đời sống có độ ước lượng nhất định.",
      references: [
        `${lesson.collection} (${lesson.refCode}), tra cứu đối chiếu tại CBETA / Taishō Tripiṭaka.`,
        "Các bản dịch tiếng Việt và nghiên cứu văn bản học hiện đại.",
      ],
      citation: `${lesson.title} (${lesson.paliTitle}), mã ${lesson.refCode}, thuộc ${lesson.collection} (đối chiếu CBETA).`,
    };
  }

  // Canonical Pāli Nikāya
  return {
    confidencePct: isVnHistory ? 85 : 88,
    confidenceLabel: "Đối chiếu Nikāya / Āgama",
    basisNote:
      "Ước lượng đồng thuận học thuật cho cốt lõi lời dạy dựa trên đối chiếu Pāli Nikāya (PTS/SuttaCentral) và Hán A-hàm; phần diễn giải ứng dụng là biên soạn mới.",
    references: [
      `${lesson.paliTitle} (${lesson.refCode}), thuộc ${lesson.collection}.`,
      "Đối chiếu ấn bản Pali Text Society (PTS) & dự án SuttaCentral.",
      "Tham khảo bản dịch Việt (HT. Thích Minh Châu / các bản đối chiếu hiện đại).",
    ],
    citation: `${lesson.paliTitle} — “${lesson.title}” (${lesson.refCode}), ${lesson.collection}. Đối chiếu PTS / SuttaCentral.`,
  };
}
