export interface HanPaliTermDiff {
  hanViet: string;
  paliTerm: string;
  note: string;
}

export interface HanPaliComparison {
  lessonId: string;
  paliRef: string;
  paliSourceLabel: string;
  paliViText: string;
  paliOriginalHint?: string;
  hanRef: string;
  hanSourceLabel: string;
  hanViText: string;
  hanOriginalHint?: string;
  comparisonNote: string;
  termDiffs: HanPaliTermDiff[];
}

/**
 * Đối chiếu song song giữa bản dịch Pāli–Việt (Nikāya) và bản dịch Hán–Việt (Āgama / Taishō).
 * Ghi chú học thuật: Đây là các đoạn lược dịch đối chiếu phục vụ học tập trên Tuệ Giác,
 * giúp người đọc nhận ra điểm tương đồng và khác biệt sắc thái giữa hai dòng truyền thừa cổ đại.
 */
export const HAN_PALI_COMPARISONS: Record<string, HanPaliComparison> = {
  "mn-10": {
    lessonId: "mn-10",
    paliRef: "MN 10 · M i 55–63",
    paliSourceLabel: "Pāli–Việt · Trung Bộ Kinh",
    paliViText:
      "Này các Tỷ-kheo, đây là con đường duy nhất đưa đến thanh tịnh cho chúng sinh, vượt qua sầu bi, chấm dứt khổ ưu, thành tựu chánh lý và chứng ngộ Niết-bàn: đó là Bốn Niệm Xứ — quán thân trên thân, quán thọ trên thọ, quán tâm trên tâm, quán pháp trên pháp, nhiệt tâm, tỉnh giác, chánh niệm, nhiếp phục tham ưu ở đời.",
    paliOriginalHint: "Ekāyano ayaṃ, bhikkhave, maggo sattānaṃ visuddhiyā… cattāro satipaṭṭhānā.",
    hanRef: "MĀ 98 · T.26 (Trung A-hàm 98)",
    hanSourceLabel: "Hán–Việt · Niệm Xứ Kinh",
    hanViText:
      "Có một con đường đưa chúng sinh thanh tịnh, đoạn trừ sầu bi, diệt khổ ưu, đắc chánh pháp, chứng Niết-bàn: gọi là Tứ Niệm Xứ. Quán thân như thân, quán thọ như thọ, quán tâm như tâm, quán pháp như pháp, tinh cần không phóng dật, điều phục tham ưu thế gian.",
    hanOriginalHint: "有一道淨眾生，度憂畏，滅苦惱，斷啼哭，得正法，謂四念處。",
    comparisonNote:
      "Hai bản thống nhất khung 4 niệm xứ (Thân – Thọ – Tâm – Pháp); khác biệt nhỏ nằm ở danh mục chi tiết các phép quán pháp và một vài đề mục quán thân (hệ MĀ 98 nhấn mạnh quán oai nghi và tứ đại).",
    termDiffs: [
      {
        hanViet: "Tứ niệm xứ (四念處)",
        paliTerm: "cattāro satipaṭṭhānā",
        note: "Nghĩa ‘bốn nơi đặt sự chánh niệm’; ‘xứ’ trong Hán-Việt nhấn mạnh phạm vi trú giữ tâm.",
      },
      {
        hanViet: "Nhất đạo (有一道)",
        paliTerm: "ekāyano maggo",
        note: "Có thể hiểu là ‘con đường trực tiếp / duy nhất’ (tùy truyền thống chú giải).",
      },
      {
        hanViet: "Tinh cần (精勤)",
        paliTerm: "ātāpī",
        note: "Gốc Pāli gợi ý sự ‘cháy sáng bền bỉ’ trong thực hành, không phải gồng ép căng thẳng.",
      },
    ],
  },

  "dn-22-satipatthana": {
    lessonId: "dn-22-satipatthana",
    paliRef: "DN 22 · D ii 290–315",
    paliSourceLabel: "Pāli–Việt · Trường Bộ Kinh",
    paliViText:
      "Vị Tỷ-kheo sống quán thân trên thân… quán thọ trên thọ… quán tâm trên tâm… quán pháp trên pháp (trong đó mở rộng phân tích đầy đủ Tứ Thánh Đế và Bát Thánh Đạo), sống không nương tựa, không chấp thủ bất cứ điều gì ở đời.",
    paliOriginalHint: "Anissito ca viharati, na ca kiñci loke upādiyati.",
    hanRef: "MĀ 98 · T.26 (Trung A-hàm 98)",
    hanSourceLabel: "Hán–Việt · Niệm Xứ Kinh",
    hanViText:
      "Hành giả quán nội thân, ngoại thân, nội ngoại thân… biết rõ sự sinh khởi và hoại diệt của thân thọ tâm pháp, nhờ đó tâm không bám víu vào bất cứ chỗ nào trong thế gian.",
    comparisonNote:
      "Bản Đại Niệm Xứ (DN 22) trong hệ Pāli dài hơn MN 10 và MĀ 98 vì mở rộng chi tiết phần Tứ Thánh Đế; cấu trúc cốt lõi về ‘quán không chấp thủ’ vẫn gặp nhau giữa hai tạng.",
    termDiffs: [
      {
        hanViet: "Bất y chỉ (不依止)",
        paliTerm: "anissito",
        note: "Không nương tựa bám chặt vào quan niệm hay cảm giác nhất thời.",
      },
      {
        hanViet: "Nội ngoại quán",
        paliTerm: "ajjhattaṃ vā bahiddhā vā",
        note: "Chỉ cách quan sát cả trên chính mình lẫn nơi người khác / thế giới xung quanh.",
      },
    ],
  },

  "sn-56-11": {
    lessonId: "sn-56-11",
    paliRef: "SN 56.11 · S v 420–424",
    paliSourceLabel: "Pāli–Việt · Tương Ưng Bộ",
    paliViText:
      "Này các Tỷ-kheo, có hai cực đoan mà người xuất gia không nên đi theo: đắm say khoái lạc giác quan và tự làm khổ thân xác. Tránh cả hai cực đoan ấy là Trung đạo do Như Lai giác ngộ, làm phát sinh mắt thấy, sinh trí tuệ, đưa đến an tịnh, giác ngộ, Niết-bàn.",
    paliOriginalHint: "Majjhimā paṭipadā tathāgatena abhisambuddhā cakkhukaraṇī ñāṇakaraṇī.",
    hanRef: "SĀ 379 · T.99 (Tạp A-hàm 379)",
    hanSourceLabel: "Hán–Việt · Chuyển Pháp Luân",
    hanViText:
      "Có hai biên kiến không nên thân cận: tham đắm dục lạc và tự hành hạ khổ hạnh. Rời hai biên ấy có Trung đạo, hay sinh nhãn, sinh trí, minh giác, chánh đẳng giác, hướng đến tịch tĩnh Niết-bàn.",
    hanOriginalHint: "離此二邊，有中道，生眼、生智、明覺、等覺，趣於涅槃。",
    comparisonNote:
      "Cả Pāli Nikāya lẫn Tạp A-hàm đều giữ chặt trình tự: hai cực đoan → Trung đạo → Tứ Thánh Đế theo 3 chuyển 12 hành. Bản Pāli có thêm phần miêu tả chi tiết hơn về tên gọi các tầng chư thiên.",
    termDiffs: [
      {
        hanViet: "Sinh nhãn (生眼)",
        paliTerm: "cakkhukaraṇī",
        note: "Ẩn dụ về việc mở ra tầm nhìn sáng rõ thấy đúng sự thật.",
      },
      {
        hanViet: "Tịch tĩnh (寂靜)",
        paliTerm: "upasamāya",
        note: "Sự lắng dịu của phiền não, không phải sự im lìm vô cảm.",
      },
    ],
  },

  "sn-12-15": {
    lessonId: "sn-12-15",
    paliRef: "SN 12.15 · S ii 16–17",
    paliSourceLabel: "Pāli–Việt · Tương Ưng Bộ",
    paliViText:
      "Này Kaccāna, thế giới phần lớn nương tựa vào hai cực đoan: ‘có’ và ‘không’. Khi thấy đúng như thật sự sinh khởi của thế gian thì không có ý niệm ‘không’; khi thấy đúng sự diệt tận của thế gian thì không có ý niệm ‘có’. Tránh hai cực đoan ấy, Như Lai thuyết pháp theo Trung đạo.",
    paliOriginalHint: "Sabbaṃ atthī’ti… sabbaṃ natthī’ti… majjhena tathāgato dhammaṃ deseti.",
    hanRef: "SĀ 301 · T.99 (Tạp A-hàm 301)",
    hanSourceLabel: "Hán–Việt · Hóa Địa Ca-chiên-diên",
    hanViText:
      "Người thế gian đều nương hai bên ‘có’ và ‘không’. Quán đúng sự tập khởi của thế gian thì không khởi kiến ‘không’; quán đúng sự diệt của thế gian thì không khởi kiến ‘có’. Lìa hai biên ấy, Như Lai nói Trung đạo.",
    hanOriginalHint: "世間有二邊，所謂有、無… 離於二邊，說於中道。",
    comparisonNote:
      "Một trong những cặp đối chiếu chặt chẽ nhất giữa Nikāya và Āgama; bản Phạn Kātyāyanāvavāda về sau còn được ngài Long Thọ trích dẫn trong Trung Luận (MMK 15.7).",
    termDiffs: [
      {
        hanViet: "Hữu kiến / Vô kiến",
        paliTerm: "atthitā / natthitā",
        note: "Hai lối bám cứng vào sự ‘tồn tại bất biến’ (thường kiến) hoặc ‘hư vô tuyệt đối’ (đoạn kiến).",
      },
      {
        hanViet: "Như thật chính quán",
        paliTerm: "sammappaññāya",
        note: "Nhìn đúng sự vận hành của các điều kiện bằng trí tuệ sáng suốt.",
      },
    ],
  },

  "sn-12-1": {
    lessonId: "sn-12-1",
    paliRef: "SN 12.1 · S ii 1–2",
    paliSourceLabel: "Pāli–Việt · Tương Ưng Bộ",
    paliViText:
      "Này các Tỷ-kheo, Ta sẽ giảng về Duyên khởi. Do vô minh làm duyên mà hành khởi; do hành làm duyên mà thức khởi… cứ như vậy toàn bộ khối khổ đau tập khởi. Khi vô minh lắng dịu không dư tàn thì hành lắng dịu… toàn bộ khối khổ đau chấm dứt.",
    paliOriginalHint: "Paṭiccasamuppādaṃ vo, bhikkhave, desessāmi… avijjāpaccayā saṅkhārā.",
    hanRef: "SĀ 298 · T.99 (Tạp A-hàm 298)",
    hanSourceLabel: "Hán–Việt · Đại Duyên Khởi",
    hanViText:
      "Này các Tỷ-kheo, thế nào là pháp duyên khởi? Này gọi là: cái này có nên cái kia có; cái này sinh nên cái kia sinh. Vô minh duyên hành, hành duyên thức… cho đến thuần đại khổ tụ tập. Cái này không nên cái kia không; cái này diệt nên cái kia diệt.",
    hanOriginalHint: "此有故彼有，此生故彼生；此無故彼無，此滅故彼滅。",
    comparisonNote:
      "Bản Tạp A-hàm 298 nêu rõ công thức 4 vế nổi tiếng ‘此有故彼有…’ (cái này có nên cái kia có) ngay đầu phần giảng 12 nhân duyên.",
    termDiffs: [
      {
        hanViet: "Duyên khởi (緣起)",
        paliTerm: "paṭiccasamuppāda",
        note: "Sự phát sinh do nương tựa vào nhiều điều kiện cùng lúc.",
      },
      {
        hanViet: "Hành (行)",
        paliTerm: "saṅkhārā",
        note: "Các xu hướng tạo tác của thân–khẩu–ý (không chỉ nghĩa ‘đi lại’ hay ‘làm việc’).",
      },
    ],
  },

  "sn-22-59": {
    lessonId: "sn-22-59",
    paliRef: "SN 22.59 · S iii 66–68",
    paliSourceLabel: "Pāli–Việt · Tương Ưng Bộ",
    paliViText:
      "Này các Tỷ-kheo, sắc là vô thường. Cái gì vô thường là khổ. Cái gì vô thường, khổ, chịu sự biến đổi, có hợp lý chăng khi quán cái ấy: ‘Cái này là của tôi, cái này là tôi, cái này là tự ngã của tôi’?",
    paliOriginalHint: "Yaṃ panāniccaṃ dukkhaṃ vipariṇāmadhammaṃ… netaṃ mama, nesohamasmi, na meso attā.",
    hanRef: "SĀ 34 · T.99 (Tạp A-hàm 34)",
    hanSourceLabel: "Hán–Việt · Vô Ngã Tướng",
    hanViText:
      "Sắc là vô thường; nếu vô thường tức là khổ; khổ thì chẳng phải là ta, chẳng phải của ta, chẳng phải ngã của ta. Thọ, tưởng, hành, thức cũng như vậy.",
    hanOriginalHint: "色無常；若無常即苦；苦即非我，非我所，亦非我相。",
    comparisonNote:
      "Cả hai truyền thống đều dùng cấu trúc hỏi–đáp lặp lại qua 5 uẩn (Sắc, Thọ, Tưởng, Hành, Thức) nhằm tháo gỡ cảm giác bám giữ vào một ‘cái tôi’ bất biến.",
    termDiffs: [
      {
        hanViet: "Phi ngã / Vô ngã (非我 / 無我)",
        paliTerm: "anattā",
        note: "Chữ ‘phi ngã’ (không phải tự ngã cố định) giúp tránh hiểu sai thành phủ nhận hoàn toàn sự tồn tại của con người.",
      },
      {
        hanViet: "Ngã sở (我所)",
        paliTerm: "etaṃ mama",
        note: "Cảm giác sở hữu tuyệt đối ‘cái này thuộc về tôi’.",
      },
    ],
  },

  "sn-22-95": {
    lessonId: "sn-22-95",
    paliRef: "SN 22.95 · S iii 140–143",
    paliSourceLabel: "Pāli–Việt · Tương Ưng Bộ",
    paliViText:
      "Sắc ví như khối bọt nước, thọ ví như bong bóng nước, tưởng ví như ảo ảnh nắng trưa, hành ví như thân cây chuối, thức ví như trò ảo thuật.",
    paliOriginalHint: "Pheṇapiṇḍūpamaṃ rūpaṃ, vedanā bubbuḷūpamā, marīcikūpamā saññā…",
    hanRef: "SĀ 265 · T.99 (Tạp A-hàm 265)",
    hanSourceLabel: "Hán–Việt · Kinh Bọt Nước",
    hanViText:
      "Sắc như tụ bọt nước, thọ như bọt nổi mặt sông, tưởng như dương diễm (ảo ảnh nắng), hành như cây chuối không lõi, thức như nhà huyễn thuật biến hóa.",
    hanOriginalHint: "觀色如聚沫，受如水上泡，想如春時燄，諸行如芭蕉，諸識法如幻。",
    comparisonNote:
      "Năm hình ảnh thơ được bảo tồn gần như nguyên vẹn qua Pāli, Hán A-hàm và mảnh bản thảo Phạn Trung Á — minh chứng sinh động cho sự đồng thuận liên truyền thống.",
    termDiffs: [
      {
        hanViet: "Dương diễm (陽燄)",
        paliTerm: "marīci",
        note: "Hiện tượng ánh nắng lung linh xa xa trông giống như mặt nước (ảo ảnh sa mạc).",
      },
      {
        hanViet: "Huyễn thuật (幻)",
        paliTerm: "māyā",
        note: "Màn biểu diễn khéo léo gây ấn tượng thật nhưng không có thực thể cố định.",
      },
    ],
  },

  "mn-118": {
    lessonId: "mn-118",
    paliRef: "MN 118 · M iii 78–88",
    paliSourceLabel: "Pāli–Việt · Trung Bộ Kinh",
    paliViText:
      "Thở vào dài, vị ấy biết rõ ‘Tôi thở vào dài’. Thở ra ngắn, vị ấy biết rõ ‘Tôi thở ra ngắn’… Cảm nhận toàn thân, vị ấy thở vào; làm lắng dịu thân hành, vị ấy thở ra.",
    paliOriginalHint: "Dīghaṃ vā assasanto ‘dīghaṃ assasāmī’ti pajānāti…",
    hanRef: "SĀ 810 · T.99 (Tạp A-hàm 810)",
    hanSourceLabel: "Hán–Việt · An-na-ban-na Niệm",
    hanViText:
      "Hít vào dài tự biết hít vào dài; thở ra ngắn tự biết thở ra ngắn. Giác tri toàn thân khi hít vào thở ra; an tịnh thân hành khi hít vào thở ra.",
    hanOriginalHint: "長入息即自覺長入息，短出息即自覺短出息… 安身行入息。",
    comparisonNote:
      "Khung 16 bước hơi thở nối liền 4 Niệm Xứ và 7 Giác Chi hoàn toàn tương đồng giữa MN 118 và SĀ 810; chỉ khác nhau chút ít ở bối cảnh mở đầu câu chuyện.",
    termDiffs: [
      {
        hanViet: "An-na-ban-na (安那般那)",
        paliTerm: "ānāpāna",
        note: "Phiên âm Hán-Việt cổ từ tiếng Phạn/Pāli chỉ hơi thở vào (āna) và hơi thở ra (apāna).",
      },
      {
        hanViet: "Thân hành (身行)",
        paliTerm: "kāyasaṅkhāra",
        note: "Trong kinh này được định nghĩa trực tiếp là chính hơi thở vào–ra.",
      },
    ],
  },

  "mn-117-mahacattarisaka": {
    lessonId: "mn-117-mahacattarisaka",
    paliRef: "MN 117 · M iii 71–78",
    paliSourceLabel: "Pāli–Việt · Trung Bộ Kinh",
    paliViText:
      "Ba pháp này luôn đi quanh và hỗ trợ cho từng chi phần Bát Thánh Đạo: đó là Chánh kiến, Chánh tinh tấn và Chánh niệm.",
    paliOriginalHint: "Tayo dhammā anuparidhāvanti anuparivattanti: sammādiṭṭhi, sammāvāyāmo, sammāsati.",
    hanRef: "MĀ 189 · T.26 (Trung A-hàm 189)",
    hanSourceLabel: "Hán–Việt · Thánh Đạo Kinh",
    hanViText:
      "Có ba pháp luôn xoay quanh hộ trợ các đạo chi: chánh kiến, chánh phương tiện (tinh tấn) và chánh niệm.",
    comparisonNote:
      "Cả MN 117 và MĀ 189 đều nhấn mạnh các chi phần của con đường tám nhánh không đứng rời rạc mà tương hỗ nuôi dưỡng lẫn nhau.",
    termDiffs: [
      {
        hanViet: "Chánh phương tiện (正方便)",
        paliTerm: "sammāvāyāmo",
        note: "Trong Trung A-hàm dùng chữ ‘phương tiện’ tương ứng với ‘chánh tinh tấn’ bên Pāli.",
      },
      {
        hanViet: "Nhiễu hành hỗ trợ",
        paliTerm: "anuparidhāvanti",
        note: "Hình ảnh ba chi phần ‘chạy quanh bảo bọc’ như người bạn đồng hành.",
      },
    ],
  },

  "sn-45-8": {
    lessonId: "sn-45-8",
    paliRef: "SN 45.8 · S v 8–10",
    paliSourceLabel: "Pāli–Việt · Tương Ưng Bộ",
    paliViText:
      "Và thế nào là Chánh kiến? Biết rõ về khổ, biết rõ về nguyên nhân của khổ, biết rõ về sự lắng dịu của khổ, và biết rõ về con đường đưa đến sự lắng dịu của khổ.",
    paliOriginalHint: "Katamā ca, bhikkhave, sammādiṭṭhi? Yaṃ dukkhe ñāṇaṃ…",
    hanRef: "SĀ 784 · T.99 (Tạp A-hàm 784)",
    hanSourceLabel: "Hán–Việt · Phân Tích Bát Chánh Đạo",
    hanViText:
      "Thế nào là Chánh kiến? Biết khổ, biết tập, biết diệt, biết đạo. Thế nào là Chánh ngữ? Lìa nói dối, nói hai lưỡi, nói lời thô ác, nói lời vô ích.",
    comparisonNote:
      "Cách định nghĩa thực tiễn từng chi phần Bát Thánh Đạo qua hành vi đời thường (nói năng, làm việc, sinh kế, tỉnh giác) hoàn toàn gặp nhau ở cả hai hệ thống.",
    termDiffs: [
      {
        hanViet: "Chánh mạng (正命)",
        paliTerm: "sammā-ājīva",
        note: "Nghề nghiệp, cách nuôi sống thân mình không gây tổn hại cho người và loài khác.",
      },
      {
        hanViet: "Tập đế (集)",
        paliTerm: "dukkhasamudaya",
        note: "Nguyên nhân gom tụ, làm nảy sinh nỗi khổ (không chỉ nghĩa ‘gom lại’ thông thường).",
      },
    ],
  },

  "mn-62-maharahulovada": {
    lessonId: "mn-62-maharahulovada",
    paliRef: "MN 62 · M i 420–426",
    paliSourceLabel: "Pāli–Việt · Trung Bộ Kinh",
    paliViText:
      "Này Rāhula, hãy tu tập tâm như đất: khi người ta bỏ lên đất vật sạch hay vật dơ, đất không hề bực bội hay chán ghét. Cũng vậy, hãy tu tập tâm như nước, như lửa, như gió, như hư không.",
    paliOriginalHint: "Pathavīsamaṃ, Rāhula, bhāvanaṃ bhāvehi…",
    hanRef: "EĀ 17.1 · T.125 (Tăng Nhất A-hàm)",
    hanSourceLabel: "Hán–Việt · Giáo Giới La-hầu-la",
    hanViText:
      "La-hầu-la hãy học hạnh của đất, của nước, của lửa, của gió và của hư không: dung chứa mọi duyên sạch dơ mà không khởi giận hờn, lại tu tâm Từ, Bi, Hỷ, Xả để tâm rộng mở.",
    comparisonNote:
      "Ẩn dụ năm yếu tố tự nhiên (đất, nước, lửa, gió, hư không) dạy cho vị sa-di trẻ Rāhula được giữ gìn ấm áp trong cả Pāli lẫn Tăng Nhất A-hàm.",
    termDiffs: [
      {
        hanViet: "La-hầu-la (羅睺羅)",
        paliTerm: "Rāhula",
        note: "Phiên âm Hán-Việt tên con trai Đức Phật, vị sa-di đầu tiên trong Tăng đoàn.",
      },
      {
        hanViet: "Địa đại đẳng tâm",
        paliTerm: "pathavīsamaṃ",
        note: "Tâm rộng và vững chãi như mặt đất, đón nhận cả khen lẫn chê mà không mất bình an.",
      },
    ],
  },

  "mn-135": {
    lessonId: "mn-135",
    paliRef: "MN 135 · M iii 202–206",
    paliSourceLabel: "Pāli–Việt · Trung Bộ Kinh",
    paliViText:
      "Này thanh niên, chúng sinh là chủ nhân của nghiệp, là kẻ thừa tự nghiệp, nghiệp là thai tạng, nghiệp là quyến thuộc, nghiệp là điểm tựa; chính nghiệp phân chia chúng sinh theo hướng tốt hay xấu.",
    paliOriginalHint: "Kammassakā, māṇava, sattā kammadāyādā kammayonī kammabandhū…",
    hanRef: "MĀ 170 · T.26 (Anh Vũ Kinh)",
    hanSourceLabel: "Hán–Việt · Trung A-hàm 170",
    hanViText:
      "Mỗi loài đều do nghiệp làm chủ, nghiệp là phần thừa hưởng, là gốc rễ, là quyến thuộc, là chỗ nương tựa. Vì nhân hành động thiện hay bất thiện mà quả có sai khác.",
    comparisonNote:
      "Năm hình ảnh ví von về nghiệp (chủ nhân, người thừa kế, thai tạng, quyến thuộc, chỗ nương tựa) được giữ nguyên cả ở bản Trung Bộ lẫn Anh Vũ Kinh.",
    termDiffs: [
      {
        hanViet: "Nghiệp báo (業報)",
        paliTerm: "kammadāyāda",
        note: "Nhấn mạnh trách nhiệm tự thân: ta ‘thừa hưởng’ chính hạt giống do mình gieo.",
      },
      {
        hanViet: "Thai tạng (胎)",
        paliTerm: "yoni",
        note: "Nghĩa ‘nguồn gốc phát sinh’ từ thói quen thân–khẩu–ý tích lũy.",
      },
    ],
  },

  "dhp-1-2": {
    lessonId: "dhp-1-2",
    paliRef: "Dhp 1–2 · Khuddaka Nikāya",
    paliSourceLabel: "Pāli–Việt · Kinh Pháp Cú",
    paliViText:
      "Ý dẫn đầu các pháp, ý làm chủ, ý tạo tác. Nếu với ý ô nhiễm mà nói hay làm, khổ não bước theo sau như bánh xe lăn theo chân con vật kéo.",
    paliOriginalHint: "Manopubbaṅgamā dhammā, manoseṭṭhā manomayā.",
    hanRef: "T.210 · Phẩm Song Yếu",
    hanSourceLabel: "Hán–Việt · Pháp Cú Kinh",
    hanViText:
      "Tâm là gốc mọi pháp, do tâm chủ tạo thành. Nói làm với tâm nhiễm, khổ theo như xe kéo lăn sát dấu chân bò.",
    hanOriginalHint: "心為法本，心尊心使；中心念惡，即言即行，罪苦自追，車轢於轍。",
    comparisonNote:
      "Bản Hán cổ T.210 dịch ‘manas’ thành ‘Tâm’ (心), trong khi bản Pāli phân biệt nhẹ sắc thái giữa ‘manas’ (ý/suy nghĩ dẫn dắt) và ‘citta’ (tâm trạng).",
    termDiffs: [
      {
        hanViet: "Tâm tôn tâm sử (心尊心使)",
        paliTerm: "manoseṭṭhā manomayā",
        note: "‘Ý làm bậc tối tôn, mọi hành vi đều do ý sai khiến và tạo thành’.",
      },
      {
        hanViet: "Xa lịch ư triệt (車轢於轍)",
        paliTerm: "cakkaṃva vahato padaṃ",
        note: "Hình ảnh bánh xe bám sát dấu chân bò kéo xe trên đường đất.",
      },
    ],
  },

  "dhp-183": {
    lessonId: "dhp-183",
    paliRef: "Dhp 183 · Khuddaka Nikāya",
    paliSourceLabel: "Pāli–Việt · Kinh Pháp Cú",
    paliViText:
      "Không làm mọi điều ác, thành tựu các hạnh lành, giữ tâm ý thanh tịnh — ấy lời chư Phật dạy.",
    paliOriginalHint: "Sabbapāpassa akaraṇaṃ, kusalassa upasampadā, sacittapariyodapanaṃ.",
    hanRef: "T.210 / EĀ 1.1 · Thất Phật Thông Kệ",
    hanSourceLabel: "Hán–Việt · Kệ Chung Chư Phật",
    hanViText:
      "Chư ác mạc tác, chúng thiện phụng hành; tự tịnh kỳ ý, thị chư Phật giáo.",
    hanOriginalHint: "諸惡莫作，眾善奉行；自淨其意，是諸佛教。",
    comparisonNote:
      "Một trong những bài kệ ngắn phổ biến nhất khắp cả Nam truyền lẫn Bắc truyền, nội dung trùng khớp từng chữ.",
    termDiffs: [
      {
        hanViet: "Tự tịnh kỳ ý (自淨其意)",
        paliTerm: "sacittapariyodapanaṃ",
        note: "Tự mình làm sáng trong, thanh lọc chính tâm ý của mình.",
      },
      {
        hanViet: "Chúng thiện phụng hành",
        paliTerm: "kusalassa upasampadā",
        note: "Gốc Pāli ‘kusala’ chỉ điều thiện lành, khéo léo, đem lại bình an.",
      },
    ],
  },

  "heart-sutra": {
    lessonId: "heart-sutra",
    paliRef: "Đối chiếu từ vựng Pāli / Phạn",
    paliSourceLabel: "Thuật ngữ gốc Ấn Độ (đối chiếu)",
    paliViText:
      "Trong kinh điển sơ kỳ (như SN 22.95), ngũ uẩn (rūpa, vedanā, saññā, saṅkhāra, viññāṇa) được mô tả là ‘trống rỗng bản chất cố định’ (suñña, anattā), không có lõi tự ngã bất biến.",
    paliOriginalHint: "Rūpa (sắc) · Suññatā (tính rỗng) · Pañcakkhandhā (ngũ uẩn).",
    hanRef: "T.251 · Huyền Trang (TK VII)",
    hanSourceLabel: "Hán–Việt · Bát-nhã Tâm Kinh",
    hanViText:
      "Sắc bất dị Không, Không bất dị Sắc; Sắc tức thị Không, Không tức thị Sắc. Thọ, tưởng, hành, thức diệc phục như thị.",
    hanOriginalHint: "色不異空，空不異色；色即是空，空即是色。",
    comparisonNote:
      "Lưu ý học thuật: Bát-nhã Tâm Kinh thuộc hệ Đại thừa (khác niên đại với Nikāya); bảng đối chiếu giúp thấy liên hệ khái niệm giữa ‘suñña’ sơ kỳ và ‘Śūnyatā’ Đại thừa mà không đồng nhất hai hệ thống.",
    termDiffs: [
      {
        hanViet: "Không (空)",
        paliTerm: "śūnyatā (Phạn) / suññatā (Pāli)",
        note: "Không phải ‘hư vô không có gì’, mà là trống rỗng tự tánh độc lập.",
      },
      {
        hanViet: "Bát-nhã (般若)",
        paliTerm: "prajñā (Phạn) / paññā (Pāli)",
        note: "Trí tuệ thấy rõ bản chất nhân duyên, vượt qua thói quen bám chấp.",
      },
    ],
  },

  "diamond-sutra-32": {
    lessonId: "diamond-sutra-32",
    paliRef: "Đối chiếu ẩn dụ Pāli tương đương",
    paliSourceLabel: "Từ vựng Pāli / Phạn (đối chiếu)",
    paliViText:
      "Mọi pháp hữu vi (saṅkhata) do điều kiện hợp thành đều vô thường biến hoại; kinh điển Pāli cũng dùng các ẩn dụ như bọt nước (pheṇa), bong bóng (bubbuḷa), ảo ảnh (marīci), giấc mộng (supina).",
    paliOriginalHint: "Supina · Māyā · Bubbuḷa · Marīci · Ussāva · Vijju.",
    hanRef: "T.235 · §32 (Cưu-ma-la-thập)",
    hanSourceLabel: "Hán–Việt · Kinh Kim Cang",
    hanViText:
      "Nhất thiết hữu vi pháp, như mộng, huyễn, bào, ảnh; như lộ diệc như điện, ưng tác như thị quán.",
    hanOriginalHint: "一切有為法，如夢幻泡影；如露亦如電，應作如是觀。",
    comparisonNote:
      "Sáu ví dụ của Kinh Kim Cang (T.235) gợi nhớ nhóm ẩn dụ vô thường trong kinh tạng sơ kỳ, được cô đọng thành bài kệ bốn câu rất giàu nhịp điệu.",
    termDiffs: [
      {
        hanViet: "Hữu vi pháp (有為法)",
        paliTerm: "saṅkhata dhamma",
        note: "Tất cả sự vật, hiện tượng được tạo thành do nhiều nhân duyên kết hợp.",
      },
      {
        hanViet: "Bào ảnh (泡影)",
        paliTerm: "bubbuḷa / chāyā",
        note: "Bong bóng nước mau vỡ và bóng dáng phản chiếu khó nắm giữ.",
      },
    ],
  },
};
