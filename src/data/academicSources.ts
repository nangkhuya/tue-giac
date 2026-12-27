import { SuttaLesson } from "../types/dharma";

export interface ConfidenceAxis {
  label: string;
  pct: number;
  note: string;
}

export interface OriginalSourceEntry {
  edition: string;
  ref: string;
  url?: string;
  note: string;
}

export interface ContentLayers {
  canonical: string;
  scholarlyNote: string;
  adaptation: string;
}

export interface AcademicMeta {
  confidencePct: number;
  confidenceLabel: string;
  basisNote: string;
  references: string[];
  citation: string;
  isAdvancedDetailed?: boolean;
  breakdown?: ConfidenceAxis[];
  originalSources?: OriginalSourceEntry[];
  layers?: ContentLayers;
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

interface AdvancedProfile {
  confidencePct: number;
  confidenceLabel: string;
  basisNote: string;
  breakdown: ConfidenceAxis[];
  originalSources: OriginalSourceEntry[];
  layers: ContentLayers;
  references: string[];
  citation: string;
}

const ADVANCED_ACADEMIC_PROFILES: Record<string, AdvancedProfile> = {
  "mn-10": {
    confidencePct: 89,
    confidenceLabel: "Đồng thuận học thuật cao (đa tạng)",
    basisNote:
      "Khung Bốn Niệm Xứ được xác nhận vững chắc qua cả Pāli Nikāya lẫn hai bản Hán A-hàm (MĀ 98, EĀ 12.1). Khác biệt nhỏ nằm ở danh mục chi tiết các phép quán pháp và phần Tứ Thánh Đế mở rộng ở DN 22.",
    breakdown: [
      {
        label: "Truyền thừa văn bản",
        pct: 90,
        note: "Bảo tồn ổn định trong Trung Bộ Kinh (PTS M i 55–63) và truyền thống khẩu truyền Theravāda.",
      },
      {
        label: "Đối chiếu song song",
        pct: 88,
        note: "Tương ứng cấu trúc cốt lõi với Trung A-hàm 98 (MĀ 98) và Tăng Nhất A-hàm 12.1 (EĀ 12.1).",
      },
      {
        label: "Quy chiếu bối cảnh",
        pct: 89,
        note: "Học giả đồng thuận cao về tầng giáo lý sơ kỳ; thứ tự biên tập các tiểu mục có giả thuyết phát triển dần.",
      },
    ],
    originalSources: [
      {
        edition: "Pāli Nikāya (PTS / Mahāsaṅgīti)",
        ref: "MN 10 · M i 55–63",
        url: "https://suttacentral.net/mn10/pli/ms",
        note: "Văn bản gốc Pāli Satipaṭṭhāna Sutta.",
      },
      {
        edition: "Hán tạng (Taishō T.26)",
        ref: "MĀ 98 · Niệm Xứ Kinh",
        url: "https://suttacentral.net/ma98/lzh/taisho",
        note: "Bản song song thuộc hệ Nhất Thiết Hữu Bộ (Trung A-hàm).",
      },
      {
        edition: "Đối chiếu mở rộng (Pāli)",
        ref: "DN 22 · D ii 290–315",
        url: "https://suttacentral.net/dn22/pli/ms",
        note: "Bản Đại Niệm Xứ có bổ sung giải thích chi tiết Tứ Thánh Đế.",
      },
    ],
    layers: {
      canonical: "Bốn nền tảng chánh niệm (Thân, Thọ, Tâm, Pháp) và cấu trúc lặp lại ‘tỉnh giác, không tham ưu’.",
      scholarlyNote: "So sánh văn bản học (Anālayo) chỉ ra phần quán hơi thở, oai nghi, thọ, tâm được bảo tồn gần như đồng nhất giữa các bộ phái.",
      adaptation: "Lời giảng đời sống và bài thực tập 5 phút trên Tuệ Giác là nội dung biên soạn mới, không phải trích nguyên văn kinh.",
    },
    references: [
      "HT. Thích Minh Châu (dịch), Trung Bộ Kinh — Kinh Niệm Xứ (MN 10).",
      "Bhikkhu Anālayo, Satipaṭṭhāna: The Direct Path to Realization (Windhorse, 2003).",
      "Bhikkhu Ñāṇamoli & Bhikkhu Bodhi, The Middle Length Discourses of the Buddha.",
    ],
    citation:
      "Satipaṭṭhāna Sutta (MN 10, PTS M i 55–63), Trung Bộ Kinh. Đối chiếu MĀ 98 (T.26) & DN 22. Nguồn tra cứu: SuttaCentral / PTS.",
  },

  "sn-56-11": {
    confidencePct: 86,
    confidenceLabel: "Đồng thuận cao về giáo lý cốt lõi",
    basisNote:
      "Trung Đạo, Tứ Thánh Đế và Bát Thánh Đạo xuất hiện đồng nhất trong nhiều bộ phái cổ (Pāli, Nhất Thiết Hữu Bộ, Pháp Tạng Bộ). Nghi thức lặp lại và chi tiết chư thiên hoan hỷ mang dấu ấn biên tập văn bản truyền tụng.",
    breakdown: [
      {
        label: "Truyền thừa văn bản",
        pct: 85,
        note: "Bảo tồn trong Tương Ưng Bộ (PTS S v 420–424) và Luật tạng Mahāvagga (Kd 1.6).",
      },
      {
        label: "Đối chiếu song song",
        pct: 90,
        note: "Tương ứng SĀ 379 (Tạp A-hàm), EĀ 24.5 và các bản Phạn–Tạng Catuṣpariṣatsūtra.",
      },
      {
        label: "Quy chiếu bối cảnh",
        pct: 83,
        note: "Được truyền thống tôn nhận là bài pháp đầu tiên; niên đại câu chữ cụ thể được xem là lớp biên tập sớm.",
      },
    ],
    originalSources: [
      {
        edition: "Pāli Nikāya (PTS / Mahāsaṅgīti)",
        ref: "SN 56.11 · S v 420–424",
        url: "https://suttacentral.net/sn56.11/pli/ms",
        note: "Nguyên bản Pāli Dhammacakkappavattana Sutta.",
      },
      {
        edition: "Hán tạng (Taishō T.99)",
        ref: "SĀ 379 · Tạp A-hàm 379",
        url: "https://suttacentral.net/sa379/lzh/taisho",
        note: "Bản song song hệ Nhất Thiết Hữu Bộ về Chuyển Pháp Luân.",
      },
      {
        edition: "Luật tạng Pāli (Vinaya)",
        ref: "Kd 1.6 · Vin i 10–12",
        url: "https://suttacentral.net/pli-tv-kd1/pli/ms",
        note: "Trình bày bài pháp trong bối cảnh vườn Nai (Isipatana).",
      },
    ],
    layers: {
      canonical: "Hai cực đoan cần tránh, Trung Đạo (Bát Thánh Đạo), và ba chuyển mười hai hành của Tứ Thánh Đế.",
      scholarlyNote: "Giới nghiên cứu phân biệt giữa khung giáo lý cốt lõi (rất cổ) và phần nghi thức tán thán chư thiên (có thể được thêm sau).",
      adaptation: "Cách diễn đạt gần gũi về ‘hiểu khổ để gỡ nút’ là phần diễn giải giáo dục trên Tuệ Giác.",
    },
    references: [
      "HT. Thích Minh Châu (dịch), Tương Ưng Bộ Kinh — Kinh Chuyển Pháp Luân (SN 56.11).",
      "Bhikkhu Bodhi, The Connected Discourses of the Buddha (Wisdom Publications).",
      "K. R. Norman, ‘The Four Noble Truths’ trong Collected Papers, tập 2.",
    ],
    citation:
      "Dhammacakkappavattana Sutta (SN 56.11, PTS S v 420–424), Tương Ưng Bộ Kinh. Đối chiếu SĀ 379 (T.99) & Vin i 10–12.",
  },

  "sn-12-15": {
    confidencePct: 91,
    confidenceLabel: "Đồng thuận rất cao (liên truyền thống)",
    basisNote:
      "Là một trong số ít bài kinh sơ kỳ vừa được giữ nguyên trong Pāli Nikāya và Hán A-hàm, vừa được ngài Long Thọ (Nāgārjuna) trích dẫn trực tiếp bằng tiếng Phạn trong Trung Luận (thế kỷ II–III CN).",
    breakdown: [
      {
        label: "Truyền thừa văn bản",
        pct: 92,
        note: "Văn bản ngắn, súc tích, ít dấu hiệu biên tập nối dài (PTS S ii 16–17).",
      },
      {
        label: "Đối chiếu song song",
        pct: 94,
        note: "Khớp chặt với Tạp A-hàm 301 (SĀ 301) và bản Phạn Kātyāyanāvavāda.",
      },
      {
        label: "Quy chiếu bối cảnh",
        pct: 87,
        note: "Chứng thực lịch sử sớm qua việc Long Thọ dẫn chứng trong Mūlamadhyamakakārikā 15.7.",
      },
    ],
    originalSources: [
      {
        edition: "Pāli Nikāya (PTS / Mahāsaṅgīti)",
        ref: "SN 12.15 · S ii 16–17",
        url: "https://suttacentral.net/sn12.15/pli/ms",
        note: "Nguyên bản Pāli Kaccānagotta Sutta.",
      },
      {
        edition: "Hán tạng (Taishō T.99)",
        ref: "SĀ 301 · Tạp A-hàm 301",
        url: "https://suttacentral.net/sa301/lzh/taisho",
        note: "Bản song song Hóa Địa Ca-chiên-diên kinh.",
      },
      {
        edition: "Luận điển Đại thừa (Phạn)",
        ref: "MMK 15.7 (Kātyāyanāvavāda)",
        note: "Long Thọ dẫn tên kinh để nối kết Trung Đạo với Tánh Không (không đồng nhất toàn bộ chú giải).",
      },
    ],
    layers: {
      canonical: "Thế giới thường nương hai cực đoan ‘có’ và ‘không’; Như Lai giảng pháp ở giữa qua Duyên khởi.",
      scholarlyNote: "Tách biệt rõ nghĩa giải thoát vô ngã ở SN 12.15 với cách phát triển triết học Trung Quán của Long Thọ vài thế kỷ sau.",
      adaptation: "Ví dụ đời sống về tránh suy nghĩ trắng–đen là phần biên soạn minh họa hiện đại.",
    },
    references: [
      "HT. Thích Minh Châu (dịch), Tương Ưng Bộ Kinh — Kinh Kaccānagotta (SN 12.15).",
      "Nāgārjuna, Mūlamadhyamakakārikā 15.7 (đối chiếu bản Phạn Kātyāyanāvavāda).",
      "Bhikkhu Bodhi, The Connected Discourses of the Buddha.",
    ],
    citation:
      "Kaccānagotta Sutta (SN 12.15, PTS S ii 16–17), Tương Ưng Bộ Kinh. Đối chiếu SĀ 301 (T.99) & MMK 15.7.",
  },

  "sn-46-55": {
    confidencePct: 84,
    confidenceLabel: "Đồng thuận khá cao (đối chiếu nội bộ Pāli)",
    basisNote:
      "Năm ẩn dụ mặt nước cho năm triền cái được xác nhận rõ ở cả SN 46.55 lẫn AN 5.193 trong hệ Pāli; tuy nhiên ít có bản Hán A-hàm độc lập song song hoàn chỉnh hơn các kinh chủ chốt khác.",
    breakdown: [
      {
        label: "Truyền thừa văn bản",
        pct: 87,
        note: "Bảo tồn mạch lạc trong Tương Ưng Giác Chi (PTS S v 121–126).",
      },
      {
        label: "Đối chiếu song song",
        pct: 78,
        note: "Trùng khớp cụm 5 ví dụ nước với AN 5.193; chưa có bản A-hàm độc lập tương đương toàn văn.",
      },
      {
        label: "Quy chiếu bối cảnh",
        pct: 86,
        note: "Bối cảnh đối thoại với bà-la-môn Saṅgārava phù hợp phong cách kinh điển sơ kỳ.",
      },
    ],
    originalSources: [
      {
        edition: "Pāli Nikāya (PTS / Mahāsaṅgīti)",
        ref: "SN 46.55 · S v 121–126",
        url: "https://suttacentral.net/sn46.55/pli/ms",
        note: "Nguyên bản Pāli Saṅgārava Sutta.",
      },
      {
        edition: "Đối chiếu nội bộ Pāli",
        ref: "AN 5.193 · A iii 230–236",
        url: "https://suttacentral.net/an5.193/pli/ms",
        note: "Bản song song cùng sử dụng 5 ẩn dụ mặt nước cho 5 triền cái.",
      },
    ],
    layers: {
      canonical: "Hình ảnh nước pha màu, nước sôi, rong rêu, gió lắc, nước đục trong bóng tối tương ứng 5 chướng ngại.",
      scholarlyNote: "Cấu trúc đối thoại hỏi–đáp lặp lại phản ánh kỹ thuật nhớ truyền khẩu của Tăng đoàn sơ kỳ.",
      adaptation: "Liên hệ giữa 5 trạng thái mặt nước với điện thoại, lo âu công việc là diễn giải ứng dụng mới.",
    },
    references: [
      "HT. Thích Minh Châu (dịch), Tương Ưng Bộ Kinh — Kinh Saṅgārava (SN 46.55).",
      "Đối chiếu Tăng Chi Bộ Kinh — Kinh Saṅgārava (AN 5.193).",
      "Bhikkhu Bodhi, The Connected Discourses of the Buddha.",
    ],
    citation:
      "Saṅgārava Sutta (SN 46.55, PTS S v 121–126), Tương Ưng Bộ Kinh. Đối chiếu AN 5.193 (A iii 230–236).",
  },

  "mn-118": {
    confidencePct: 88,
    confidenceLabel: "Đồng thuận học thuật cao (đa tạng)",
    basisNote:
      "Mười sáu bước quán hơi thở chia làm bốn nhóm (Thân – Thọ – Tâm – Pháp) được bảo tồn bền vững qua MN 118, Tương Ưng Hơi Thở (SN 54) và các bản Hán Tạp A-hàm (SĀ 810–815).",
    breakdown: [
      {
        label: "Truyền thừa văn bản",
        pct: 90,
        note: "Văn bản rõ ràng trong Trung Bộ Kinh (PTS M iii 78–88), đóng vai trò cẩm nang thiền tập cốt lõi.",
      },
      {
        label: "Đối chiếu song song",
        pct: 89,
        note: "Khớp hệ thống 16 bước với Tạp A-hàm SĀ 810–815 và Tương Ưng Bộ SN 54.1–20.",
      },
      {
        label: "Quy chiếu bối cảnh",
        pct: 85,
        note: "Khung kể chuyện đêm trăng rằm cuối mùa an cư có vài khác biệt nhỏ giữa các bản truyền thừa.",
      },
    ],
    originalSources: [
      {
        edition: "Pāli Nikāya (PTS / Mahāsaṅgīti)",
        ref: "MN 118 · M iii 78–88",
        url: "https://suttacentral.net/mn118/pli/ms",
        note: "Nguyên bản Pāli Ānāpānasati Sutta.",
      },
      {
        edition: "Tương Ưng Bộ (Pāli)",
        ref: "SN 54.13 · S v 328–333",
        url: "https://suttacentral.net/sn54.13/pli/ms",
        note: "Trình bày lại 16 phép niệm hơi thở nối với Bốn Niệm Xứ và Bảy Giác Chi.",
      },
      {
        edition: "Hán tạng (Taishō T.99)",
        ref: "SĀ 810 · Tạp A-hàm 810",
        url: "https://suttacentral.net/sa810/lzh/taisho",
        note: "Bản song song Ānāpāna trong hệ Nhất Thiết Hữu Bộ.",
      },
    ],
    layers: {
      canonical: "16 bước theo dõi hơi thở nối liền Bốn Niệm Xứ (Satipaṭṭhāna) và Bảy Giác Chi (Bojjhaṅga).",
      scholarlyNote: "Cách hiểu từng từ Pāli như ‘passambhayaṃ kāyasaṅkhāraṃ’ có vài sắc thái khác nhau giữa chú giải cổ (Visuddhimagga) và giảng giải hiện đại.",
      adaptation: "Hướng dẫn thở nhẹ 5 phút cho người bận rộn là biên soạn thực hành đời thường trên Tuệ Giác.",
    },
    references: [
      "HT. Thích Minh Châu (dịch), Trung Bộ Kinh — Kinh Nhập Tức Xuất Tức Niệm (MN 118).",
      "Bhikkhu Anālayo, Mindfulness of Breathing: A Practice Guide and Translations (2019).",
      "Đối chiếu Tạp A-hàm SĀ 810–815 (T.99).",
    ],
    citation:
      "Ānāpānasati Sutta (MN 118, PTS M iii 78–88), Trung Bộ Kinh. Đối chiếu SN 54.13 & SĀ 810 (T.99).",
  },

  "heart-sutra": {
    confidencePct: 74,
    confidenceLabel: "Văn bản Hán rõ ràng · Nguồn gốc còn tranh luận",
    basisNote:
      "Bản 260 chữ Hán do ngài Huyền Trang dịch (T.251, thế kỷ VII) được lưu trữ chắc chắn. Tuy nhiên, giới văn bản học hiện đại vẫn thảo luận giả thuyết kinh vốn được biên soạn từ bản Bát-nhã 25.000 câu bằng tiếng Hán trước khi dịch ngược sang Phạn.",
    breakdown: [
      {
        label: "Văn bản Hán hiện tồn",
        pct: 94,
        note: "T.251 (bản Huyền Trang) và T.250 được bảo tồn rõ qua mộc bản và bản chép tay Đôn Hoàng.",
      },
      {
        label: "Đối chiếu Phạn–Hán",
        pct: 68,
        note: "Cấu trúc đoạn trung tâm trùng với Ma-ha Bát-nhã Ba-la-mật Kinh (T.223); bản Phạn dài có thêm khung thoại.",
      },
      {
        label: "Giả thuyết biên tập gốc",
        pct: 60,
        note: "Nghiên cứu của Jan Nattier (1992) nêu giả thuyết gốc Hán; một số học giả khác vẫn ủng hộ nguồn gốc Ấn Độ.",
      },
    ],
    originalSources: [
      {
        edition: "Hán tạng Đại chính (Taishō)",
        ref: "T.251 · Bát-nhã Tâm Kinh (Huyền Trang)",
        url: "https://cbetaonline.dila.edu.tw/zh/T08n0251",
        note: "Bản dịch 260 chữ Hán lưu hành rộng rãi tại Việt Nam và Đông Á.",
      },
      {
        edition: "Đối chiếu Hán tạng sớm hơn",
        ref: "T.250 · Đại Minh Chú Kinh",
        url: "https://cbetaonline.dila.edu.tw/zh/T08n0250",
        note: "Bản cổ hơn thường được quy cho Cưu-ma-la-thập (Kumārajīva).",
      },
      {
        edition: "Nguồn song song Đại thừa",
        ref: "T.223 · Pañcaviṃśati",
        note: "Đoạn ‘Sắc bất dị không…’ xuất hiện tương đương trong kinh Bát-nhã 25.000 câu.",
      },
    ],
    layers: {
      canonical: "Câu cốt lõi ‘Sắc tức thị không, không tức thị sắc’ từ bản T.251.",
      scholarlyNote: "Cần phân biệt rạch ròi giữa niên đại văn bản Đại thừa (sau thế kỷ I–VII CN) và kinh điển Nikāya sơ kỳ; không đồng nhất giản đơn Tánh Không với Vô ngã sơ kỳ.",
      adaptation: "Cách gợi ý ‘tương tức’ (nương nhau mà có) là lối diễn giải sư phạm dễ tiếp cận cho người đọc hôm nay.",
    },
    references: [
      "Taishō Tripiṭaka T.251 (bản dịch Huyền Trang, tra cứu tại CBETA).",
      "Jan Nattier, ‘The Heart Sūtra: A Chinese Apocryphal Text?’, JIABS 15.2 (1992).",
      "Edward Conze, Buddhist Wisdom Books (Allen & Unwin).",
    ],
    citation:
      "Prajñāpāramitā Hṛdaya Sūtra (Bát-nhã Tâm Kinh), bản dịch Huyền Trang, T.251 (Taishō Tripiṭaka / CBETA).",
  },

  "vn-heritage-overview": {
    confidencePct: 83,
    confidenceLabel: "Đồng thuận khá cao (tư liệu lịch sử phân lớp)",
    basisNote:
      "Giai đoạn Lý–Trần, Trúc Lâm Yên Tử và Chấn hưng thế kỷ XX có sử liệu, bia ký và ấn phẩm xác thực rất cao (~90–95%). Giai đoạn sớm ở Giao Châu / Luy Lâu kết hợp dữ kiện thương mại – văn bản với truyền thuyết dân gian.",
    breakdown: [
      {
        label: "Giao Châu & Luy Lâu sớm",
        pct: 72,
        note: "Lý Hoặc Luận (thế kỷ II–III) xác nhận trung tâm Phật học sớm; truyền thuyết Tứ Pháp mang lớp dân gian.",
      },
      {
        label: "Triều Lý–Trần & Trúc Lâm",
        pct: 91,
        note: "Khẳng định qua bia ký, Thiền Uyển Tập Anh, chính sử Đại Việt và tác phẩm Nôm Trần Nhân Tông.",
      },
      {
        label: "Cận–hiện đại (Chấn hưng)",
        pct: 94,
        note: "Báo chí, học viện Phật học và tư liệu lưu trữ thế kỷ XX rất đầy đủ.",
      },
    ],
    originalSources: [
      {
        edition: "Cổ thư Giao Châu",
        ref: "Mâu Tử · Lý Hoặc Luận (TK II–III)",
        note: "Văn bản sớm nhất phản ánh sinh hoạt Phật giáo và đối thoại tư tưởng tại Giao Châu.",
      },
      {
        edition: "Sử liệu Thiền tông Việt Nam",
        ref: "Thiền Uyển Tập Anh (TK XIV)",
        note: "Ghi chép truyền thừa các thiền sư Việt Nam từ thời Bắc thuộc đến Lý–Trần.",
      },
      {
        edition: "Văn thơ Nôm triều Trần",
        ref: "Cư Trần Lạc Đạo Phú (Trần Nhân Tông)",
        note: "Tư liệu gốc về tinh thần nhập thế của Thiền phái Trúc Lâm Yên Tử.",
      },
    ],
    layers: {
      canonical: "Các mốc dữ kiện đối chiếu từ bia ký, Thiền Uyển Tập Anh và chính sử Đại Việt.",
      scholarlyNote: "Cần tách bạch giả thuyết học thuật (như niên đại chính xác của Khâu-đà-la hay Tì-ni-đa-lưu-chi) khỏi huyền sử dân gian.",
      adaptation: "Bài tổng quan trên Tuệ Giác được cô đọng theo hướng dễ đọc cho nhiều thế hệ, không thay thế chuyên khảo sử học.",
    },
    references: [
      "Lê Mạnh Thát, Lịch Sử Phật Giáo Việt Nam & Thiền Uyển Tập Anh (khảo cứu).",
      "Nguyễn Lang, Việt Nam Phật Giáo Sử Luận (NXB Văn Học).",
      "Đại Việt Sử Ký Toàn Thư (các đoạn ghi về triều Lý–Trần).",
    ],
    citation:
      "Tổng quan Lịch sử Phật giáo Việt Nam — tham khảo Thiền Uyển Tập Anh, Nguyễn Lang (Việt Nam Phật Giáo Sử Luận) & Lê Mạnh Thát.",
  },

  "an-4-125": {
    confidencePct: 81,
    confidenceLabel: "Đồng thuận khá cao · Góc nhìn ứng dụng",
    basisNote:
      "Nội dung thực hành Bốn Tâm Vô Lượng (Từ, Bi, Hỷ, Xả) bám sát cấu trúc Pāli Nikāya (AN 4.125–126). Lưu ý bài giảng trên Tuệ Giác tập trung khía cạnh tình thương tỉnh thức trong đời sống cộng đồng, lược giản phần vũ trụ quan tái sanh Phạm thiên trong nguyên bản.",
    breakdown: [
      {
        label: "Truyền thừa văn bản",
        pct: 86,
        note: "Bảo tồn rõ trong Tăng Chi Bộ Kinh (PTS A ii 128–129).",
      },
      {
        label: "Đối chiếu song song",
        pct: 79,
        note: "Liên hệ chặt với AN 4.126, SN 46.54 và Snp 1.8 về chủ đề tâm Từ (mettā).",
      },
      {
        label: "Sát nghĩa phần ứng dụng",
        pct: 78,
        note: "Bài giảng chủ động rút ý đạo đức–cộng đồng và lược bỏ chi tiết tái sanh cõi trời để hợp mọi lứa tuổi.",
      },
    ],
    originalSources: [
      {
        edition: "Pāli Nikāya (PTS / Mahāsaṅgīti)",
        ref: "AN 4.125 · A ii 128–129",
        url: "https://suttacentral.net/an4.125/pli/ms",
        note: "Nguyên bản Pāli Paṭhamamettā Sutta.",
      },
      {
        edition: "Đối chiếu liền kề (Pāli)",
        ref: "AN 4.126 · A ii 129–130",
        url: "https://suttacentral.net/an4.126/pli/ms",
        note: "Bản Dutiyamettā nối tiếp chủ đề rải tâm Từ và quán chiếu ngũ uẩn.",
      },
    ],
    layers: {
      canonical: "Thực hành rải tâm Từ, Bi, Hỷ, Xả đến khắp phương hướng như nền tảng tâm an hòa.",
      scholarlyNote: "Trong ngữ cảnh gốc, AN 4.125 bàn đến quả vị tái sanh cõi Phạm thiên (brahmaloka) và con đường vượt khỏi chấp thủ.",
      adaptation: "Cách diễn đạt ‘tình thương đi cùng trí tuệ trong cộng đồng’ là phần ứng dụng nhân văn của Tuệ Giác.",
    },
    references: [
      "HT. Thích Minh Châu (dịch), Tăng Chi Bộ Kinh — Chương Bốn Pháp (AN 4.125).",
      "Bhikkhu Bodhi, The Numerical Discourses of the Buddha (Wisdom Publications).",
      "SuttaCentral (đối chiếu AN 4.125 & AN 4.126).",
    ],
    citation:
      "Paṭhamamettā Sutta (AN 4.125, PTS A ii 128–129), Tăng Chi Bộ Kinh. Đối chiếu AN 4.126 (SuttaCentral / PTS).",
  },

  "mn-117-mahacattarisaka": {
    confidencePct: 85,
    confidenceLabel: "Đồng thuận cao (có lớp phân tích Abhidharma)",
    basisNote:
      "Vai trò tương hỗ của ba chi phần Chánh kiến, Chánh tinh tấn và Chánh niệm ‘đi quanh và hỗ trợ’ từng chi phần Bát Thánh Đạo được xác nhận rõ trong cả MN 117 lẫn Trung A-hàm 189 (MĀ 189). Một số học giả nhận thấy phần phân đôi ‘hiệp thế / siêu thế’ mang nét hệ thống hóa sớm hướng về Vi Diệu Pháp.",
    breakdown: [
      {
        label: "Truyền thừa văn bản",
        pct: 88,
        note: "Bảo tồn đầy đủ trong Trung Bộ Kinh (PTS M iii 71–78).",
      },
      {
        label: "Đối chiếu song song",
        pct: 87,
        note: "Khớp sát cấu trúc với Trung A-hàm 189 (Thánh Đạo Kinh, T.26).",
      },
      {
        label: "Độ cổ niên đại chi tiết",
        pct: 80,
        note: "Hệ thống phân loại lậu/vô lậu và 20 cặp thiện–bất thiện được xem là lớp phân tích phát triển tinh tế hơn.",
      },
    ],
    originalSources: [
      {
        edition: "Pāli Nikāya (PTS / Mahāsaṅgīti)",
        ref: "MN 117 · M iii 71–78",
        url: "https://suttacentral.net/mn117/pli/ms",
        note: "Nguyên bản Pāli Mahācattārīsaka Sutta (Đại Bốn Mươi).",
      },
      {
        edition: "Hán tạng (Taishō T.26)",
        ref: "MĀ 189 · Trung A-hàm 189",
        url: "https://suttacentral.net/ma189/lzh/taisho",
        note: "Bản song song Thánh Đạo Kinh thuộc hệ Nhất Thiết Hữu Bộ.",
      },
    ],
    layers: {
      canonical: "Chánh kiến thấy đúng sai, Chánh tinh tấn buông cái hại nuôi cái lành, Chánh niệm biết rõ tiến trình.",
      scholarlyNote: "So sánh với MĀ 189 (Anālayo, 2011) giúp thấy rõ những chỗ trùng khớp chặt và một vài chi tiết diễn giải khác nhau giữa hai bộ phái.",
      adaptation: "Cách tóm lược thành ‘ba người bạn đồng hành’ trong sinh hoạt hằng ngày là diễn giải sư phạm biên soạn mới.",
    },
    references: [
      "HT. Thích Minh Châu (dịch), Trung Bộ Kinh — Kinh Đại Bốn Mươi (MN 117).",
      "Bhikkhu Anālayo, A Comparative Study of the Majjhima-nikāya (Dharma Drum, 2011).",
      "Đối chiếu Trung A-hàm MĀ 189 (T.26).",
    ],
    citation:
      "Mahācattārīsaka Sutta (MN 117, PTS M iii 71–78), Trung Bộ Kinh. Đối chiếu MĀ 189 (T.26).",
  },

  "sn-22-95": {
    confidencePct: 90,
    confidenceLabel: "Đồng thuận rất cao (Pāli · Hán · Phạn)",
    basisNote:
      "Năm hình ảnh thơ về ngũ uẩn (bọt nước, bong bóng, ảo ảnh, thân chuối, trò ảo thuật) được bảo tồn thống nhất trong Pāli Nikāya (SN 22.95), Hán Tạp A-hàm (SĀ 265) và mảnh bản thảo Phạn tại Trung Á.",
    breakdown: [
      {
        label: "Truyền thừa văn bản",
        pct: 91,
        note: "Văn xuôi xen kệ cổ rõ nét trong Tương Ưng Bộ (PTS S iii 140–143).",
      },
      {
        label: "Đối chiếu song song",
        pct: 92,
        note: "Khớp chặt với Tạp A-hàm 265 (SĀ 265) và mảnh bản thảo Phạn cổ.",
      },
      {
        label: "Quy chiếu bối cảnh",
        pct: 87,
        note: "Thường được trích làm cầu nối lịch sử quan trọng bàn về tính rỗng không (suñña) ở kinh điển sơ kỳ.",
      },
    ],
    originalSources: [
      {
        edition: "Pāli Nikāya (PTS / Mahāsaṅgīti)",
        ref: "SN 22.95 · S iii 140–143",
        url: "https://suttacentral.net/sn22.95/pli/ms",
        note: "Nguyên bản Pāli Pheṇapiṇḍūpama Sutta.",
      },
      {
        edition: "Hán tạng (Taishō T.99)",
        ref: "SĀ 265 · Tạp A-hàm 265",
        url: "https://suttacentral.net/sa265/lzh/taisho",
        note: "Bản song song về 5 ẩn dụ bọt nước, bong bóng, ảo ảnh, cây chuối, ảo thuật.",
      },
    ],
    layers: {
      canonical: "Năm ẩn dụ trực quan chỉ ra ngũ uẩn không có lõi cứng bất biến (rỗng, trống, không thực chất).",
      scholarlyNote: "Cần phân biệt chữ ‘suñña’ (trống rỗng bản chất tự ngã) ở SN 22.95 với toàn bộ hệ thống luận lý Śūnyatā Đại thừa sau này.",
      adaptation: "Liên hệ giữa ‘bọt nước’ với cảm xúc trên mạng xã hội và lời khen chê là diễn giải hiện đại của Tuệ Giác.",
    },
    references: [
      "HT. Thích Minh Châu (dịch), Tương Ưng Bộ Kinh — Kinh Bọt Nước (SN 22.95).",
      "Bhikkhu Bodhi, The Connected Discourses of the Buddha (Wisdom Publications).",
      "Đối chiếu Tạp A-hàm SĀ 265 (T.99) tại SuttaCentral.",
    ],
    citation:
      "Pheṇapiṇḍūpama Sutta (SN 22.95, PTS S iii 140–143), Tương Ưng Bộ Kinh. Đối chiếu SĀ 265 (T.99).",
  },
};

export function getConfidenceTone(pct: number): {
  badge: string;
  bar: string;
  text: string;
} {
  if (pct >= 85) {
    return {
      badge:
        "bg-[#1f4a3c]/10 dark:bg-[#89bda8]/15 text-[#1f4a3c] dark:text-[#89bda8] border-[#1f4a3c]/20 dark:border-[#89bda8]/25",
      bar: "bg-[#1f4a3c] dark:bg-[#78ad98]",
      text: "text-[#1f4a3c] dark:text-[#89bda8]",
    };
  }
  if (pct >= 75) {
    return {
      badge:
        "bg-[#8a6a33]/10 dark:bg-[#c9a96e]/15 text-[#8a6a33] dark:text-[#c9a96e] border-[#8a6a33]/25 dark:border-[#c9a96e]/30",
      bar: "bg-[#8a6a33] dark:bg-[#c9a96e]",
      text: "text-[#8a6a33] dark:text-[#c9a96e]",
    };
  }
  return {
    badge:
      "bg-[#4a5a6a]/10 dark:bg-[#9cb1c4]/15 text-[#4a5a6a] dark:text-[#9cb1c4] border-[#4a5a6a]/25 dark:border-[#9cb1c4]/30",
    bar: "bg-[#4a5a6a] dark:bg-[#9cb1c4]",
    text: "text-[#4a5a6a] dark:text-[#9cb1c4]",
  };
}

export function getLessonAcademicMeta(lesson: SuttaLesson): AcademicMeta {
  const advanced = ADVANCED_ACADEMIC_PROFILES[lesson.id];
  if (advanced) {
    return {
      ...advanced,
      isAdvancedDetailed: true,
    };
  }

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
    confidencePct: 88,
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
