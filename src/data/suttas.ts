import { SuttaLesson, SuttaTheme, StudyLevel } from "../types/dharma";

export const STUDY_LEVELS: {
  id: StudyLevel;
  step: string;
  title: string;
  subtitle: string;
  dailyPace: string;
  description: string;
}[] = [
  {
    id: "beginner",
    step: "Bậc 1",
    title: "Sơ tâm",
    subtitle: "Gieo duyên nhẹ nhàng",
    dailyPace: "10–15 phút mỗi ngày",
    description:
      "Các bài kinh ngắn, ngôn từ gần gũi, dễ nhớ. Tập trung vào hiểu tâm mình, lắng nghe, và cách nhìn sự việc sáng suốt hơn.",
  },
  {
    id: "intermediate",
    step: "Bậc 2",
    title: "Tiến tu",
    subtitle: "Ứng dụng đời sống",
    dailyPace: "15–22 phút mỗi ngày",
    description:
      "Mở rộng vốn từ Phật học cơ bản. Học cách làm việc với nỗi đau, nuôi dưỡng lòng từ có trí tuệ và quán chiếu sự vô thường.",
  },
  {
    id: "advanced",
    step: "Bậc 3",
    title: "Quán chiếu",
    subtitle: "Chiều sâu kinh điển",
    dailyPace: "22–28 phút mỗi ngày",
    description:
      "Tiếp cận các bài kinh nền tảng của Nikāya như Tứ Niệm Xứ, Tứ Thánh Đế và Duyên Khởi với sự phân biệt học thuật rõ ràng.",
  },
];

export const SUTTA_THEMES: SuttaTheme[] = [
  {
    id: "mind-peace",
    name: "Bình an & Tâm thức",
    shortDesc: "Hiểu cách tâm tạo nên khổ đau hay an lạc trong từng lời nói, việc làm.",
    imageUrl: "/src/assets/images/hero_zen_sanctuary_1798292994600.jpg",
  },
  {
    id: "wisdom",
    name: "Trí tuệ & Tự kiểm chứng",
    shortDesc: "Học cách suy xét độc lập, không mù quáng, lấy lợi ích thiết thực làm thước đo.",
  },
  {
    id: "ethics",
    name: "Đạo đức & Lối sống",
    shortDesc: "Những nguyên tắc sống lành mạnh, nhẹ nhàng giúp ta và người xung quanh bớt khổ.",
  },
  {
    id: "compassion",
    name: "Tình thương & Quan hệ",
    shortDesc: "Nuôi dưỡng lòng từ bi rộng mở đi kèm với sự tỉnh táo và ranh giới lành mạnh.",
    imageUrl: "/src/assets/images/topic_compassion_garden_1798292997819.jpg",
  },
  {
    id: "suffering-joy",
    name: "Hiểu khổ & Hạnh phúc",
    shortDesc: "Phân biệt nỗi đau tự nhiên và nỗi khổ do tâm tự cộng thêm; con đường hóa giải.",
  },
  {
    id: "impermanence",
    name: "Vô thường & Buông xả",
    shortDesc: "Nhìn thẳng quy luật thay đổi để bớt bám chấp và trân trọng hiện tại sâu hơn.",
    imageUrl: "/src/assets/images/topic_impermanence_tea_1798292997931.jpg",
  },
  {
    id: "mindfulness",
    name: "Sống chánh niệm",
    shortDesc: "Quay về nhận biết thân, thọ, tâm, pháp ngay trong sinh hoạt bình thường.",
    imageUrl: "/src/assets/images/topic_mindfulness_morning_1798292996734.jpg",
  },
  {
    id: "dependent-origination",
    name: "Nghiệp & Duyên khởi",
    shortDesc: "Thấy rõ sự tương thuộc của mọi hiện tượng để không rơi vào định mệnh hay cực đoan.",
  },
];

export const SUTTA_LESSONS: SuttaLesson[] = [
  {
    id: "dhp-1-2",
    order: 1,
    level: "beginner",
    levelLabel: "Bậc 1 · Sơ tâm",
    themeId: "mind-peace",
    themeName: "Bình an & Tâm thức",
    title: "Tâm dẫn đầu các pháp",
    paliTitle: "Yamakavagga — Citta",
    refCode: "Dhp 1–2",
    collection: "Kinh Pháp Cú (Dhammapada), Khuddaka Nikāya",
    traditionNote:
      "Kinh điển Pāli (Theravāda), đồng thời được các truyền thống Bắc truyền trân trọng như bài học nhập môn về tâm.",
    sourceNote:
      "Dựa trên ý gốc Pāli Dhp 1–2; phần dịch ý biên soạn dễ hiểu, đối chiếu với tinh thần bản dịch Việt phổ thông của HT. Thích Minh Châu.",
    durationMinutes: 10,
    wordDensity: "Ngắn gọn",
    summary:
      "Trước mọi lời nói hay hành động, luôn có một thái độ tâm đi trước. Nói và làm với tâm bất thiện thì khổ đau theo sau như bánh xe lăn theo chân bò kéo; nói và làm với tâm thanh tịnh thì an lạc theo sau như bóng không rời hình.",
    excerptPali:
      "Manopubbaṅgamā dhammā, manoseṭṭhā manomayā. Manasā ce paduṭṭhena bhāsati vā karoti vā, tato naṃ dukkham anveti, cakkaṃ va vahato padaṃ.",
    excerptVi:
      "Ý dẫn đầu các pháp, ý làm chủ, ý tạo. Nếu với ý ô nhiễm, nói năng hay hành động, khổ não bước theo sau, như xe chân vật kéo. Nếu với ý thanh tịnh, nói năng hay hành động, an lạc bước theo sau, như bóng không rời hình.",
    excerptLabel: "Trích yếu Dhp 1–2 (dịch ý đối chiếu bản phổ thông)",
    teacherExplanation: [
      "Khi mới học Phật, nhiều người nghĩ phải thuộc thật nhiều danh từ khó mới là hiểu Pháp. Thực ra, Đức Phật mở đầu tập Pháp Cú bằng một sự thật rất gần gũi: trước khi miệng kịp nói hay tay kịp làm, tâm mình đã định hướng trước rồi.",
      "Thầy thường ví von thế này: cùng một câu góp ý 'Chỗ này chưa ổn lắm', nếu bạn nói với tâm bực bội muốn hơn thua, giọng nói sẽ sắc lạnh và người nghe khép lòng ngay. Nhưng cũng câu ấy, nói với tâm muốn nâng đỡ, lời sẽ ấm và cả hai cùng nhẹ nhõm. Câu chữ gần như giống hệt, chỉ khác 'tâm dẫn đầu'.",
      "Chữ 'bánh xe theo chân bò' không phải lời dọa trừng phạt. Nó chỉ mô tả quy luật tự nhiên: mỗi khi mình giữ tâm ganh ghét hay oán trách và hành động theo nó, chính tâm mình lại mệt mỏi và mối quan hệ xung quanh cũng nặng nề theo. Ngược lại, một tâm hiền hòa nuôi dưỡng bình an như bóng mát luôn đi cùng mình.",
    ],
    keyTakeaways: [
      "Trước khi phản ứng, dành một nhịp nhận ra tâm mình đang bực, đang sợ, hay đang bình tĩnh.",
      "Lời nói và hành động là kết quả; động cơ trong tâm mới là gốc rễ.",
      "Bình an không đòi hỏi hoàn cảnh hoàn hảo, mà bắt đầu từ việc chăm sóc thái độ tâm.",
    ],
    misconceptions: [
      {
        wrongThought: "“Tâm tạo tất cả” nghĩa là chỉ cần ngồi nghĩ tích cực là mọi chuyện xấu tự biến mất.",
        wrongPractice: "Phớt lờ thực tế, tự ép mình phải luôn vui vẻ dù đang cần giải quyết vấn đề cụ thể.",
        rightUnderstanding:
          "Kinh nhấn mạnh tâm định hướng hành động và lời nói (cetanā). Tâm sáng giúp mình nhìn rõ và hành động khéo léo hơn, chứ không thay thế hành động thực tế.",
      },
      {
        wrongThought: "Khổ đau đến sau là do ai đó bên ngoài ghi sổ phạt mình.",
        wrongPractice: "Sợ hãi, tự trách nặng nề mỗi khi lỡ nổi giận.",
        rightUnderstanding:
          "Hình ảnh bánh xe là ẩn dụ về nhân–quả tâm lý tự nhiên. Thấy ra điều này giúp mình chủ động điều chỉnh, không phải để sợ hãi.",
      },
    ],
    dailyPractice: {
      title: "Một nhịp dừng trước khi gửi tin nhắn hoặc lên tiếng",
      duration: "5 phút trong ngày",
      steps: [
        "Hôm nay, chọn 3 thời điểm bạn sắp trả lời một tin nhắn quan trọng hoặc góp ý với ai đó.",
        "Dừng lại 3 giây, thở vào nhẹ và tự hỏi: 'Tâm mình lúc này đang vội, đang bực, hay đang muốn giúp đỡ?'",
        "Nếu thấy tâm còn nóng, hoãn câu trả lời 2 phút hoặc đổi lại cách diễn đạt cho nhẹ nhàng và trung thực hơn.",
      ],
      reflectionPrompt: "Hôm nay có khoảnh khắc nào mình kịp nhận ra 'tâm dẫn đầu' trước khi nói hoặc làm không?",
    },
    termIds: ["citta", "dhamma", "dukkha", "kusala"],
  },
  {
    id: "an-3-65",
    order: 2,
    level: "beginner",
    levelLabel: "Bậc 1 · Sơ tâm",
    themeId: "wisdom",
    themeName: "Trí tuệ & Tự kiểm chứng",
    title: "Kinh Kālāma — Đừng vội tin",
    paliTitle: "Kesamutti Sutta",
    refCode: "AN 3.65",
    collection: "Tăng Chi Bộ (Aṅguttara Nikāya), Chương Ba Pháp",
    traditionNote:
      "Một trong những bài kinh nổi tiếng nhất của Nikāya về tinh thần tự do tìm hiểu và trách nhiệm cá nhân trong tu học.",
    sourceNote:
      "Tóm lược từ nguyên tác Pāli AN 3.65 (Kesamutti Sutta). Các ví dụ đời sống hiện đại là phần diễn giải mới nhằm giúp người học dễ áp dụng.",
    durationMinutes: 12,
    wordDensity: "Ngắn gọn",
    summary:
      "Người dân Kālāma bối rối vì nhiều vị thầy đến dạy điều trái ngược nhau. Đức Phật khuyên không nên vội tin chỉ vì lời đồn, truyền thống, sách vở, suy luận suông hay uy tín người nói — mà hãy tự quán sát xem điều gì thật sự mang lại lợi ích, không gây hại, và được người có trí đồng tình.",
    excerptPali:
      "Mā anussavena, mā paramparāya, mā itikirāya, mā piṭakasampadānena... Yadā tumhe kālāmā attanāva jāneyyātha: ime dhammā kusalā...",
    excerptVi:
      "Này các Kālāma, chớ vội tin vì nghe truyền lại, chớ tin vì theo truyền thống, chớ tin vì lời đồn, chớ tin vì được ghi trong kinh sách... Khi nào chính các vị tự mình biết rõ: các pháp này là thiện, không bị chê trách, được người trí tán thán, khi thực hành đưa đến hạnh phúc và an lạc — thì khi ấy hãy thọ nhận và sống theo.",
    excerptLabel: "Trích yếu AN 3.65 (diễn ý rút gọn)",
    teacherExplanation: [
      "Nếu bạn từng băn khoăn 'Đạo Phật có bắt mình phải tin tất cả ngay từ đầu không?', bài kinh này chính là câu trả lời ấm áp nhất. Đức Phật không hề giận khi người dân Kālāma nói họ đang nghi ngờ — Ngài thậm chí còn khen: 'Nghi ngờ của các vị là hợp lý!'",
      "Trong đời sống hiện đại ngập tràn thông tin mạng xã hội, lời khuyên 'đừng vội tin' lại càng thiết thực hơn bao giờ hết. Một câu trích dẫn lan truyền rất nhiều chưa chắc đúng nguồn; một lời khuyên nghe rất kêu chưa chắc đem lại bình an.",
      "Nhưng để ý kỹ, Đức Phật không chỉ bảo 'đừng tin', Ngài đưa ra thước đo rất rõ ràng để kiểm chứng: hành động đó có khởi đi từ tham, sân, si hay không? Có làm hại mình và hại người không? Thực hành một thời gian có giúp tâm mình sáng hơn, nhẹ hơn, tử tế hơn không?",
    ],
    keyTakeaways: [
      "Sự nghi ngờ tỉnh táo là khởi đầu của trí tuệ, không phải lỗi lầm.",
      "Thước đo của chân lý trong tu tập là lợi ích thực tế: bớt tham sân si, bớt gây hại.",
      "Cần kết hợp trải nghiệm bản thân với sự tham khảo từ những người có trí và đức hạnh.",
    ],
    misconceptions: [
      {
        wrongThought: "Kinh Kālāma nghĩa là 'thích gì tin nấy, cảm thấy đúng là đúng'.",
        wrongPractice: "Chỉ dựa vào cảm xúc nhất thời để bác bỏ mọi nguyên tắc đạo đức hay lời dạy truyền thống.",
        rightUnderstanding:
          "Kinh nêu rõ tiêu chuẩn kép: tự mình biết rõ lợi hại *và* kiểm chứng xem điều ấy có 'không bị người trí chê trách' hay không.",
      },
      {
        wrongThought: "Học Phật là không bao giờ được đặt câu hỏi phản biện.",
        wrongPractice: "Ghi nhớ máy móc, im lặng chịu đựng những băn khoăn chưa thông.",
        rightUnderstanding:
          "Đặt câu hỏi trung thực với tâm cầu học là cách giúp Chánh pháp thực sự đi vào đời sống của mình.",
      },
    ],
    dailyPractice: {
      title: "Bộ lọc 3 câu hỏi trước một thông tin gây xao động",
      duration: "5 phút",
      steps: [
        "Hôm nay khi đọc một tin tức, lời đồn, hoặc lời khuyên trên mạng khiến bạn bực bội hay lo lắng, hãy tạm dừng.",
        "Hỏi 3 câu: (1) Điều này đã được kiểm chứng từ nguồn đáng tin chưa? (2) Tin theo nó có làm tăng tham/giận/sợ trong mình không? (3) Phản ứng nào sẽ không gây hại cho mình và người?",
        "Ghi lại 1 dòng vào Sổ tay nếu bạn thấy tâm mình lắng xuống nhờ dừng lại hỏi.",
      ],
      reflectionPrompt: "Gần đây có niềm tin hay thói quen nào mình từng theo số đông mà chưa thực sự tự kiểm chứng?",
    },
    termIds: ["kalama", "panna", "kusala", "akusala"],
  },
  {
    id: "dhp-183",
    order: 3,
    level: "beginner",
    levelLabel: "Bậc 1 · Sơ tâm",
    themeId: "ethics",
    themeName: "Đạo đức & Lối sống",
    title: "Ba điều cốt lõi của Chánh pháp",
    paliTitle: "Buddhavagga — Ovādapātimokkha",
    refCode: "Dhp 183",
    collection: "Kinh Pháp Cú (Dhammapada), Phẩm Phật Đà",
    traditionNote:
      "Câu kệ kinh điển được cả truyền thống Theravāda và Mahāyāna nhắc lại như bản tóm tắt ngắn gọn nhất con đường tu học.",
    sourceNote:
      "Nguyên văn Pāli xác thực Dhp 183 (cũng thấy trong phần Giáo Giới Ba-la-đề-mộc-xoa).",
    durationMinutes: 10,
    wordDensity: "Ngắn gọn",
    summary:
      "Toàn bộ giáo lý Phật giáo có thể tóm lại trong 3 việc rất rõ ràng: không làm điều ác (hại mình hại người), siêng làm điều lành, và giữ tâm ý mình trong sạch.",
    excerptPali:
      "Sabbapāpassa akaraṇaṃ, kusalassa upasampadā, sacittapariyodapanaṃ, etaṃ buddhāna sāsanaṃ.",
    excerptVi:
      "Không làm các điều ác, thành tựu các hạnh lành, giữ tâm ý trong sạch — đó là lời chư Phật dạy.",
    excerptLabel: "Nguyên văn & dịch nghĩa Dhp 183",
    teacherExplanation: [
      "Nếu một ngày bạn thấy kinh sách quá nhiều và không biết bắt đầu từ đâu, hãy nhớ đúng 3 câu ngắn này. Chúng như 3 bậc thang rất vững chãi.",
      "Bậc 1 là 'không làm điều ác' — hiểu nôm na là bớt gây tổn thương bằng lời nói, việc làm, sự thiếu trung thực hay vô tâm. Đôi khi chưa cần làm việc lớn lao, chỉ cần hôm nay bớt nói một lời cay nghiệt đã là thực tập sâu lắm rồi.",
      "Bậc 2 là 'thành tựu điều lành' — chủ động gieo thêm sự lắng nghe, lòng biết ơn, sự sẻ chia đúng lúc. Bậc 3 mới là sâu nhất: 'giữ tâm ý trong sạch' — nhận diện và làm lắng dịu những hạt giống tham, sân, đố kỵ bên trong, bởi nếu tâm chưa yên thì việc tốt đôi khi vẫn bị pha lẫn sự mong cầu hoặc mệt mỏi.",
    ],
    keyTakeaways: [
      "Tránh gây hại (Giới) là nền móng bình an đầu tiên.",
      "Chủ động làm điều thiện giúp nuôi dưỡng niềm vui lành mạnh, bền vững.",
      "Thanh lọc tâm ý (Định và Tuệ) giúp việc thiện xuất phát từ lòng chân thành chứ không vì sĩ diện.",
    ],
    misconceptions: [
      {
        wrongThought: "Chỉ cần làm thật nhiều từ thiện bên ngoài là đủ bù đắp cho những hành vi gây hại.",
        wrongPractice: "Hào phóng bên ngoài nhưng vẫn thường xuyên nóng nảy, nói dối hay làm tổn thương người thân.",
        rightUnderstanding:
          "Ba điều cần đi cùng nhau: dừng làm hại (bước 1) luôn đi trước làm phước (bước 2) và chăm sóc nội tâm (bước 3).",
      },
      {
        wrongThought: "Tu tập chỉ là ăn chay, tụng kinh thật nhiều hay đi lễ chùa.",
        wrongPractice: "Đánh đồng hình thức tôn giáo với sự chuyển hóa tâm tính.",
        rightUnderstanding:
          "Hình thức đẹp là trợ duyên tốt, nhưng cốt lõi vẫn là tâm ý, lời nói và hành động có trở nên hiền hòa và sáng suốt hơn không.",
      },
    ],
    dailyPractice: {
      title: "Một ngày thực tập 3 câu nhỏ",
      duration: "6 phút buổi tối",
      steps: [
        "Buổi sáng, chọn 1 điều nhỏ muốn tránh gây hại hôm nay (ví dụ: không phàn nàn sau lưng, không lướt điện thoại khi đang trò chuyện với người thân).",
        "Chọn 1 điều lành nhỏ dễ làm (ví dụ: hỏi thăm chân thành một người, dọn gọn một góc nhà).",
        "Buổi tối, ngồi yên 3 phút thở đều và tự mỉm cười ghi nhận sự cố gắng của chính mình — không tự phán xét.",
      ],
      reflectionPrompt: "Trong 3 vế (ngừng điều hại · làm điều lành · thanh lọc tâm), vế nào hôm nay mình thấy dễ thực tập nhất?",
    },
    termIds: ["sila", "kusala", "citta", "dhamma"],
  },
  {
    id: "snp-1-8",
    order: 4,
    level: "intermediate",
    levelLabel: "Bậc 2 · Tiến tu",
    themeId: "compassion",
    themeName: "Tình thương & Quan hệ",
    title: "Kinh Từ Bi — Tình thương rộng lớn",
    paliTitle: "Karaṇīya Mettā Sutta",
    refCode: "Snp 1.8",
    collection: "Kinh Tập (Sutta Nipāta), Khuddaka Nikāya",
    traditionNote:
      "Bài kinh tụng đọc phổ biến nhất tại các nước Phật giáo Theravāda và cũng được yêu thích rộng rãi trong các khóa thiền chánh niệm hiện đại.",
    sourceNote:
      "Dựa trên ý gốc Pāli Snp 1.8 (cũng xuất hiện ở Khp 9). Phần chú giải về 'ranh giới lành mạnh' là ứng dụng tâm lý hiện đại.",
    durationMinutes: 16,
    wordDensity: "Vừa phải",
    summary:
      "Kinh Từ Bi không chỉ nói về việc ngồi nhắm mắt chúc người khác bình an. Bài kinh mở đầu bằng phẩm chất sống thật thà, khiêm cung, biết đủ, rồi mới hướng tâm thương yêu đến tất cả chúng sinh — gần hay xa, yếu hay mạnh — như người mẹ bảo bọc đứa con duy nhất của mình.",
    excerptPali:
      "Mātā yathā niyaṃ puttaṃ, āyusā ekaputtam anurakkhe, evampi sabbabhūtesu mānasaṃ bhāvaye aparimāṇaṃ.",
    excerptVi:
      "Như người mẹ dùng cả đời mình để che chở đứa con duy nhất, cũng vậy, đối với mọi loài chúng sinh, hãy nuôi dưỡng tâm từ không bờ bến: trên, dưới, và xung quanh, không hận thù, không đối nghịch.",
    excerptLabel: "Trích yếu Snp 1.8 (Kinh Tập)",
    teacherExplanation: [
      "Điều làm Thầy rất thích ở Kinh Từ Bi là bài kinh không nhảy ngay vào lời chúc hoa mỹ. Nửa đầu bài kinh dạy ta sống rất đời thường: ngay thẳng, dễ nói chuyện, khiêm tốn, giản dị, ít đòi hỏi, làm chủ giác quan. Vì có nền sống chân thật và biết đủ ấy, tình thương mới không trở nên gượng ép.",
      "Sau đó, Đức Phật mới dùng hình ảnh người mẹ thương con để nói về tâm từ (mettā): một thiện ý chân thành mong người khác được an ổn, bớt khổ. Và nhớ nhé: 'mọi loài' bao gồm cả chính mình! Nhiều người rất dịu dàng với người ngoài nhưng lại khắt khe, chì chiết bản thân mỗi ngày.",
      "Khi thực tập mettā với người khó thương, mình không cần giả vờ thích mọi hành vi của họ. Ta chỉ buông xuống mong muốn trả đũa để lòng mình khỏi bị lửa giận đốt trước.",
    ],
    keyTakeaways: [
      "Tình thương bền vững mọc lên từ sự trung thực, khiêm cung và biết đủ.",
      "Tâm từ (mettā) luôn bắt đầu từ chính mình rồi mới lan rộng ra người thân, người xa lạ, và người khó hòa hợp.",
      "Yêu thương không đồng nghĩa với đồng tình cùng hành vi sai trái hay hy sinh mù quáng.",
    ],
    misconceptions: [
      {
        wrongThought: "Có lòng từ nghĩa là ai nhờ gì cũng phải gật đầu, ai làm đau cũng không được lên tiếng.",
        wrongPractice: "Nuốt uất ức, để bản thân kiệt sức vì làm vừa lòng người khác, rồi âm thầm oán giận.",
        rightUnderstanding:
          "Tâm từ đi chung với trí tuệ (paññā). Ta có thể nói 'không' rõ ràng, giữ ranh giới an toàn với giọng nói điềm tĩnh và không ác ý.",
      },
      {
        wrongThought: "Phải yêu tất cả mọi người ngang nhau ngay lập tức, không được có chút khó chịu nào.",
        wrongPractice: "Ép mình phải thấy dễ chịu dù đang tổn thương, dẫn đến cảm giác giả tạo.",
        rightUnderstanding:
          "Từ bi là sự tập luyện từng bước. Trước tiên chỉ cần giảm bớt ý muốn gây tổn thương đã là rất quý.",
      },
    ],
    dailyPractice: {
      title: "Gửi 3 câu chúc bình an giản dị (Metta ngắn)",
      duration: "7 phút",
      steps: [
        "Ngồi thoải mái, hít thở tự nhiên 3 hơi. Hướng tâm về chính mình và thầm nói: 'Mong mình được bình an, biết lắng nghe và bớt tự trách.'",
        "Nghĩ đến một người bạn hoặc người thân đang gặp khó khăn: 'Mong người ấy được an ổn, có sức mạnh đi qua lúc này.'",
        "Nghĩ đến một người mình hơi ngại hoặc bất đồng (không cần chọn người gây tổn thương quá lớn): 'Mong cả tôi và người ấy đều bớt khổ, có thêm sáng suốt.'",
      ],
      reflectionPrompt: "Hôm nay mình có đang khắt khe với bản thân hơn cả cách mình đối xử với một người bạn không?",
    },
    termIds: ["metta", "karuna", "panna", "upekha"],
  },
  {
    id: "sn-36-6",
    order: 5,
    level: "intermediate",
    levelLabel: "Bậc 2 · Tiến tu",
    themeId: "suffering-joy",
    themeName: "Hiểu khổ & Hạnh phúc",
    title: "Kinh Hai Mũi Tên",
    paliTitle: "Sallatha Sutta",
    refCode: "SN 36.6",
    collection: "Tương Ưng Bộ (Saṃyutta Nikāya), Tương Ưng Thọ",
    traditionNote:
      "Một ví dụ trực quan kinh điển về cách tâm lý con người khuếch đại nỗi đau, được ứng dụng sâu rộng trong Phật học lẫn tâm lý trị liệu chánh niệm.",
    sourceNote:
      "Tóm lược trung thực từ SN 36.6 (Sallatha Sutta). Cách gọi 'mũi tên thứ nhất / thứ hai' bám sát nguyên bản Pāli.",
    durationMinutes: 18,
    wordDensity: "Vừa phải",
    summary:
      "Khi gặp điều không như ý, người chưa quán chiếu bị bắn hai mũi tên: mũi tên thứ nhất là cảm thọ đau khó chịu thực tế; mũi tên thứ hai là những suy nghĩ oán trách, lo sợ, kể câu chuyện khổ sở trong tâm. Người học Pháp vẫn trúng mũi tên thứ nhất, nhưng tập để không tự bắn thêm mũi tên thứ hai.",
    excerptVi:
      "Người phàm phu khi chạm cảm thọ khổ, liền sầu muộn, than van, tự dày vò — họ cảm nhận cả hai cảm thọ: khổ nơi thân và khổ nơi tâm. Ví như người bị bắn một mũi tên, rồi lại bị bắn thêm mũi tên thứ hai nữa. Còn vị thánh đệ tử có nghe học khi gặp cảm thọ khổ, không sầu muộn than van — vị ấy chỉ cảm nhận một cảm thọ (nơi thân), không cảm nhận thêm cảm thọ thứ hai (nơi tâm).",
    excerptLabel: "Tóm ý trích yếu SN 36.6 (Sallatha Sutta)",
    teacherExplanation: [
      "Nhiều bạn đến hỏi Thầy: 'Thưa Thầy, con học Phật một thời gian rồi sao kẹt xe vẫn thấy mệt, bị bệnh vẫn thấy đau, nghe lời chê vẫn chạnh lòng?' Bài kinh Hai Mũi Tên sẽ gỡ ngay nỗi tự trách đó.",
      "Mũi tên thứ nhất thuộc về đời sống: trời nắng gắt, cơ thể mỏi mệt, một lời nói thiếu tế nhị, một kế hoạch bị hủy. Cả bậc có trí vẫn cảm thấy cảm giác khó chịu đó vì họ có thân thể và giác quan như chúng ta.",
      "Cái làm mình kiệt sức thực sự thường là mũi tên thứ hai: 'Sao chuyện này cứ xảy ra với mình?', 'Chắc ai cũng ghét mình', 'Tương lai tiêu rồi!'... Những dòng suy nghĩ lặp đi lặp lại ấy biến 10 phút khó chịu thành 3 ngày mất ngủ. Thực tập ở đây đơn giản là tách ra: thấy rõ cái gì đang đau thật, và nhẹ nhàng buông xuống phần tâm tự cộng thêm.",
    ],
    keyTakeaways: [
      "Cảm giác đau hoặc buồn ban đầu (mũi tên 1) là điều tự nhiên của con người.",
      "Nỗi khổ kéo dài thường do phản ứng kháng cự, đổ lỗi và suy diễn (mũi tên 2).",
      "Chỉ cần nhận tên: 'À, đây là mũi tên thứ hai' là đã giảm được phân nửa sức nặng của nó.",
    ],
    misconceptions: [
      {
        wrongThought: "Người tu giỏi là phải chai lì cảm xúc, không biết đau, không biết buồn.",
        wrongPractice: "Đè nén nỗi buồn hoặc sợ hãi rồi tỏ ra lạnh nhạt, vô cảm.",
        rightUnderstanding:
          "Đức Phật không dạy vô cảm; Ngài dạy cảm nhận trung thực nỗi đau thứ nhất với sự tỉnh táo, dịu dàng, mà không đổ thêm dầu vào lửa.",
      },
      {
        wrongThought: "Không bắn mũi tên thứ hai nghĩa là không cần tìm cách chữa trị mũi tên thứ nhất.",
        wrongPractice: "Bị bệnh không đi khám, gặp bất công không xử lý hợp lý.",
        rightUnderstanding:
          "Tâm bình tĩnh giúp ta rút mũi tên thứ nhất (chăm sóc sức khỏe, trao đổi thẳng thắn, tìm giải pháp) hiệu quả hơn rất nhiều.",
      },
    ],
    dailyPractice: {
      title: "Gọi tên mũi tên khi gặp chuyện khó chịu",
      duration: "5 phút khi cần",
      steps: [
        "Khi gặp một chuyện khiến bạn khó chịu hôm nay (chậm trễ, va chạm, lỗi nhỏ...), viết ra 2 dòng hoặc nghĩ thầm:",
        "Dòng 1 — Mũi tên thứ nhất (sự kiện thật): ví dụ 'Mình bị trễ hẹn 15 phút và thấy tim hơi đập nhanh.'",
        "Dòng 2 — Mũi tên thứ hai (câu chuyện tâm đang kể): ví dụ 'Chắc họ nghĩ mình vô trách nhiệm, cả ngày hôm nay hỏng hết rồi.'",
        "Thở ra dài, giữ lại sự thật ở Dòng 1 để xử lý nhẹ nhàng, và mỉm cười buông Dòng 2.",
      ],
      reflectionPrompt: "Câu chuyện 'mũi tên thứ hai' quen thuộc nhất mà tâm mình hay tự kể là gì?",
    },
    termIds: ["vedana", "dukkha", "sati", "tanha"],
  },
  {
    id: "an-5-57",
    order: 6,
    level: "intermediate",
    levelLabel: "Bậc 2 · Tiến tu",
    themeId: "impermanence",
    themeName: "Vô thường & Buông xả",
    title: "Năm điều quán tưởng mỗi ngày",
    paliTitle: "Upajjhatthana Sutta",
    refCode: "AN 5.57",
    collection: "Tăng Chi Bộ (Aṅguttara Nikāya), Chương Năm Pháp",
    traditionNote:
      "Bài kinh thực hành quán chiếu hằng ngày nổi tiếng trong truyền thống Theravāda, dành cho cả người xuất gia và cư sĩ tại gia.",
    sourceNote:
      "Trình bày trung thực 5 quán tưởng cốt lõi từ AN 5.57 (Upajjhatthana Sutta). Lời giảng hướng tới tinh thần tỉnh thức nhẹ nhàng, không bi quan.",
    durationMinutes: 20,
    wordDensity: "Vừa phải",
    summary:
      "Đức Phật dạy 5 sự thật mỗi người nên nhớ lại thường xuyên: tôi phải già, phải bệnh, phải chết, mọi thứ thân yêu rồi phải đổi thay chia ly, và tôi là chủ nhân, người thừa tự của chính nghiệp (hành động) mình tạo ra.",
    excerptVi:
      "Ta phải chịu sự già, không thể thoát khỏi tuổi già. Ta phải chịu sự bệnh, không thể thoát khỏi bệnh tật. Ta phải chịu sự chết, không thể thoát khỏi cái chết. Tất cả những gì ta yêu mến, ưa thích đều sẽ biến đổi và chia lìa. Ta là chủ nhân của nghiệp, là kẻ thừa tự của nghiệp...",
    excerptLabel: "Tóm lược 5 quán tưởng trong AN 5.57",
    teacherExplanation: [
      "Thoạt nghe 5 câu này, nhiều bạn trẻ sẽ giật mình: 'Sao lại phải nghĩ đến già, bệnh, chết mỗi ngày? Có u ám quá không?' Thực tế, Đức Phật khuyên ta nhìn những sự thật đó chính là để bớt kiêu mạn, bớt tranh hơn thua vô ích, và sống sâu sắc hơn với những gì đang có.",
      "Bạn thử nhớ lại một lần người thân nằm viện, hay một lần xa quê thật lâu. Tự nhiên những chuyện nhỏ nhặt từng làm ta tức giận cả tuần bỗng dưng trở nên bé tí. Ta chỉ mong ngồi bên người thương lâu hơn một chút, nói với nhau lời tử tế hơn một chút. Đó chính là sức mạnh chữa lành của việc thấy vô thường (anicca).",
      "Và quán tưởng thứ 5 cực kỳ ấm áp, đầy trao quyền: 'Ta là chủ nhân của nghiệp'. Dù quá khứ ra sao hay cuộc đời biến động thế nào, lời nói và hành động hôm nay vẫn nằm trong tay mình. Điều đó nhắc ta sống có trách nhiệm mà không oán trách hoàn cảnh.",
    ],
    keyTakeaways: [
      "Quán vô thường giúp giảm bớt sự kiêu ngạo, keo kiệt và bám chấp.",
      "Nhớ rằng mọi cuộc gặp gỡ đều hữu hạn giúp ta biết ơn và tử tế hơn ngay lúc này.",
      "Quán 'ta là chủ nhân của nghiệp' nhắc mình rằng thay đổi tích cực luôn bắt đầu từ lựa chọn hiện tại.",
    ],
    misconceptions: [
      {
        wrongThought: "Nghĩ đến vô thường và chia ly là sống bi quan, sợ hãi.",
        wrongPractice: "Tránh né gắn kết, không dám yêu thương hay sống dở dang vì 'đằng nào cũng mất'.",
        rightUnderstanding:
          "Thấy hoa sớm nở tối tàn không khiến người biết ngắm hoa bỏ rơi chậu hoa; trái lại, họ trân quý từng buổi sáng hoa còn tươi.",
      },
      {
        wrongThought: "Quán 'tôi là chủ nhân của nghiệp' để tự dằn vặt vì lỗi lầm cũ.",
        wrongPractice: "Ôm mãi cảm giác tội lỗi vì chuyện đã qua.",
        rightUnderstanding:
          "Mục đích của quán tưởng thứ 5 là thấy được quyền chủ động ở giây phút hiện tại để ngừng làm việc hại và gieo việc lành mới.",
      },
    ],
    dailyPractice: {
      title: "Một khoảnh khắc trân quý thay vì quen thuộc",
      duration: "8 phút",
      steps: [
        "Trong ngày, chọn 1 người thân hoặc 1 điều bình dị bạn hay xem là hiển nhiên (bữa cơm nóng, ánh nắng chiều, sức khỏe đang có).",
        "Nhắc nhẹ mình: 'Điều này rồi cũng sẽ thay đổi theo thời gian.'",
        "Hỏi: 'Vậy hôm nay mình có thể hiện diện trọn vẹn hoặc nói một lời cảm ơn chân thành nào không?'",
      ],
      reflectionPrompt: "Nếu nhớ rằng thời gian bên người thân luôn hữu hạn, hôm nay mình muốn đổi cách cư xử với ai?",
    },
    termIds: ["anicca", "kamma", "upekha", "dukkha"],
  },
  {
    id: "mn-10",
    order: 7,
    level: "advanced",
    levelLabel: "Bậc 3 · Quán chiếu",
    themeId: "mindfulness",
    themeName: "Sống chánh niệm",
    title: "Kinh Niệm Xứ — Bốn nền tảng chánh niệm",
    paliTitle: "Satipaṭṭhāna Sutta",
    refCode: "MN 10",
    collection: "Trung Bộ Kinh (Majjhima Nikāya)",
    traditionNote:
      "Bài kinh cốt tủy về thực hành thiền quán (Vipassanā) và chánh niệm trong truyền thống Theravāda; song song với bản Tứ Niệm Xứ trong Trung A-hàm (Hán tạng).",
    sourceNote:
      "Cấu trúc 4 niệm xứ đúng theo nguyên bản MN 10. Bản diễn giải tránh biến khái niệm này thành lời hứa thành tích hay kỹ thuật chữa bệnh tức thì.",
    durationMinutes: 24,
    wordDensity: "Chuyên sâu",
    summary:
      "Đức Phật trình bày bốn lĩnh vực để đặt sự nhận biết tỉnh thức: Thân (hơi thở, tư thế, cử động), Thọ (cảm giác dễ chịu, khó chịu, trung tính), Tâm (tâm đang tham, giận, phóng tâm hay yên tĩnh), và Pháp (những quy luật và chướng ngại/yếu tố giác ngộ đang diễn ra).",
    excerptPali:
      "Ekāyano ayaṃ, bhikkhave, maggo sattānaṃ visuddhiyā... Yadidaṃ cattāro satipaṭṭhānā.",
    excerptVi:
      "Này các Tỷ-kheo, đây là con đường độc nhất (đi thẳng / hội tụ) đưa đến thanh tịnh cho chúng sinh, vượt qua sầu bi... đó là Bốn Niệm Xứ: quán thân nơi thân, quán thọ nơi thọ, quán tâm nơi tâm, quán pháp nơi pháp — tinh cần, tỉnh giác, chánh niệm, để điều phục tham ưu ở đời.",
    excerptLabel: "Trích yếu mở đầu MN 10 (Satipaṭṭhāna Sutta)",
    teacherExplanation: [
      "Khi nghe chữ 'chánh niệm' (sati) trên mạng, người ta hay nghĩ nó chỉ là ngồi nhắm mắt hít thở cho bớt căng thẳng. Hơi thở đúng là cửa ngõ tuyệt vời — nhưng MN 10 mở ra một bức tranh rộng lớn hơn nhiều: đưa ánh sáng nhận biết vào toàn bộ trải nghiệm sống qua 4 tầng.",
      "Tầng 1 là Thân (kāya): khi thở vào biết mình đang thở vào; khi đi, đứng, ngồi, nằm, ăn cơm, rửa bát, biết thân đang cử động. Tầng 2 là Thọ (vedanā): thấy rõ cảm giác lúc này là dễ chịu, khó chịu hay bình bình — trước khi nó kịp kéo mình đi thích hay ghét.",
      "Tầng 3 là Tâm (citta): không cần xua đuổi cơn giận hay nỗi lo, chỉ nhận diện trung thực 'có tâm sân đang ở đây', 'có tâm lo lắng đang ở đây'. Và Tầng 4 là Pháp (dhammā): quan sát cách những trạng thái ấy sinh lên nhờ điều kiện nào, tan đi nhờ điều kiện nào (ví dụ ngũ triền cái, ngũ uẩn, thất giác chi).",
      "Điểm hay nhất là câu kết lặp đi lặp lại trong kinh: 'sống không nương tựa, không chấp trước bất cứ điều gì ở đời' — nghĩa là quan sát mà không phán xét, không vội nắm giữ hay xua đuổi.",
    ],
    keyTakeaways: [
      "Chánh niệm có 4 nền tảng rõ ràng: Thân → Thọ → Tâm → Pháp.",
      "Mục tiêu không phải ép đầu óc trống rỗng, mà là nhận biết trung thực điều đang xảy ra.",
      "Có thể thực tập chánh niệm cả khi ngồi yên lẫn khi đi, ăn, làm việc bình thường.",
    ],
    misconceptions: [
      {
        wrongThought: "Ngồi thiền đúng là đầu óc phải hoàn toàn không có suy nghĩ nào.",
        wrongPractice: "Tự bực bội và bỏ cuộc mỗi khi thấy suy nghĩ kéo đến trong lúc ngồi yên.",
        rightUnderstanding:
          "Khi nhận ra mình đang suy nghĩ, khoảnh khắc 'biết ra' ấy chính là chánh niệm (sati) rồi. Không cần đánh nhau với suy nghĩ.",
      },
      {
        wrongThought: "Chỉ dùng chánh niệm để thư giãn nhanh, nếu còn bực bội thì là sai cách.",
        wrongPractice: "Xem cảm giác khó chịu là thất bại của buổi thực tập.",
        rightUnderstanding:
          "MN 10 dạy quán cả tâm tán loạn lẫn tâm định tĩnh. Thấy rõ cơn bồn chồn đang có cũng là một bài học quý giá về tự hiểu mình.",
      },
    ],
    dailyPractice: {
      title: "Quét nhanh 3 phút theo 3 tầng: Thân · Thọ · Tâm",
      duration: "10 phút",
      steps: [
        "Ngồi thẳng lưng thoải mái ở ghế hoặc bồ đoàn. Đưa sự chú ý về cảm giác hai bàn chân chạm sàn và 5 hơi thở tự nhiên (Thân).",
        "Ghi nhận cảm giác nổi trội nhất lúc này: dễ chịu, khó chịu, hay trung tính? (Thọ) Không cần đổi nó.",
        "Hỏi nhẹ: 'Màu sắc của tâm mình bây giờ thế nào — vội vã, mệt mỏi, bình lặng, hay tò mò?' (Tâm). Chỉ biết và mỉm cười.",
      ],
      reflectionPrompt: "Hôm nay khi thử quan sát cả Thân, Thọ và Tâm, mình phát hiện điều nhỏ nào trước đây hay bỏ sót?",
    },
    termIds: ["sati", "vedana", "citta", "samadhi", "khandha"],
  },
  {
    id: "sn-56-11",
    order: 8,
    level: "advanced",
    levelLabel: "Bậc 3 · Quán chiếu",
    themeId: "suffering-joy",
    themeName: "Hiểu khổ & Hạnh phúc",
    title: "Kinh Chuyển Pháp Luân — Trung Đạo & Tứ Thánh Đế",
    paliTitle: "Dhammacakkappavattana Sutta",
    refCode: "SN 56.11",
    collection: "Tương Ưng Bộ (Saṃyutta Nikāya), Tương Ưng Sự Thật",
    traditionNote:
      "Được truyền thống ghi nhận là bài pháp đầu tiên Đức Phật giảng sau khi giác ngộ, là nền tảng chung cho mọi truyền thống Phật giáo.",
    sourceNote:
      "Tóm tắt chuẩn xác cấu trúc Trung Đạo, Tứ Thánh Đế và Bát Thánh Đạo từ SN 56.11. Cần lưu ý đây là bài giảng cô đọng để dễ nắm khung tổng thể.",
    durationMinutes: 26,
    wordDensity: "Chuyên sâu",
    summary:
      "Bài kinh mở ra con đường Trung Đạo — không buông thả theo khoái lạc giác quan, cũng không ép xác khổ hạnh. Sau đó trình bày Bốn Sự Thật Cao Quý (Tứ Thánh Đế): nhận diện khổ, nguyên nhân sinh khổ (ái/bám chấp), khả năng dứt khổ, và con đường tám nhánh (Bát Thánh Đạo).",
    excerptVi:
      "Có hai cực đoan mà người tầm cầu giải thoát không nên theo: đắm say khoái lạc thấp hèn nơi dục lạc, và tự làm khổ thân xác một cách vô ích. Tránh xa hai cực đoan này là Trung Đạo do Như Lai chứng ngộ, đưa đến mắt sáng, trí tuệ, an tịnh, thắng trí và Niết-bàn — chính là Bát Thánh Đạo.",
    excerptLabel: "Diễn ý trích yếu SN 56.11 (Trung Đạo & Tứ Thánh Đế)",
    teacherExplanation: [
      "Rất nhiều người mới nghe câu 'Tứ Thánh Đế' thì tưởng đây là triết thuyết cao siêu hoặc yếm thế. Cách dễ hiểu nhất mà nhiều vị thầy hay dùng là hình ảnh người bác sĩ khám bệnh:",
      "(1) Khổ đế (Dukkha): Bác sĩ gọi tên đúng sự bất toàn và nỗi khổ đang có — không né tránh cũng không phóng đại. (2) Tập đế (Samudaya): Tìm đúng nguyên nhân gốc, thường là sự bám chấp và khát khao chiếm hữu (taṇhā). (3) Diệt đế (Nirodha): Tin rằng căn bệnh ấy *có thể* được chữa lành và giảm nhẹ. (4) Đạo đế (Magga): Toa thuốc thực tế gồm 8 yếu tố cân bằng giữa Hiểu đúng (Tuệ), Sống lành (Giới) và Nuôi tâm vững (Định).",
      "Điều đẹp đẽ nhất của bài kinh là chữ 'Trung Đạo'. Bạn không cần phải chạy theo mọi ham muốn mới gọi là tận hưởng, cũng chẳng cần hành hạ bản thân mới gọi là tu giỏi. Sự bình an bền bỉ luôn nằm ở sự cân bằng tỉnh táo.",
    ],
    keyTakeaways: [
      "Trung Đạo là tránh cả buông thả quá mức lẫn khắt khe ép xác.",
      "Tứ Thánh Đế không phải tuyên bố bi quan, mà là phương pháp chẩn đoán và chữa lành nỗi khổ rất thực tế.",
      "Bát Thánh Đạo bao trùm trọn vẹn đời sống: nhận thức, tư duy, lời nói, việc làm, nghề nghiệp, nỗ lực, chánh niệm và định tĩnh.",
    ],
    misconceptions: [
      {
        wrongThought: "“Đời là bể khổ” nên sống trên đời không có chút niềm vui nào đáng trân trọng.",
        wrongPractice: "Chán nản, xa lánh niềm vui lành mạnh của gia đình, thiên nhiên và nghệ thuật.",
        rightUnderstanding:
          "Đức Phật không phủ nhận niềm vui; Ngài chỉ ra niềm vui mong manh luôn kèm sự bất toàn (dukkha) nếu ta bám chấp vào nó như thứ vĩnh viễn.",
      },
      {
        wrongThought: "Tu là phải tự làm khó bản thân càng nhiều càng tốt.",
        wrongPractice: "Nhịn ăn quá sức, thức khuya ép mình ngồi thiền đau nhức rồi tự xem là công phu.",
        rightUnderstanding:
          "Trung Đạo rõ ràng bác bỏ khổ hạnh ép xác. Chăm sóc thân thể khỏe mạnh, nghỉ ngơi đủ là trợ duyên thiết yếu cho trí tuệ.",
      },
    ],
    dailyPractice: {
      title: "Soi chiếu 1 nỗi băn khoăn bằng 4 bước 'người bác sĩ'",
      duration: "10 phút",
      steps: [
        "Chọn 1 điều đang làm bạn băn khoăn nhẹ (ví dụ: áp lực công việc hoặc một thói quen muốn đổi).",
        "Ghi 4 dòng ngắn: (1) Điều bất ổn thật sự là gì? (2) Mình đang bám vào mong muốn hay nỗi sợ nào? (3) Nếu bớt bám điều đó, sự nhẹ nhõm sẽ ra sao? (4) Một nhánh nhỏ trong Bát Thánh Đạo mình áp dụng được tuần này là gì (ví dụ: Chánh ngữ / Chánh tinh tấn)?",
      ],
      reflectionPrompt: "Trong đời sống hiện tại, mình có đang vô tình nghiêng về cực đoan 'buông thả' hay 'tự ép quá sức' không?",
    },
    termIds: ["dukkha", "tanha", "nibbana", "sila", "samadhi", "panna"],
  },
  {
    id: "sn-12-15",
    order: 9,
    level: "advanced",
    levelLabel: "Bậc 3 · Quán chiếu",
    themeId: "dependent-origination",
    themeName: "Nghiệp & Duyên khởi",
    title: "Kinh Kaccānagotta — Trung đạo của Duyên khởi",
    paliTitle: "Kaccānagotta Sutta",
    refCode: "SN 12.15",
    collection: "Tương Ưng Bộ (Saṃyutta Nikāya), Tương Ưng Nhân Duyên",
    traditionNote:
      "Bài kinh nền tảng cho cả Theravāda và Đại thừa (về sau được ngài Long Thọ — Nāgārjuna trực tiếp nhắc đến trong Trung Luận khi bàn về Trung Đạo và Tánh Không).",
    sourceNote:
      "Tóm tắt chuẩn xác lập luận cốt lõi từ SN 12.15. Nêu rõ mối liên hệ lịch sử với tư tưởng Đại thừa mà không đồng nhất giản đơn hai hệ thống chú giải.",
    durationMinutes: 28,
    wordDensity: "Chuyên sâu",
    summary:
      "Khi Tôn giả Kaccānagotta hỏi thế nào là Chánh kiến (thấy đúng), Đức Phật chỉ ra rằng phần lớn thế gian bám vào hai cực đoan: 'mọi thứ hiện hữu cố định mãi mãi' (có) hoặc 'chết là hết sạch, chẳng có gì tiếp nối' (không). Chánh kiến đi con đường ở giữa: thấy vạn pháp sinh khởi và hoại diệt do các điều kiện (Duyên khởi).",
    excerptPali:
      "Sabbaṃ atthīti kho, kaccāna, ayam eko anto. Sabbaṃ natthīti ayaṃ dutiyo anto. Ete te, kaccāna, ubho ante anupagamma majjhena tathāgato dhammaṃ deseti.",
    excerptVi:
      "Này Kaccāna, 'tất cả đều hiện hữu (thường hằng)' là một cực đoan. 'Tất cả đều không hiện hữu (hư vô)' là cực đoan thứ hai. Không đi vào hai cực đoan ấy, Như Lai thuyết pháp theo con đường ở giữa: do cái này có nên cái kia có; do cái này sinh nên cái kia sinh; do cái này không nên cái kia không.",
    excerptLabel: "Trích yếu cốt lõi SN 12.15 (Kaccānagotta Sutta)",
    teacherExplanation: [
      "Nếu bạn thấy mình hay suy nghĩ theo kiểu trắng–đen: 'Tôi là người nóng tính bẩm sinh, không bao giờ sửa được đâu' (thường kiến — cố định), hoặc 'Thôi kệ đi, đời chả có ý nghĩa gì đâu, cố cũng vậy' (đoạn kiến — hư vô), thì bài kinh này giống như mở toang cánh cửa sổ cho thoáng khí.",
      "Duyên khởi (paṭiccasamuppāda) nhắc rằng không một con người, tính cách, cảm xúc hay hoàn cảnh nào đứng một mình độc lập. Một cơn giận chỉ xuất hiện khi có đủ duyên: cơ thể đang mệt, cộng với ký ức cũ bị chạm tới, cộng với lời nói thiếu khéo léo, cộng với sự thiếu chánh niệm lúc đó. Chỉ cần đổi một duyên thôi — ví dụ ngủ đủ hơn hoặc thở chậm lại — kết quả đã khác rồi.",
      "Trong truyền thống Phật giáo, cách hiểu này mở ra niềm hy vọng vô cùng thực tế: vì mọi thứ đều do duyên hợp mà nên, chẳng có nỗi buồn nào đóng băng vĩnh viễn, và cũng chẳng ai bị đóng khung mãi mãi trong sai lầm cũ.",
    ],
    keyTakeaways: [
      "Chánh kiến là thấy vạn vật vận hành theo mạng lưới điều kiện, không rơi vào cố định hóa hay hư vô hóa.",
      "Thay đổi một điều kiện nhỏ (duyên) có thể chuyển hóa cả một phản ứng quen thuộc.",
      "Hiểu Duyên khởi giúp ta bớt đổ lỗi tuyệt đối cho một cá nhân — kể cả chính mình.",
    ],
    misconceptions: [
      {
        wrongThought: "Duyên khởi / Nghiệp nghĩa là mọi việc đã được định sẵn, ta không thể thay đổi gì.",
        wrongPractice: "Thụ động chấp nhận đau khổ hoặc bất công vì nghĩ 'chắc do số phận rồi'.",
        rightUnderstanding:
          "Định mệnh là một dạng 'thường kiến' mà chính bài kinh này bác bỏ. Duyên khởi khẳng định mọi thứ luôn chuyển biến khi điều kiện hiện tại thay đổi.",
      },
      {
        wrongThought: "Vì 'tất cả do duyên, không có cái tôi cố định' nên chẳng cần giữ đạo đức hay chịu trách nhiệm.",
        wrongPractice: "Làm tổn thương người khác rồi nói 'chỉ là duyên thôi'.",
        rightUnderstanding:
          "Đó là rơi vào cực đoan hư vô (đoạn kiến). Chính vì hành động của ta là một mắt xích (duyên) mạnh mẽ, nên ta càng cần hành động tỉnh táo và có trách nhiệm.",
      },
    ],
    dailyPractice: {
      title: "Vẽ bản đồ 3 mắt xích (Duyên) của một thói quen",
      duration: "10 phút",
      steps: [
        "Chọn 1 phản ứng quen thuộc bạn muốn hiểu hơn (ví dụ: hay lướt mạng muộn, hay cáu lúc đói/mệt).",
        "Ghi ra 3 điều kiện thường có mặt ngay trước khi phản ứng ấy xảy ra (thời điểm, thể trạng, suy nghĩ kích hoạt).",
        "Khoanh tròn 1 điều kiện dễ thay đổi nhất và thử điều chỉnh nhẹ trong ngày mai — không cần hoàn hảo ngay lập tức.",
      ],
      reflectionPrompt: "Nhãn dán cố định nào mình hay tự gắn cho bản thân ('mình lúc nào cũng...') có thể được nhìn lại như một thói quen do duyên?",
    },
    termIds: ["paticcasamuppada", "anatta", "anicca", "kamma", "panna"],
  },
  {
    id: "dhp-223",
    order: 10,
    level: "beginner",
    levelLabel: "Bậc 1 · Sơ tâm",
    themeId: "compassion",
    themeName: "Tình thương & Quan hệ",
    title: "Thắng giận bằng không giận",
    paliTitle: "Kodhavagga — Akkodhena jine kodhaṃ",
    refCode: "Dhp 223",
    collection: "Kinh Pháp Cú (Dhammapada), Phẩm Phẫn Nộ",
    traditionNote:
      "Câu kệ ngắn gọn nổi tiếng thuộc truyền thống Pāli, thường được chia sẻ rộng rãi trong gia đình và giáo dục cảm xúc.",
    sourceNote:
      "Dựa trên nguyên văn Pāli Dhp 223; phần ví dụ ứng dụng đời sống là diễn giải biên soạn mới.",
    durationMinutes: 9,
    wordDensity: "Ngắn gọn",
    summary:
      "Cơn giận không bao giờ dịu đi nếu ta trả đũa bằng một cơn giận lớn hơn. Hãy lấy tâm bình tĩnh hóa giải nóng nảy, lấy điều thiện hóa giải điều chưa thiện, lấy sự sẻ chia hóa giải ích kỷ và lấy sự thật hóa giải lời gian dối.",
    excerptPali:
      "Akkodhena jine kodhaṃ, asādhuṃ sādhunā jine; jine kadariyaṃ dānena, saccena alikavādinaṃ.",
    excerptVi:
      "Không giận thắng phẫn nộ, thiện thắng điều bất thiện, bố thí thắng xan tham, chân thật thắng hư ngụy.",
    excerptLabel: "Trích yếu Dhp 223 (Kinh Pháp Cú)",
    teacherExplanation: [
      "Khi ai đó nói một câu khó nghe, phản xạ quen thuộc của mình là 'nói lại cho hả dạ'. Thế nhưng bạn để ý xem, sau cuộc cãi vã 'chiến thắng', lòng mình có thực sự nhẹ hơn không? Thường là cả hai cùng mệt mỏi suốt cả buổi tối.",
      "Đức Phật gợi ra một lối đi rất khác: đổi chất liệu bên trong thay vì cố áp đảo bên ngoài. Dùng sự mát dịu (không giận) để làm hạ nhiệt ngọn lửa; dùng sự rõ ràng và chân thành để tháo gỡ hiểu lầm.",
      "Cũng cần nhớ kỹ: 'không giận' không phải là im lặng chịu đựng bất công. Bạn vẫn có thể góp ý thẳng thắn và đặt ranh giới rõ ràng — chỉ là nói với giọng điềm tĩnh thay vì để cơn nóng làm chủ.",
    ],
    keyTakeaways: [
      "Dùng cơn giận đối đầu cơn giận chỉ làm lửa cháy lớn hơn.",
      "Sự bình tĩnh và chân thật bền vững hơn việc thắng thua bằng lời nói.",
      "Nói lời điềm tĩnh vẫn giữ được ranh giới và sự tự tôn lành mạnh.",
    ],
    misconceptions: [
      {
        wrongThought: "Thắng giận bằng không giận nghĩa là ai bắt nạt gì cũng phải nín nhịn cho xong.",
        wrongPractice: "Dồn nén uất ức lâu ngày rồi bùng nổ mạnh hơn hoặc rơi vào mệt mỏi.",
        rightUnderstanding:
          "Ta chọn bình tĩnh để xử lý vấn đề sáng suốt hơn, chứ không phủ nhận cảm xúc hay chấp nhận tổn hại.",
      },
    ],
    dailyPractice: {
      title: "Hạ nhiệt 10 giây trong một tình huống bất đồng",
      duration: "5 phút",
      steps: [
        "Khi nghe một lời khiến bạn hơi nóng mặt, hít vào 4 nhịp và thở ra chậm 6 nhịp trước khi đáp.",
        "Thử dùng giọng nói chậm và nhỏ hơn một chút so với phản xạ thường ngày.",
        "Buổi tối ghi lại 1 câu ngắn cảm giác của mình sau khi chọn cách nói mềm hơn.",
      ],
      reflectionPrompt: "Hôm nay mình có giữ được sự dịu giọng trong lúc chưa đồng ý với ai đó không?",
    },
    termIds: ["metta", "sila", "citta", "upekha"],
  },
  {
    id: "an-4-95",
    order: 11,
    level: "beginner",
    levelLabel: "Bậc 1 · Sơ tâm",
    themeId: "ethics",
    themeName: "Đạo đức & Lối sống",
    title: "Bốn hạng người & Tự soi lại mình",
    paliTitle: "Chavalāta Sutta",
    refCode: "AN 4.95",
    collection: "Tăng Chi Bộ (Aṅguttara Nikāya), Chương Bốn Pháp",
    traditionNote:
      "Bài kinh thực tiễn về sự cân bằng giữa việc chăm sóc bản thân và giúp ích người xung quanh.",
    sourceNote:
      "Tóm lược từ nguyên tác Pāli AN 4.95 (Chavalāta Sutta).",
    durationMinutes: 11,
    wordDensity: "Ngắn gọn",
    summary:
      "Kinh nêu bốn cách sống: (1) không lo cho mình lẫn người; (2) chỉ biết giúp người mà bỏ bê chính mình; (3) chỉ chăm lo cho mình mà không quan tâm ai; và (4) cao đẹp nhất: tự nuôi dưỡng tâm lành cho mình đồng thời nâng đỡ người khác.",
    excerptVi:
      "Trong bốn hạng người ấy, người thực hành vì lợi ích cho cả mình và cho người khác là bậc cao đẹp nhất, thù thắng nhất — như ngọn đèn vừa sáng bên trong vừa soi đường cho xung quanh.",
    excerptLabel: "Diễn ý trích yếu AN 4.95 (Chavalāta Sutta)",
    teacherExplanation: [
      "Nhiều người tốt rất hay rơi vào hạng thứ hai: lúc nào cũng lo lắng cho gia đình, đồng nghiệp, bạn bè nhưng lại quên nghỉ ngơi, quên chăm sóc cảm xúc chính mình. Rồi một ngày cơ thể và tâm trí kiệt sức, họ lại trở nên dễ cáu với chính người mình thương.",
      "Đức Phật không dạy ích kỷ, cũng không dạy hy sinh đến cạn kiệt. Ngài khuyên ta giữ sự cân bằng ấm áp: mình có bình an, khỏe mạnh và trung thực với bản thân thì sự giúp đỡ dành cho người khác mới bền lâu được.",
    ],
    keyTakeaways: [
      "Tự chăm sóc bản thân đúng cách là nền tảng để yêu thương người khác bền vững.",
      "Học cách cân bằng giữa 'chăm mình' và 'giúp người' mỗi ngày.",
      "Bốn hạng người là chiếc gương để tự soi nhẹ, không phải thước đo để phán xét ai.",
    ],
    misconceptions: [
      {
        wrongThought: "Dành thời gian nghỉ ngơi hay học cho bản thân là ích kỷ.",
        wrongPractice: "Luôn nhận thêm trách nhiệm dù đang quá tải và bất an.",
        rightUnderstanding:
          "Chăm sóc nội tâm vững chãi giúp bạn có mặt trọn vẹn và hiền hòa hơn bên người thân.",
      },
    ],
    dailyPractice: {
      title: "Hai việc nhỏ: một cho mình, một cho người",
      duration: "5 phút",
      steps: [
        "Buổi sáng chọn 1 việc tử tế nhỏ cho chính mình (uống đủ nước, nghỉ mắt 10 phút, đi bộ ngắn).",
        "Chọn 1 việc nhỏ nâng đỡ người xung quanh (một tin nhắn hỏi thăm, một lời cảm ơn rõ ràng).",
      ],
      reflectionPrompt: "Gần đây mình đang nghiêng về 'bỏ quên bản thân' hay 'ít để ý tới người quanh mình'?",
    },
    termIds: ["kusala", "karuna", "metta", "sila"],
  },
  {
    id: "mn-20",
    order: 12,
    level: "intermediate",
    levelLabel: "Bậc 2 · Tiến tu",
    themeId: "mind-peace",
    themeName: "Bình an & Tâm thức",
    title: "Năm cách làm lắng suy nghĩ rối bời",
    paliTitle: "Vitakkasaṇṭhāna Sutta",
    refCode: "MN 20",
    collection: "Trung Bộ Kinh (Majjhima Nikāya)",
    traditionNote:
      "Bài kinh thực hành tâm lý rất thực tế trong Trung Bộ Kinh, được ứng dụng rộng rãi khi đối diện suy nghĩ lo âu lặp đi lặp lại.",
    sourceNote:
      "Tóm tắt đúng trình tự 5 phương pháp của nguyên bản MN 20 (Vitakkasaṇṭhāna Sutta).",
    durationMinutes: 16,
    wordDensity: "Vừa phải",
    summary:
      "Khi những suy nghĩ lo âu, bực bội hay so sánh cứ quay vòng không dứt, kinh dạy 5 bước từ nhẹ đến mạnh: (1) đổi sang một ý nghĩ lành mạnh khác; (2) nhìn rõ hậu quả mệt mỏi của suy nghĩ ấy; (3) tạm buông sự chú ý khỏi nó; (4) thư giãn nguyên nhân kích hoạt; (5) giữ vững quyết tâm dừng lại.",
    excerptVi:
      "Ví như người thợ mộc khéo tay dùng một cái chốt nhỏ đẩy bật cái chốt thô ra ngoài — khi suy nghĩ bất thiện khởi lên, hãy hướng tâm sang một đề tài khác lành mạnh hơn.",
    excerptLabel: "Tóm ý hình ảnh ẩn dụ trong MN 20",
    teacherExplanation: [
      "Nếu bạn từng nằm trằn trọc cả tiếng chỉ vì một câu nói thoáng qua lúc chiều, bài kinh MN 20 giống như hộp dụng cụ nhỏ gọn đặt ngay đầu giường.",
      "Điểm rất nhân văn của bài kinh là không bắt bạn phải 'dập tắt suy nghĩ' bằng bạo lực ngay lập tức. Bước nhẹ nhất luôn là thay đổi điểm tựa: thay vì cứ nhai lại chuyện bực mình, chuyển sự chú ý sang hơi thở, một việc làm tay chân cụ thể, hoặc một điều đáng biết ơn. Nếu nó vẫn quay lại, ta mới nhìn thẳng: 'Nghĩ tiếp chuyện này 10 phút nữa có giúp gì không, hay chỉ làm tim mình mệt thêm?'",
      "Hiểu 5 bước này, bạn sẽ thấy việc chăm sóc tâm trí hoàn toàn có phương pháp rõ ràng và dịu dàng.",
    ],
    keyTakeaways: [
      "Đừng đánh nhau với suy nghĩ rối bời — hãy nhẹ nhàng chuyển hướng chú ý trước.",
      "Nhìn rõ hệ quả mệt mỏi giúp tâm tự bớt muốn bám vào vòng lặp suy diễn.",
      "Khi cơ thể được thả lỏng, dòng suy nghĩ căng thẳng cũng chậm lại theo.",
    ],
    misconceptions: [
      {
        wrongThought: "Chỉ cần ép mình ngừng nghĩ là được.",
        wrongPractice: "Càng gồng mình chống lại, suy nghĩ lo âu càng bật lại mạnh hơn.",
        rightUnderstanding:
          "Kinh đặt bước 'thay thế / buông chú ý / thư giãn' trước bước 'kiên quyết', luôn đi từ nhẹ nhàng đến vững vàng.",
      },
    ],
    dailyPractice: {
      title: "Thử 1 bước trong 5 bước khi tâm bị quay vòng",
      duration: "5 phút khi cần",
      steps: [
        "Khi thấy mình đang nghĩ lặp đi lặp lại một chuyện buồn hoặc lo, đặt nhẹ tay lên bụng.",
        "Thử bước 1: đổi sang cảm nhận 5 hơi thở hoặc đi uống một ly nước ấm.",
        "Nếu vẫn còn vương, thử bước 2: hỏi nhẹ 'Suy nghĩ này đang giúp mình tìm giải pháp hay chỉ làm mình mỏi mệt?'",
      ],
      reflectionPrompt: "Trong 5 bước của MN 20, bước nào hợp với tính cách của mình nhất?",
    },
    termIds: ["sati", "citta", "samadhi", "vedana"],
  },
  {
    id: "sn-35-85",
    order: 13,
    level: "intermediate",
    levelLabel: "Bậc 2 · Tiến tu",
    themeId: "impermanence",
    themeName: "Vô thường & Buông xả",
    title: "Nhìn lại sáu giác quan & Tánh không",
    paliTitle: "Suññata Sutta",
    refCode: "SN 35.85",
    collection: "Tương Ưng Bộ (Saṃyutta Nikāya), Tương Ưng Sáu Xứ",
    traditionNote:
      "Bài kinh ngắn nền tảng về nghĩa 'trống rỗng' (suññata) trong Phật giáo sơ kỳ — không phải hư vô, mà là không có một 'cái tôi' cố định bất biến.",
    sourceNote:
      "Dựa trên ý gốc Pāli SN 35.85 (Suññata Sutta).",
    durationMinutes: 15,
    wordDensity: "Vừa phải",
    summary:
      "Khi Tôn giả Ānanda hỏi vì sao nói 'thế gian trống rỗng', Đức Phật giải thích giản dị: mắt, tai, mũi, lưỡi, thân, ý — cùng những hình ảnh, âm thanh, cảm xúc tiếp xúc qua chúng — đều trống rỗng một cái ngã vĩnh cửu, cố định không đổi.",
    excerptVi:
      "Này Ānanda, vì nó trống rỗng đối với 'tự ngã' và những gì thuộc về 'tự ngã', nên mới nói thế gian là trống rỗng.",
    excerptLabel: "Trích yếu SN 35.85 (Suññata Sutta)",
    teacherExplanation: [
      "Từ 'không' hay 'trống rỗng' rất dễ gây hiểu lầm thành 'đời chẳng có nghĩa lý gì'. Nhưng SN 35.85 giải thích lại cực kỳ thực tế: mọi trải nghiệm qua mắt, tai, mũi, lưỡi, thân và ý đều luôn biến động, không có phần nào đứng yên mãi để ta gắn nhãn 'cái này mãi mãi là tôi' hay 'chuyện này mãi mãi là của tôi'.",
      "Nhờ hiểu như vậy, khi nghe một lời khen ta đỡ kiêu ngạo, và khi gặp một lời chê ta cũng đỡ sụp đổ — vì âm thanh đó thoáng qua tai, khơi một cảm giác nhất thời rồi lại tan đi.",
    ],
    keyTakeaways: [
      "Trong kinh gốc, 'trống rỗng' nghĩa là không có cái tôi cứng nhắc bất biến — không phải hư vô.",
      "Sáu giác quan luôn tiếp xúc và đổi thay từng giây.",
      "Nhận ra tính thoáng qua giúp ta nhẹ gánh trước khen–chê.",
    ],
    misconceptions: [
      {
        wrongThought: "Thế gian trống rỗng nghĩa là mọi thứ đều giả tạo, chẳng cần yêu thương hay cố gắng.",
        wrongPractice: "Thờ ơ với cuộc sống và người thân.",
        rightUnderstanding:
          "Chính vì không có gì đóng băng cố định, mọi cuộc gặp gỡ hiện tại càng trở nên đáng trân quý và có thể chuyển hóa.",
      },
    ],
    dailyPractice: {
      title: "Chạm nhẹ 1 phút vào âm thanh và ánh sáng",
      duration: "5 phút",
      steps: [
        "Ngồi yên 1 phút, lắng nghe một âm thanh từ xa xuất hiện rồi lặng dần.",
        "Ghi nhận: 'Âm thanh đến rồi đi — mình nghe mà không cần nắm giữ hay xua đuổi.'",
      ],
      reflectionPrompt: "Hôm nay có cảm giác hay ý kiến nào từng khiến mình nghĩ nó 'chắc chắn mãi mãi' nhưng thật ra đã đổi rồi?",
    },
    termIds: ["anatta", "anicca", "khandha", "panna"],
  },
  {
    id: "sn-46-55",
    order: 14,
    level: "advanced",
    levelLabel: "Bậc 3 · Quán chiếu",
    themeId: "mind-peace",
    themeName: "Bình an & Tâm thức",
    title: "Năm chướng ngại như mặt nước",
    paliTitle: "Saṅgārava Sutta",
    refCode: "SN 46.55",
    collection: "Tương Ưng Bộ (Saṃyutta Nikāya), Tương Ưng Giác Chi",
    traditionNote:
      "Ví dụ hình ảnh nổi tiếng về 5 chướng ngại (triền cái) làm tâm khó soi rõ chính mình, rất trực quan cho mọi lứa tuổi.",
    sourceNote:
      "Bám sát 5 ẩn dụ mặt nước trong SN 46.55 (Saṅgārava Sutta).",
    durationMinutes: 20,
    wordDensity: "Chuyên sâu",
    summary:
      "Vì sao có lúc ta đọc sách rất nhiều mà vẫn không hiểu được lòng mình? Đức Phật ví tâm bị 5 chướng ngại như chậu nước: pha màu sặc sỡ (ham muốn), đang đun sôi (sân giận), phủ rong rêu (lười mỏi), gió thổi gợn sóng (lo âu xao động), và đặt trong bóng tối (nghi ngờ mịt mù).",
    excerptVi:
      "Cũng vậy, khi tâm bị ham muốn, sân giận, hôn trầm lười biếng, trạo cử lo âu hay nghi ngờ che mờ — con người khó lòng thấy rõ lợi ích đích thực cho mình và cho người khác.",
    excerptLabel: "Tóm ý hình ảnh chậu nước trong SN 46.55",
    teacherExplanation: [
      "Nếu bạn từng thử nhìn mặt mình soi vào chậu nước đang sôi hay bị gió thổi mạnh, bạn biết ngay là không thể thấy rõ được. Tâm trí chúng ta cũng y hệt như vậy.",
      "Điều tuyệt vời của ẩn dụ này là nó xóa tan mặc cảm tội lỗi: lúc bạn đang nóng giận hay lo lắng, bạn không phải là 'người xấu', chỉ là mặt nước trong lòng đang có sóng. Nhiệm vụ của ta không phải đập vỡ chậu nước, mà chỉ tạm dừng lại một chút để bụi lắng xuống và nước yên trở lại.",
    ],
    keyTakeaways: [
      "Không thấy rõ đường đi thường vì 5 trạng thái tạm thời đang khuấy động mặt nước tâm.",
      "Tránh đưa ra quyết định lớn ngay khi nước lòng đang sôi (giận) hoặc quá nhiều sóng (lo).",
      "Chờ tâm lắng lại rồi hãy nhìn lại câu hỏi cũ — câu trả lời sẽ sáng rõ hơn hẳn.",
    ],
    misconceptions: [
      {
        wrongThought: "Thấy tâm mình hay xao động là dấu hiệu không thể tu tập hay thay đổi.",
        wrongPractice: "Tự chán nản và bỏ dở thực hành.",
        rightUnderstanding:
          "Nhận ra mặt nước đang có sóng chính là giây phút đầu tiên của sự tỉnh táo.",
      },
    ],
    dailyPractice: {
      title: "Gọi tên 'trạng thái mặt nước' trước quyết định quan trọng",
      duration: "5 phút",
      steps: [
        "Trước khi chốt một việc hoặc trả lời một câu khó, thử tự hỏi: 'Mặt nước tâm mình lúc này đang phẳng, đang có sóng lo, hay đang nóng?'",
        "Nếu chưa phẳng, xin phép tạm nghỉ 15 phút hoặc để sang sáng mai.",
      ],
      reflectionPrompt: "Trong 5 trạng thái (ham muốn, nóng giận, mệt mỏi, lo âu, nghi ngờ), 'mặt nước' nào hay ghé thăm mình nhất?",
    },
    termIds: ["samadhi", "sati", "citta", "panna"],
  },
  {
    id: "mn-118",
    order: 15,
    level: "advanced",
    levelLabel: "Bậc 3 · Quán chiếu",
    themeId: "mindfulness",
    themeName: "Sống chánh niệm",
    title: "Chánh niệm theo hơi thở vào–ra",
    paliTitle: "Ānāpānasati Sutta",
    refCode: "MN 118",
    collection: "Trung Bộ Kinh (Majjhima Nikāya)",
    traditionNote:
      "Bài kinh nền tảng xuyên suốt các truyền thống Theravāda và Thiền Đại thừa về thực hành nuôi dưỡng bình an và sáng suốt từ chính hơi thở.",
    sourceNote:
      "Tóm lược đúng cấu trúc 4 nhóm (Thân – Thọ – Tâm – Pháp) của MN 118.",
    durationMinutes: 25,
    wordDensity: "Chuyên sâu",
    summary:
      "Hơi thở luôn đi cùng ta suốt cuộc đời. Kinh Ānāpānasati trình bày 16 bước thực tập chia thành 4 nhóm rõ ràng: theo dõi hơi thở & thả lỏng thân; nhận biết niềm vui an ổn và cảm giác; lắng dịu & làm sáng tâm; và quán chiếu sự thay đổi, buông xả nhẹ nhàng.",
    excerptPali:
      "Dīghaṃ vā assasanto ‘dīghaṃ assasāmī’ti pajānāti, dīghaṃ vā passasanto ‘dīghaṃ passasāmī’ti pajānāti.",
    excerptVi:
      "Thở vào dài, vị ấy biết rõ mình đang thở vào dài. Thở ra dài, vị ấy biết rõ mình đang thở ra dài. Thở vào ngắn hay thở ra ngắn, vị ấy cũng đều biết rõ như vậy.",
    excerptLabel: "Trích yếu bước đầu của MN 118",
    teacherExplanation: [
      "Nếu phải chọn một bài thực tập bạn có thể mang theo tới bất cứ đâu — đang ngồi ở bàn làm việc, trên xe buýt, hay trước lúc đi ngủ — đó chính là hơi thở.",
      "MN 118 không yêu cầu bạn phải cố hít sâu đến chóng mặt. Bước đầu giản dị vô cùng: thở thế nào biết đúng thế ấy. Sau khi đã quen với hơi thở dài ngắn tự nhiên, bạn mới nhẹ nhàng thả lỏng vùng vai, hàm và cả cơ thể. Chính sự thư giãn đó mở ra cảm giác dễ chịu bình dị ngay hiện tại mà không cần tìm kiếm đâu xa.",
    ],
    keyTakeaways: [
      "Không cần ép hơi thở phải thật sâu hay hoàn hảo — chỉ cần nhận biết trung thực.",
      "Hơi thở là chiếc neo dịu dàng nối thân và tâm trở về hiện tại.",
      "Thực hành 5–10 phút mỗi ngày nhẹ nhàng vẫn hiệu quả hơn ép mình ngồi đau hàng giờ.",
    ],
    misconceptions: [
      {
        wrongThought: "Thở đúng nghĩa là phải nín thở thật lâu hoặc đếm nhịp thật căng thẳng.",
        wrongPractice: "Gồng ngực, thở gấp rồi thấy chóng mặt khó chịu.",
        rightUnderstanding:
          "Hơi thở trong chánh niệm luôn tự nhiên, êm ái và đem lại cảm giác thư thái nơi thân.",
      },
    ],
    dailyPractice: {
      title: "6 hơi thở thả lỏng thân trước khi nghỉ",
      duration: "5 phút buổi tối",
      steps: [
        "Ngồi hoặc nằm thoải mái. Thở vào biết mình đang thở vào, thở ra thả lỏng đôi vai và chân mày.",
        "Lặp lại 6 hơi thở chậm tự nhiên, không cố điều khiển nhịp thở.",
      ],
      reflectionPrompt: "Hôm nay lúc để ý tới hơi thở, mình nhận ra vai hay hàm mình có đang gồng căng mà không biết không?",
    },
    termIds: ["sati", "samadhi", "vedana", "anicca", "upekha"],
  },
  {
    id: "truc-lam-cu-tran",
    order: 16,
    level: "beginner",
    levelLabel: "Bậc 1 · Sơ tâm",
    themeId: "mindfulness",
    themeName: "Sống chánh niệm",
    title: "Ở đời vui đạo hãy tùy duyên",
    paliTitle: "Cư Trần Lạc Đạo Phú — Trần Nhân Tông",
    refCode: "Trúc Lâm",
    collection: "Di sản Phật giáo Việt Nam (Thiền phái Trúc Lâm Yên Tử)",
    traditionNote:
      "Tác phẩm chữ Nôm nổi tiếng cuối thế kỷ XIII gắn với Điều Ngự Giác Hoàng Trần Nhân Tông (1258–1308), đại diện cho tinh thần Thiền nhập thế đặc sắc của Việt Nam.",
    sourceNote:
      "Trích dẫn kệ kết (bài kệ bốn câu) truyền tụng rộng rãi của Cư Trần Lạc Đạo Phú, kèm giải thích gần gũi cho đời sống hiện đại.",
    durationMinutes: 12,
    wordDensity: "Ngắn gọn",
    summary:
      "Người đệ tử Phật không nhất thiết phải lên núi xa xôi mới thực tập được bình an. Bài kệ dạy ta sống thuận theo hoàn cảnh có trí tuệ: đói thì ăn, mệt thì ngủ, giữ tâm sáng ngay giữa gia đình và công việc.",
    excerptVi:
      "Cư trần lạc đạo thả tùy duyên,\nCơ tắc xan hề khốn tắc miên.\nGia trung hữu bảo hưu tầm mịch,\nĐối cảnh vô tâm mạc vấn thiền.",
    excerptLabel: "Kệ kết trong Cư Trần Lạc Đạo Phú (bản truyền tụng chữ Hán–Nôm)",
    teacherExplanation: [
      "Câu thơ giản dị này là món quà tinh thần rất đẹp của lịch sử Việt Nam. Khi một vị vua từng hai lần bảo vệ đất nước, sau đó buông ngôi báu lên núi Yên Tử tu hành, ngài vẫn nhắc hậu thế rằng: đạo không trốn chạy khỏi đời sống.",
      "‘Đói thì ăn, mệt thì ngủ’ nghe tưởng như chuyện trẻ con ai chẳng làm! Nhưng thực ra khi ăn ta hay lo chuyện ngày mai, khi ngủ ta hay dằn vặt chuyện hôm qua. ‘Trong nhà sẵn có báu vật’ nhắc rằng sự sáng suốt và lòng tử tế đã nằm sẵn nơi mỗi người — chỉ cần bớt xao nhãng để nhận ra.",
    ],
    keyTakeaways: [
      "‘Tùy duyên’ là linh hoạt ứng xử hợp hoàn cảnh chứ không phải sống buông trôi thụ động.",
      "Chăm sóc bữa ăn, giấc ngủ trọn vẹn chính là nền tảng thực tế của sự tĩnh lặng.",
      "Bình an có thể bắt đầu ngay trong căn nhà và công việc hiện tại.",
    ],
    misconceptions: [
      {
        wrongThought: "‘Tùy duyên’ nghĩa là mặc kệ, không cần cố gắng hay có kế hoạch.",
        wrongPractice: "Lười biếng, thoái thác trách nhiệm rồi nói ‘duyên nó vậy’.",
        rightUnderstanding:
          "Tùy duyên đúng nghĩa là làm hết sức chân thành trong hoàn cảnh hiện tại, rồi nhẹ lòng chấp nhận kết quả thay đổi.",
      },
    ],
    dailyPractice: {
      title: "Ăn một bữa cơm không lướt điện thoại",
      duration: "10 phút",
      steps: [
        "Trong một bữa ăn hôm nay, đặt điện thoại úp xuống ở bàn khác.",
        "Nhận biết hương vị thật của món ăn và cảm giác ấm bụng khi ăn xong.",
      ],
      reflectionPrompt: "Hôm nay có việc bình thường nào (ăn, rửa bát, ngủ) mình đã làm vội vàng mà chưa thật sự có mặt không?",
    },
    termIds: ["sati", "citta", "upekha"],
  },
  {
    id: "diamond-sutra-32",
    order: 17,
    level: "intermediate",
    levelLabel: "Bậc 2 · Tiến tu",
    themeId: "impermanence",
    themeName: "Vô thường & Buông xả",
    title: "Như sương mai và tia chớp",
    paliTitle: "Vajracchedikā Prajñāpāramitā (Kinh Kim Cang)",
    refCode: "T.235 · §32",
    collection: "Hệ thống Bát-nhã, Đại thừa (bản dịch Cưu-ma-la-thập)",
    traditionNote:
      "Kinh điển Đại thừa trọng yếu (niên đại văn bản khoảng thế kỷ IV–V TL khi dịch sang Hán văn tại Trung Hoa), ảnh hưởng sâu rộng đến Thiền tông Đông Á và Việt Nam.",
    sourceNote:
      "Kệ kết phần 32 bản dịch Hán văn của Ngài Cưu-ma-la-thập (Taishō Tripiṭaka T.235), kèm diễn giải Việt ngữ gần gũi.",
    durationMinutes: 16,
    wordDensity: "Vừa phải",
    summary:
      "Mọi sự vật được tạo thành từ các điều kiện (hữu vi pháp) đều thoáng qua như giấc mộng, bọt nước, giọt sương hay tia chớp. Nhìn thấy sự mong manh đó không làm ta bi quan, mà giúp ta thương nhau dịu dàng và bớt bám chấp nặng nề.",
    excerptVi:
      "Nhất thiết hữu vi pháp,\nNhư mộng, huyễn, bào, ảnh,\nNhư lộ, diệc như điện,\nƯng tác như thị quán.",
    excerptLabel: "Bốn câu kệ kết (bản Hán-Việt truyền thống, T.235)",
    teacherExplanation: [
      "Nếu dịch thật mộc mạc, bài kệ nói rằng: ‘Mọi hiện tượng do duyên hợp mà thành đều giống giấc mơ, ảo ảnh, bọt nước, cái bóng, giọt sương và tia chớp — hãy quán chiếu chúng như vậy.’",
      "Tại sao kinh dùng những hình ảnh thơ mộng mà thoáng qua đến thế? Vì con người hay đau nhất khi cố đóng băng những thứ đang trôi đi: một lời khen, một giai đoạn thành công, một mối quan hệ không đổi. Khi ta nhớ chúng giống giọt sương buổi sáng, ta biết cúi xuống ngắm nó cho trọn vẹn khi còn lấp lánh, và biết mỉm cười tiễn nó khi nắng lên.",
    ],
    keyTakeaways: [
      "‘Hữu vi pháp’ là mọi thứ hình thành nhờ nhân duyên nên luôn đổi thay.",
      "Nhìn đời thoáng qua như mộng không phải để lạnh lùng, mà để bớt cố chấp và trân quý hơn.",
      "Một cơn giận hay nỗi buồn nặng đến đâu cũng chỉ thoáng qua như bọt nước trên sông.",
    ],
    misconceptions: [
      {
        wrongThought: "Mọi thứ như mộng nên chẳng cần sống tử tế hay giữ lời hứa.",
        wrongPractice: "Thờ ơ với cảm xúc của người thân vì nghĩ ‘chuyện gì cũng giả’.",
        rightUnderstanding:
          "Kinh Kim Cang dạy ta hành xử tận tâm nhưng không bám chặt vào cái tôi hay kết quả.",
      },
    ],
    dailyPractice: {
      title: "Ghi nhận một khoảnh khắc đẹp đang có mặt",
      duration: "5 phút",
      steps: [
        "Dừng lại nhìn một thứ giản dị dễ tan biến: ánh nắng chiều, tiếng cười trong nhà, tách trà còn ấm.",
        "Thầm biết ơn rằng khoảnh khắc này đang có mặt ngay đây.",
      ],
      reflectionPrompt: "Hôm nay có chuyện khó chịu nào mình đang phóng đại lên như thể nó sẽ kéo dài mãi mãi không?",
    },
    termIds: ["anicca", "anatta", "paticcasamuppada"],
  },
  {
    id: "lotus-expedient",
    order: 18,
    level: "intermediate",
    levelLabel: "Bậc 2 · Tiến tu",
    themeId: "compassion",
    themeName: "Tình thương & Quan hệ",
    title: "Phương tiện thiện xảo — Tôn trọng nhiều con đường",
    paliTitle: "Saddharmapuṇḍarīka (Kinh Pháp Hoa — Phẩm Phương Tiện)",
    refCode: "T.262 · Ch.2",
    collection: "Kinh Diệu Pháp Liên Hoa, Đại thừa",
    traditionNote:
      "Kinh điển Đại thừa tiêu biểu nhấn mạnh lòng từ bi uyển chuyển và niềm tin vào tiềm năng tỉnh thức nơi mọi người.",
    sourceNote:
      "Tóm lược tư tưởng Upāya-kauśalya (Phương tiện thiện xảo) trong phẩm 2 của Kinh Pháp Hoa (T.262), không trích nguyên văn dài để tránh sai lệch bản dịch.",
    durationMinutes: 18,
    wordDensity: "Vừa phải",
    summary:
      "Không phải ai cũng học được bằng cùng một cách, và không phải người nào cũng đang ở cùng một bậc thang. ‘Phương tiện thiện xảo’ (Upāya) là khả năng dùng ngôn từ và cách giúp đỡ phù hợp với hoàn cảnh thật của người đối diện.",
    excerptVi:
      "Giống như cơn mưa rơi xuống một vùng đất rộng: cùng một làn nước mưa mát lành, nhưng cỏ nhỏ nhận vừa đủ phần cỏ nhỏ, cây lớn hút vừa đủ phần cây lớn — mỗi loài đều lớn lên theo cách riêng của mình.",
    excerptLabel: "Diễn ý hình ảnh ‘một cơn mưa — nhiều loài cây’ theo tinh thần Kinh Pháp Hoa",
    teacherExplanation: [
      "Trong gia đình và công việc, chúng ta rất hay mắc một lỗi: lấy cách đúng với mình để ép người khác phải sống y hệt. Người thích nói thẳng lại bực khi người kia trầm lặng; cha mẹ quen kỷ luật cứng lại khó hiểu con trẻ cần sự khích lệ.",
      "Kinh Pháp Hoa gợi mở một cách nhìn cực kỳ nhân văn: giúp ai thì gặp họ ngay chỗ họ đang đứng. Với người đang hoảng loạn, một cái ôm yên lặng đôi khi quý hơn mười bài lý luận sâu xa. Với trẻ 8 tuổi, một câu chuyện nhỏ về hạt giống dễ hiểu hơn cả trang sách triết học.",
    ],
    keyTakeaways: [
      "Nói đúng điều thật thôi chưa đủ — còn cần đúng lúc, đúng cách và đúng sức tiếp nhận của người nghe.",
      "Tôn trọng sự khác biệt trong cách học và cách tu của mỗi truyền thống, mỗi lứa tuổi.",
      "Trong mọi người đều có tiềm năng sáng suốt và tử tế đang chờ đủ duyên để lớn lên.",
    ],
    misconceptions: [
      {
        wrongThought: "‘Phương tiện’ nghĩa là nói dối tùy tiện để đạt mục đích riêng.",
        wrongPractice: "Lợi dụng niềm tin người khác hoặc né tránh sự thật vì ngại va chạm.",
        rightUnderstanding:
          "Phương tiện thiện xảo luôn xuất phát từ lòng từ không vụ lợi và trí tuệ giúp người bớt khổ.",
      },
    ],
    dailyPractice: {
      title: "Điều chỉnh cách lắng nghe một người thân",
      duration: "5 phút",
      steps: [
        "Trước khi khuyên ai, thử tự hỏi: ‘Lúc này họ đang cần một lời khuyên, hay chỉ cần một người ngồi nghe?’",
        "Hỏi nhẹ một câu mở: ‘Bạn muốn mình chỉ nghe thôi hay cùng tìm cách?’",
      ],
      reflectionPrompt: "Mình có đang áp đặt nhịp sống hoặc tiêu chuẩn của mình lên ai trong gia đình không?",
    },
    termIds: ["metta", "karuna", "panna"],
  },
  {
    id: "platform-sutra-mind",
    order: 19,
    level: "intermediate",
    levelLabel: "Bậc 2 · Tiến tu",
    themeId: "wisdom",
    themeName: "Trí tuệ & Tự kiểm chứng",
    title: "Tự tánh sáng rõ — Không đợi bên ngoài",
    paliTitle: "Pháp Bảo Đàn Kinh (Thiền tông)",
    refCode: "T.2007 · T.2008",
    collection: "Văn học Thiền tông Đông Á (gắn với Lục tổ Huệ Năng)",
    traditionNote:
      "Phân biệt học thuật: Bản Đôn Hoàng (T.2007) là văn bản sớm nhất còn lưu giữ (thế kỷ VIII–IX), bên cạnh các bản lưu truyền đời sau (T.2008).",
    sourceNote:
      "Tóm lược tinh thần đối chiếu hai bài kệ nổi tiếng được truyền tụng trong truyền thống Thiền tông, nêu rõ sắc thái lịch sử và giáo dục.",
    durationMinutes: 16,
    wordDensity: "Vừa phải",
    summary:
      "Một mặt là siêng năng lau chùi tâm như lau chiếc gương bám bụi; mặt kia là nhận ra bản chất sáng suốt vẫn sẵn có, không nên đóng khung nó vào một khuôn cứng. Hai tinh thần này nâng đỡ nhau chứ không loại trừ nhau.",
    excerptVi:
      "Người học đạo thường dễ rơi vào hai thái cực: hoặc quá căng thẳng sửa mình như lau một vật cứng nhắc bên ngoài; hoặc ỷ lại rằng ‘tôi vốn sẵn sáng’ rồi không chịu thực tập mỗi ngày. Tinh thần Thiền tông mời ta vừa giữ gìn cẩn thận, vừa không bám chấp vào hình tướng.",
    excerptLabel: "Tóm lược học thuật tinh thần Pháp Bảo Đàn Kinh (không thay thế nguyên văn)",
    teacherExplanation: [
      "Truyện về Lục tổ Huệ Năng — một người đốn củi ít chữ nhưng có trực giác sáng suốt — mang một thông điệp rất ấm áp: trí tuệ không phải đặc quyền của bằng cấp, tuổi tác hay địa vị.",
      "Trong đời sống hiện đại, bài học này giúp chúng ta thoát khỏi áp lực ‘phải trở thành một phiên bản hoàn hảo ở tương lai xa’. Vừa tiếp tục học hỏi, sửa từng thói quen nhỏ hằng ngày (tiệm tu), vừa nhớ rằng ngay lúc ta dừng lại thở một hơi thật tỉnh táo, sự bình an đã có mặt (không phải đợi kiếm đủ mọi thứ bên ngoài mới có).",
    ],
    keyTakeaways: [
      "Trí tuệ và sự sáng suốt không phụ thuộc địa vị hay học vấn cao thấp.",
      "Đừng lấy lý thuyết cao siêu để bỏ qua việc thực hành từng hành động nhỏ mỗi ngày.",
      "Thiền thực thụ là giữ tâm không mắc kẹt ngay giữa sinh hoạt ồn ào.",
    ],
    misconceptions: [
      {
        wrongThought: "Chỉ cần nói ‘tôi vốn sáng suốt rồi’ là không cần học, không cần sửa lỗi.",
        wrongPractice: "Tự mãn, xem nhẹ kinh điển và người khác.",
        rightUnderstanding:
          "Thấy rõ tiềm năng sáng suốt càng khiến ta khiêm tốn và chăm sóc từng suy nghĩ, lời nói hơn.",
      },
    ],
    dailyPractice: {
      title: "Một phút quay về quan sát ngay khi bận rộn",
      duration: "3–5 phút",
      steps: [
        "Giữa lúc làm việc, dừng tay gõ phím 30 giây và nhìn quanh không gian thật.",
        "Tự nhắc: ‘Mình không cần tìm sự bình yên ở nơi nào khác xa hơn hơi thở này.’",
      ],
      reflectionPrompt: "Mình đang đợi điều kiện bên ngoài nào xảy ra thì mới cho phép bản thân được thư thái?",
    },
    termIds: ["citta", "panna", "sati"],
  },
  {
    id: "heart-sutra",
    order: 20,
    level: "advanced",
    levelLabel: "Bậc 3 · Quán chiếu",
    themeId: "dependent-origination",
    themeName: "Nghiệp & Duyên khởi",
    title: "Tánh Không và sự tương tức",
    paliTitle: "Prajñāpāramitā Hṛdaya Sūtra (Bát Nhã Tâm Kinh)",
    refCode: "T.251",
    collection: "Hệ thống Bát-nhã, Đại thừa (bản dịch Huyền Trang)",
    traditionNote:
      "Bản kinh ngắn khoảng 260 chữ Hán cực kỳ phổ biến trong truyền thống Đại thừa Đông Á, Việt Nam và Tây Tạng; về mặt nghiên cứu văn bản học, các học giả lưu ý sự liên hệ giữa Tánh Không (Śūnyatā) Đại thừa và Vô ngã/Duyên khởi sơ kỳ.",
    sourceNote:
      "Trích câu cốt lõi nổi tiếng từ bản dịch Huyền Trang (T.251), giải thích thận trọng để tránh hiểu nhầm ‘Không’ thành ‘không có gì’.",
    durationMinutes: 20,
    wordDensity: "Chuyên sâu",
    summary:
      "‘Sắc tức thị Không, Không tức thị Sắc.’ Chữ ‘Không’ (Śūnyatā) không hề nói cuộc đời trống trơn vô nghĩa — nó nói mọi thứ đều ‘không’ có một bản thể đứng riêng rẽ một mình, mà luôn nương tựa vào nhau (tương tức) để hiện hữu.",
    excerptVi:
      "Sắc bất dị Không, Không bất dị Sắc.\nSắc tức thị Không, Không tức thị Sắc.",
    excerptLabel: "Trích Bát Nhã Tâm Kinh (bản Hán-Việt Huyền Trang, T.251)",
    teacherExplanation: [
      "Trong Bát Nhã Tâm Kinh, chữ ‘Không’ (Sanskrit: Śūnyatā) là một trong những khái niệm dễ bị hiểu sai nhất! Nhiều người mới nghe tưởng đạo Phật bảo ‘mọi thứ chẳng có gì thật cả, vô nghĩa hết’.",
      "Thực ra hãy nhìn một tờ giấy trên bàn: trong tờ giấy đó có ánh nắng, đám mây, cơn mưa, đất rừng, người trồng cây và người làm giấy. Vì chứa đầy tất cả những yếu tố ‘không phải tờ giấy’, nên tờ giấy không thể tồn tại tách biệt một mình — đó chính là ý nghĩa ‘trống rỗng một tự tánh độc lập’ (Tánh Không). Khi nhìn sâu như vậy, lòng ta mở ra thấy sự kết nối sâu xa với mọi người và thiên nhiên.",
    ],
    keyTakeaways: [
      "Tánh Không (Śūnyatā) là cách diễn đạt sâu sắc của Duyên khởi và Vô ngã, không phải hư vô.",
      "Không có ai và không có gì tồn tại độc lập tuyệt đối một mình.",
      "Nhìn thấy sự tương tức làm giảm bớt nỗi cô đơn và tâm phân biệt đối kháng.",
    ],
    misconceptions: [
      {
        wrongThought: "‘Không’ nghĩa là không còn đúng sai, không còn trách nhiệm hay tình thương.",
        wrongPractice: "Phủ nhận cảm xúc thật của người khác hoặc thờ ơ với nỗi đau xã hội.",
        rightUnderstanding:
          "Vì mọi sự tương tức nên giúp đỡ người khác cũng chính là chăm sóc cuộc đời chung của mình.",
      },
    ],
    dailyPractice: {
      title: "Quán chiếu mạng lưới kết nối trong một vật quen thuộc",
      duration: "5 phút",
      steps: [
        "Cầm một tách nước, chiếc áo hoặc cuốn sổ trên tay.",
        "Lần lượt nhớ tới ít nhất 5 yếu tố (nước, đất, con người, thời gian, lao động) đã góp phần tạo ra nó.",
      ],
      reflectionPrompt: "Hôm nay mình có vô tình cảm thấy ‘một mình đối đầu với cả thế giới’ không? Nhớ về sự kết nối làm lòng mình dịu đi thế nào?",
    },
    termIds: ["anatta", "paticcasamuppada", "panna", "karuna"],
  },
  {
    id: "vn-heritage-overview",
    order: 21,
    level: "advanced",
    levelLabel: "Bậc 3 · Quán chiếu",
    themeId: "wisdom",
    themeName: "Trí tuệ & Tự kiểm chứng",
    title: "Dòng chảy lịch sử Phật giáo Việt Nam",
    paliTitle: "Từ Luy Lâu đến Trúc Lâm Yên Tử và hiện đại",
    refCode: "Lịch sử VN",
    collection: "Tổng quan lịch sử – văn hóa Phật giáo Việt Nam",
    traditionNote:
      "Tổng hợp tiếp cận liên ngành (sử học, văn bản học). Phân biệt rõ các dữ kiện lịch sử được xác nhận (bia ký, sử liệu Lý–Trần) với truyền thuyết dân gian.",
    sourceNote:
      "Biên soạn tóm lược từ các mốc chính thống trong lịch sử Phật giáo Việt Nam nhằm giúp người học mọi lứa tuổi hiểu cội nguồn văn hóa.",
    durationMinutes: 22,
    wordDensity: "Chuyên sâu",
    summary:
      "Phật giáo có mặt tại Việt Nam từ những thế kỷ đầu Công nguyên qua cả đường biển và đường bộ, hòa quyện sâu sắc với văn hóa bản địa để hình thành bản sắc ‘từ bi – trí tuệ – đồng hành cùng cộng đồng’ xuyên suốt lịch sử.",
    excerptVi:
      "Các mốc lịch sử tiêu biểu thường được giới nghiên cứu ghi nhận:\n• Thời kỳ đầu (khoảng thế kỷ II–III TL): Trung tâm Luy Lâu (Bắc Ninh ngày nay) trở thành điểm giao lưu Phật giáo sớm trong khu vực.\n• Thời Lý–Trần (thế kỷ XI–XIV): Thời kỳ hưng thịnh, kết nối ba dòng Thiền (Tỳ-ni-đa-lưu-chi, Vô Ngôn Thông, Thảo Đường) và khai sáng Thiền phái Trúc Lâm Yên Tử mang đậm tinh thần Việt Nam.\n• Cận đại và hiện đại: Phong trào chấn hưng Phật giáo đầu thế kỷ XX và sự phát triển song hành nhiều truyền thống (Bắc tông, Nam tông Kinh/Khmer, Khất sĩ).",
    excerptLabel: "Tổng hợp lịch sử ngắn gọn (biên soạn mới phục vụ học tập)",
    teacherExplanation: [
      "Điều đặc sắc nhất của Phật giáo Việt Nam là khả năng dung hợp hiền hòa mà không đánh mất chiều sâu thực hành. Một ngôi làng Việt xưa thường có mái chùa ở đầu làng — vừa là nơi học chữ, tìm sự an ủi khi thiên tai khó khăn, vừa là nơi nhắc nhở nhau sống hiếu thảo và đùm bọc.",
      "Đến thời nhà Trần, Thiền phái Trúc Lâm Yên Tử do Phật hoàng Trần Nhân Tông sáng lập là một dấu son độc đáo của lịch sử Đông Á: thống nhất các dòng thiền, đề cao tinh thần ‘cư trần lạc đạo’ — làm tròn bổn phận với đất nước, gia đình và xã hội rồi vẫn giữ tâm tĩnh lặng.",
      "Ngày nay tại Việt Nam có đầy đủ các hệ phái (Bắc truyền, Nam truyền Theravāda, Khất sĩ...) cùng chung sống và đóng góp cho giáo dục, văn hóa, thiện nguyện. Hiểu rõ lịch sử giúp ta trân trọng sự đa dạng mà không rơi vào định kiến chia rẽ.",
    ],
    keyTakeaways: [
      "Phật giáo vào Việt Nam rất sớm qua cả giao lưu hàng hải (từ Ấn Độ) lẫn văn hóa đất liền.",
      "Tinh thần đặc trưng xuyên suốt của Phật giáo Việt Nam là nhập thế, khoan dung và gắn bó cộng đồng.",
      "Trân trọng mọi truyền thống lịch sử giúp người học hiện đại có cái nhìn mở rộng và công bằng.",
    ],
    misconceptions: [
      {
        wrongThought: "Phật giáo Việt Nam chỉ có một truyền thống duy nhất hoặc đồng nhất với phong tục dân gian mê tín.",
        wrongPractice: "Đánh đồng tập tục cầu cúng dân gian với cốt lõi giáo lý Phật học.",
        rightUnderstanding:
          "Cần phân biệt rõ lớp giáo lý cốt lõi, bản sắc văn hóa dân tộc và các yếu tố tín ngưỡng dân gian giao thoa theo thời gian.",
      },
    ],
    dailyPractice: {
      title: "Trò chuyện hoặc ghi lại một ký ức đẹp về văn hóa hiếu nghĩa",
      duration: "5–10 phút",
      steps: [
        "Nhớ lại một câu ca dao, lời dạy của ông bà hoặc một kỷ niệm ở mái chùa quê hương gắn với lòng tử tế.",
        "Ghi ngắn gọn điều bạn muốn giữ gìn cho thế hệ nhỏ trong gia đình.",
      ],
      reflectionPrompt: "Giá trị đẹp nào của văn hóa Phật giáo Việt Nam vẫn còn rất gần gũi và thiết thực với nhịp sống hiện đại của mình?",
    },
    termIds: ["dhamma", "metta", "karuna", "sati"],
  },
  {
    id: "sn-45-8",
    order: 22,
    level: "beginner",
    levelLabel: "Bậc 1 · Sơ tâm",
    themeId: "wisdom",
    themeName: "Trí tuệ & Tự kiểm chứng",
    title: "Bát Chánh Đạo — Tám nhánh thực hành cân bằng",
    paliTitle: "Magga-vibhaṅga Sutta",
    refCode: "SN 45.8",
    collection: "Tương Ưng Bộ (Saṃyutta Nikāya)",
    traditionNote: "Hệ thống Nikāya / Pāli (tương ứng các bản A-hàm về Đạo đế).",
    sourceNote: "Tóm lược ý nghĩa tám chi phần dựa trên SN 45.8 (SuttaCentral / PTS S v 8–10).",
    durationMinutes: 14,
    wordDensity: "Ngắn gọn",
    summary:
      "Bát Chánh Đạo không phải tám bước nối tiếp cứng nhắc mà là tám mặt hỗ trợ nhau như tám nan hoa của một bánh xe: hiểu đúng, sống lành, và rèn tâm tỉnh táo.",
    excerptPali:
      "Katamo ca, bhikkhave, ariyo aṭṭhaṅgiko maggo? Seyyathidaṃ—sammādiṭṭhi, sammāsaṅkappo, sammāvācā, sammākammanto, sammāājīvo, sammāvāyāmo, sammāsati, sammāsamādhi.",
    excerptVi:
      "Này các vị, thế nào là con đường Thánh tám nhánh? Đó là: thấy biết đúng đắn, tư duy đúng hướng, lời nói chân thật dịu dàng, hành động không gây hại, nghề nghiệp chân chánh, tinh tấn bền bỉ, chánh niệm nhận biết, và chánh định vững vàng.",
    excerptLabel: "Dịch nghĩa gọn từ Magga-vibhaṅga Sutta (SN 45.8)",
    teacherExplanation: [
      "Nhiều người mới nghe tên “Bát Chánh Đạo” dễ nghĩ phải hoàn thành nhánh 1 rồi mới tới nhánh 2. Thực ra tám chi phần này chia làm ba nhóm lớn — **Giới** (lời nói, hành động, nghề nghiệp), **Định** (nỗ lực, chánh niệm, định tĩnh), và **Tuệ** (hiểu đúng, nghĩ lành) — luôn nuôi dưỡng lẫn nhau trong cùng một ngày.",
      "Chẳng hạn, khi bạn nói một lời thật và êm dịu (Chánh ngữ), tâm bạn ít ân hận nên tối ngủ yên và dễ tập trung hơn (Chánh định). Nhờ tâm yên, bạn lại nhìn sự việc sáng rõ hơn (Chánh kiến).",
    ],
    keyTakeaways: [
      "Tám nhánh nâng đỡ nhau thành ba trụ cột: Giới · Định · Tuệ.",
      "Mỗi người có thể bắt đầu từ nhánh gần gũi nhất trong đời sống hằng ngày.",
    ],
    misconceptions: [
      {
        wrongThought: "Phải sống hoàn hảo cả 8 điều mới gọi là thực hành Phật pháp.",
        wrongPractice: "Tự trách mình nặng nề mỗi khi lỡ nói vội hoặc mất tập trung.",
        rightUnderstanding: "Đây là kim chỉ nam để quay về điều chỉnh nhẹ nhàng từng chút mỗi ngày.",
      },
    ],
    dailyPractice: {
      title: "Chọn 1 nhánh để chăm chút hôm nay",
      duration: "5 phút",
      steps: [
        "Buổi sáng, chọn riêng một nhánh dễ thực hành (ví dụ: Chánh ngữ hoặc Chánh niệm).",
        "Tối về ghi một câu ngắn về điều bạn nhận ra khi thực tập nhánh đó.",
      ],
      reflectionPrompt: "Trong 8 nhánh, nhánh nào đang dễ làm nhất và nhánh nào cần mình kiên nhẫn hơn?",
    },
    termIds: ["sila", "sati", "samadhi", "panna"],
  },
  {
    id: "dn-22-satipatthana",
    order: 23,
    level: "intermediate",
    levelLabel: "Bậc 2 · Tiến tu",
    themeId: "mindfulness",
    themeName: "Chánh niệm & Hơi thở",
    title: "Quán thọ & tâm — Nhận diện cảm xúc khi mới chớm",
    paliTitle: "Mahāsatipaṭṭhāna Sutta (phần Thọ & Tâm)",
    refCode: "DN 22",
    collection: "Trường Bộ (Dīgha Nikāya)",
    traditionNote: "Hệ thống Nikāya / Pāli; tương ứng mật thiết với Trung Bộ 10 (MN 10) và các bản Trung A-hàm.",
    sourceNote: "Trình bày trọng tâm hai phần Quán Thọ và Quán Tâm dựa trên DN 22 (SuttaCentral).",
    durationMinutes: 16,
    wordDensity: "Vừa phải",
    summary:
      "Thay vì bị cảm xúc cuốn đi hoặc cố đè nén nó, kinh hướng dẫn nhận biết đơn thuần: cảm giác đang dễ chịu, khó chịu hay trung tính; tâm đang vội, giận hay bình lặng.",
    excerptVi:
      "Khi cảm giác dễ chịu có mặt, người thực tập biết rõ ‘mình đang có cảm giác dễ chịu’. Khi cảm giác khó chịu có mặt, biết rõ ‘đang có cảm giác khó chịu’. Khi tâm đang bực bội, nhận biết ‘tâm có sân’; khi tâm lắng xuống, nhận biết ‘tâm không sân’.",
    excerptLabel: "Ý cốt lõi phần Quán Thọ & Quán Tâm (DN 22, diễn dịch ngắn gọn)",
    teacherExplanation: [
      "Điểm rất nhẹ nhàng trong Tứ Niệm Xứ là kinh **không** bảo ta phải ép mình hết buồn hay hết giận ngay lập tức. Việc đầu tiên chỉ là **nhận biết trung thực** như người mở cửa nhìn xem trời đang nắng hay mưa.",
      "Khoảnh khắc bạn gọi tên được “đây là cảm giác khó chịu”, giữa bạn và cơn giận đã có một khoảng hở quý giá. Khoảng hở đó giúp ta chọn cách phản hồi tỉnh táo hơn thay vì làm điều khiến mình hối tiếc.",
    ],
    keyTakeaways: [
      "Gọi tên cảm thọ (dễ chịu, khó chịu, trung tính) giúp bớt phản ứng tự động.",
      "Nhận biết trạng thái tâm không có nghĩa là tự phê bình hay gắn nhãn cố định.",
    ],
    misconceptions: [
      {
        wrongThought: "Người tu giỏi phải luôn vui vẻ, không bao giờ có cảm xúc khó chịu.",
        wrongPractice: "Giả vờ ổn hoặc đè nén nỗi buồn.",
        rightUnderstanding: "Tỉnh thức là thấy rõ mọi cảm xúc đến và đi với thái độ bình tĩnh, tử tế.",
      },
    ],
    dailyPractice: {
      title: "Ghi nhãn ngắn cảm giác 3 lần trong ngày",
      duration: "3 phút",
      steps: [
        "Dừng lại 20 giây vào buổi sáng, trưa và tối.",
        "Thầm gọi tên: thân (đang căng/thư giãn), thọ (dễ/khó/trung tính), tâm (bận/yên).",
      ],
      reflectionPrompt: "Chỉ cần gọi tên mà không vội xua đuổi, cảm giác ấy thay đổi ra sao?",
    },
    termIds: ["sati", "vedana", "citta", "dukkha"],
  },
  {
    id: "sn-46-54",
    order: 24,
    level: "intermediate",
    levelLabel: "Bậc 2 · Tiến tu",
    themeId: "compassion",
    themeName: "Từ bi & Tình thương",
    title: "Bốn tâm vô lượng — Từ, Bi, Hỷ, Xả",
    paliTitle: "Mettāsahagata Sutta",
    refCode: "SN 46.54",
    collection: "Tương Ưng Bộ (Saṃyutta Nikāya)",
    traditionNote: "Hệ thống Nikāya / Pāli (tương ứng các bản A-hàm về Tứ Vô Lượng Tâm).",
    sourceNote: "Tóm tắt cấu trúc thực tập Bốn tâm vô lượng kết hợp Thất giác chi theo SN 46.54.",
    durationMinutes: 15,
    wordDensity: "Vừa phải",
    summary:
      "Bốn phẩm chất nuôi dưỡng đời sống quan hệ: Từ (mong điều lành), Bi (chia sẻ nỗi khó), Hỷ (mừng cho niềm vui người khác) và Xả (giữ lòng cân bằng không thiên lệch).",
    excerptVi:
      "Với tâm tràn đầy lòng từ, bi, hỷ và xả, người thực tập lan tỏa sự ấm áp ấy về mọi hướng — không thù hận, không mong gây tổn hại — như ánh sáng tự nhiên không phân biệt.",
    excerptLabel: "Tổng thuật ý chính SN 46.54 (diễn đạt gần gũi)",
    teacherExplanation: [
      "Nếu thiếu **Xả** (sự cân bằng sáng suốt), lòng Từ dễ thành nuông chiều còn lòng Bi dễ khiến ta kiệt sức vì lo thay cho tất cả mọi người. Nếu thiếu **Hỷ**, lòng ta dễ chạnh lòng ghen tị khi thấy ai đó thành công.",
      "Đặt cả bốn phẩm chất cạnh nhau tạo nên một tình thương vững chãi: ấm áp khi người gặp vui lẫn khi gặp khó, và vẫn giữ được đôi chân vững vàng.",
    ],
    keyTakeaways: [
      "Từ · Bi · Hỷ · Xả bổ sung và giữ thăng bằng cho nhau.",
      "Lòng thương trưởng thành luôn bắt đầu từ việc đối xử công bằng với cả chính mình.",
    ],
    misconceptions: [
      {
        wrongThought: "Sống có Xả là trở nên lạnh lùng, vô cảm trước khổ đau.",
        wrongPractice: "Đóng lòng lại để khỏi bị tổn thương.",
        rightUnderstanding: "Xả là không thiên vị và không gồng mình kiểm soát điều vượt ngoài tầm tay.",
      },
    ],
    dailyPractice: {
      title: "Một khoảnh khắc thực tập Hỷ (mừng cho người)",
      duration: "5 phút",
      steps: [
        "Nghĩ đến một người quanh bạn vừa có một niềm vui hoặc cố gắng nhỏ.",
        "Gửi trong tâm lời chúc: “Mong niềm vui này bền vững với bạn.”",
      ],
      reflectionPrompt: "Mừng cho niềm vui của người khác khiến lồng ngực mình thấy rộng mở hay còn chút so sánh?",
    },
    termIds: ["metta", "karuna", "sati", "citta"],
  },
  {
    id: "mn-62-maharahulovada",
    order: 25,
    level: "beginner",
    levelLabel: "Bậc 1 · Sơ tâm",
    themeId: "compassion",
    themeName: "Từ bi & Tình thương",
    title: "Học lòng bao dung từ đất, nước, lửa và gió",
    paliTitle: "Mahārāhulovāda Sutta",
    refCode: "MN 62",
    collection: "Trung Bộ (Majjhima Nikāya)",
    traditionNote: "Hệ thống Nikāya / Pāli (tương ứng Tăng Nhất A-hàm).",
    sourceNote: "Chắt lọc ẩn dụ thiên nhiên và lời dạy cho Rāhula theo MN 62 (SuttaCentral).",
    durationMinutes: 12,
    wordDensity: "Ngắn gọn",
    summary:
      "Qua hình ảnh đất, nước, lửa, gió và khoảng không rộng lớn, bài kinh nhắc người trẻ học cách đón nhận lời khen lẫn lời chê bằng tâm rộng mở, ít bị chạm tự ái.",
    excerptVi:
      "Hãy tập giữ tâm giống như đất: dù người ta đặt hoa thơm hay đổ bụi bẩn lên mặt đất, đất vẫn không giận dữ hay ghét bỏ. Hãy tập giữ tâm như khoảng không rộng rãi để những khó chịu thoáng qua không chiếm hết chỗ.",
    excerptLabel: "Phỏng dịch hình ảnh cốt lõi từ Mahārāhulovāda Sutta (MN 62)",
    teacherExplanation: [
      "Đây là một trong những bài kinh rất đẹp để đọc cùng bạn trẻ và gia đình (8+). Khi bị ai đó nói câu khó nghe, ta hay thu nhỏ lại như chiếc cốc chật hẹp — chỉ một hạt muối cũng làm cả cốc nước mặn chát.",
      "Hình ảnh đất, nước và bầu trời gợi nhắc rằng ta có thể mở rộng “không gian chịu đựng” bên trong bằng hơi thở sâu và sự kiên nhẫn, đồng thời vẫn biết thiết lập ranh giới lành mạnh khi cần.",
    ],
    keyTakeaways: [
      "Ẩn dụ thiên nhiên giúp hiểu lòng bao dung bằng trực giác rất gần gũi.",
      "Rộng lượng không có nghĩa là chấp nhận hành vi gây hại lặp đi lặp lại.",
    ],
    misconceptions: [
      {
        wrongThought: "Như đất nghĩa là phải im lặng chịu đựng mọi bắt nạt.",
        wrongPractice: "Không dám lên tiếng bảo vệ bản thân hoặc trẻ nhỏ.",
        rightUnderstanding: "Giữ tâm bình tĩnh như đất giúp ta giải quyết việc sáng suốt và dứt khoát hơn.",
      },
    ],
    dailyPractice: {
      title: "Hơi thở bầu trời rộng",
      duration: "3 phút",
      steps: [
        "Hít vào nhẹ nhàng, hình dung lồng ngực mở rộng như khoảng trời thoáng.",
        "Thở ra chậm rãi, để bớt một câu trách móc hoặc tự ái ra ngoài.",
      ],
      reflectionPrompt: "Hôm nay có việc gì nhỏ mà mình có thể nhìn rộng hơn một chút như mặt đất không?",
    },
    termIds: ["metta", "karuna", "anicca", "anatta"],
  },
  {
    id: "an-4-125",
    order: 26,
    level: "advanced",
    levelLabel: "Bậc 3 · Quán chiếu",
    themeId: "ethics",
    themeName: "Đạo đức & Lối sống lành",
    title: "Tình thương đi cùng trí tuệ trong cộng đồng",
    paliTitle: "Paṭhamamettā Sutta (ý ứng dụng)",
    refCode: "AN 4.125",
    collection: "Tăng Chi Bộ (Aṅguttara Nikāya)",
    traditionNote: "Hệ thống Nikāya / Pāli (tham khảo phần thực hành Tứ Vô Lượng Tâm hướng tới giải thoát).",
    sourceNote: "Tóm tắt góc độ thực hành đạo đức và tỉnh thức liên quan đến AN 4.125.",
    durationMinutes: 18,
    wordDensity: "Chuyên sâu",
    summary:
      "Nuôi dưỡng bốn tâm lành (Từ, Bi, Hỷ, Xả) là bước rất đẹp, nhưng khi kết hợp với sự quan sát vô thường và không dính mắc, tình thương mới thật sự tự do và bền lâu.",
    excerptVi:
      "Người sống với tâm Từ, Bi, Hỷ, Xả không dừng lại ở cảm xúc ấm áp nhất thời, mà tiếp tục quán thấy những cảm xúc ấy cũng biến đổi theo duyên — từ đó mở ra sự tự tại sâu xa hơn.",
    excerptLabel: "Tổng hợp ý nghĩa AN 4.125 (diễn giải phục vụ học tập)",
    teacherExplanation: [
      "Trong gia đình và công việc, đôi khi chúng ta thương rất thật nhưng lại mệt mỏi vì muốn người kia phải thay đổi đúng ý mình. Khi thiếu quán chiếu vô thường và vô ngã, tình thương dễ biến thành áp lực.",
      "Kết hợp Tứ Vô Lượng Tâm với trí tuệ giúp ta thương trọn vẹn hơn: sẵn lòng lắng nghe, giúp đỡ vừa sức, và tôn trọng hành trình riêng của mỗi người.",
    ],
    keyTakeaways: [
      "Tình thương đẹp nhất khi vừa ấm áp vừa tôn trọng sự tự do của nhau.",
      "Thấy rõ tính vô thường của cả cảm xúc tốt đẹp giúp tránh bám chấp.",
    ],
    misconceptions: [
      {
        wrongThought: "Thương ai nhiều là phải lo hết và quyết định thay họ.",
        wrongPractice: "Kiểm soát cuộc sống người thân dưới danh nghĩa quan tâm.",
        rightUnderstanding: "Đồng hành ấm áp và tin vào khả năng tự lớn lên của người mình thương.",
      },
    ],
    dailyPractice: {
      title: "Một câu nói tôn trọng ranh giới",
      duration: "5 phút",
      steps: [
        "Trước khi khuyên nhủ ai đó, hỏi trước: “Bạn muốn mình lắng nghe hay cùng tìm cách?”",
      ],
      reflectionPrompt: "Lắng nghe đúng nhu cầu của người khác thay vì vội áp đặt cách của mình khác biệt thế nào?",
    },
    termIds: ["metta", "panna", "anicca", "anatta"],
  },
  {
    id: "mn-117-mahacattarisaka",
    order: 27,
    level: "advanced",
    levelLabel: "Bậc 3 · Quán chiếu",
    themeId: "mind-peace",
    themeName: "Hiểu tâm & Bình an",
    title: "Ba chi phần đi cùng nhau: Chánh kiến, Tinh tấn, Chánh niệm",
    paliTitle: "Mahācattārīsaka Sutta",
    refCode: "MN 117",
    collection: "Trung Bộ (Majjhima Nikāya)",
    traditionNote: "Hệ thống Nikāya / Pāli (so chiếu đối ứng với bản Trung A-hàm 189).",
    sourceNote: "Tóm lược vai trò tương hỗ của ba chi phần cốt lõi theo MN 117 (SuttaCentral).",
    durationMinutes: 20,
    wordDensity: "Chuyên sâu",
    summary:
      "Kinh chỉ ra rằng khi rèn bất cứ nhánh nào của Bát Chánh Đạo (ví dụ: Chánh ngữ), có ba người bạn luôn chạy song hành: hiểu đúng điều cần sửa (Chánh kiến), kiên nhẫn tập luyện (Chánh tinh tấn) và tỉnh táo nhận ra ngay khoảnh khắc thực hiện (Chánh niệm).",
    excerptVi:
      "Với mỗi chi phần, Chánh kiến đi đầu để nhận biết rõ đúng và sai; Chánh tinh tấn nỗ lực buông điều gây hại và nuôi điều lành; Chánh niệm tỉnh táo giữ cho sự nhận biết ấy không bị quên mất.",
    excerptLabel: "Chắt lọc cấu trúc ba chi phần tương hỗ từ MN 117",
    teacherExplanation: [
      "Học Phật pháp lâu năm dễ rơi vào hai thái cực: chỉ học lý thuyết mà thiếu quan sát (thiếu Chánh niệm), hoặc chỉ ngồi hít thở mà không chịu nhìn lại nhận thức (thiếu Chánh kiến).",
      "Mô hình ba yếu tố quay quanh nhau trong MN 117 giống như một chiếc kiềng ba chân thực tế: hễ biết rõ mục tiêu, nhớ quay về lúc cần, và kiên nhẫn điều chỉnh nhẹ từng ngày, thói quen tốt sẽ tự vững.",
    ],
    keyTakeaways: [
      "Hiểu đúng (Chánh kiến), kiên nhẫn (Tinh tấn) và nhận biết kịp lúc (Chánh niệm) luôn đi bộ ba.",
      "Cải thiện một thói quen lời nói hay hành động nhỏ thực ra đang rèn cả ba yếu tố này cùng lúc.",
    ],
    misconceptions: [
      {
        wrongThought: "Chỉ cần cố gắng thật nhiều (tinh tấn) là chắc chắn đi đúng hướng.",
        wrongPractice: "Học ép, ngồi thiền gồng mình mệt mỏi vì thiếu chánh kiến.",
        rightUnderstanding: "Tinh tấn lành mạnh luôn mềm mại, đều đặn và được dẫn dắt bởi trí tuệ sáng rõ.",
      },
    ],
    dailyPractice: {
      title: "Soi lại 1 thói quen qua chiếc kiềng 3 chân",
      duration: "5 phút",
      steps: [
        "Chọn 1 thói quen nhỏ (như bớt lướt điện thoại khuya).",
        "Viết 3 gạch đầu dòng: Vì sao muốn đổi (Chánh kiến)? Lúc nào dễ quên (Chánh niệm)? Bước nhỏ nào làm được ngay (Tinh tấn)?",
      ],
      reflectionPrompt: "Chân nào trong ba chân trên đang cần mình bồi dưỡng thêm một chút tuần này?",
    },
    termIds: ["sila", "sati", "panna", "dhamma"],
  },
  {
    id: "sn-12-1",
    order: 28,
    level: "intermediate",
    levelLabel: "Bậc 2 · Hiểu sâu",
    themeId: "dependent-origination",
    themeName: "Duyên khởi & Tương thuộc",
    title: "Điều này có, điều kia có: Mạng lưới Duyên khởi",
    paliTitle: "Paṭiccasamuppāda Sutta",
    refCode: "SN 12.1",
    collection: "Tương Ưng Bộ (Saṃyutta Nikāya)",
    traditionNote: "Hệ thống Nikāya / Pāli (đối ứng Tạp A-hàm 298).",
    sourceNote: "Tóm lược công thức Duyên khởi nền tảng theo SN 12.1 (SuttaCentral / PTS S ii 1).",
    durationMinutes: 14,
    wordDensity: "Vừa phải",
    summary:
      "Thay vì hỏi 'ai tạo ra nỗi khổ từ hư không', bài kinh chỉ ra một chuỗi điều kiện nối tiếp nhau: từ sự chưa hiểu rõ (Vô minh), thói quen phản ứng (Hành), cảm giác (Thọ), cơn khát bám víu (Ái) đến sự nặng lòng (Khổ).",
    excerptPali: "Imasmiṃ sati idaṃ hoti, imassuppādā idaṃ uppajjati. Imasmiṃ asati idaṃ na hoti, imassa nirodhā idaṃ nirujjhati.",
    excerptVi:
      "Khi điều này có mặt, điều kia có mặt; do điều này sinh lên, điều kia sinh lên. Khi điều này vắng mặt, điều kia không có mặt; do điều này lắng dịu, điều kia lắng dịu.",
    excerptLabel: "Công thức Duyên khởi cô đọng trong Tương Ưng Bộ (SN 12.61 / SN 12.21 / SN 12.1 diễn giải)",
    teacherExplanation: [
      "Mười hai mắt xích Duyên khởi nghe có vẻ dài, nhưng tinh thần cốt lõi rất gần gũi: không một nỗi buồn hay thói quen nào tự dưng rơi từ trên trời xuống. Mọi thứ đều nương vào nhau mà hình thành.",
      "Điểm mở hy vọng nằm ở vế thứ hai: nếu một mắt xích được nhận diện và dịu lại (chẳng hạn tạm dừng giữa cảm giác khó chịu và phản ứng muốn trả đũa), chuỗi căng thẳng phía sau tự nhiên thưa dần.",
    ],
    keyTakeaways: [
      "Hiểu nguyên nhân luôn hữu ích hơn tự trách mình hay đổ lỗi cho hoàn cảnh.",
      "Cắt một mắt xích nhỏ bằng chánh niệm đủ làm cả chuỗi bực bội chậm lại.",
    ],
    misconceptions: [
      {
        wrongThought: "Duyên khởi là số phận định sẵn, mắt xích trước đã có thì không đổi được.",
        wrongPractice: "Buông xuôi chấp nhận thói quen cũ vì nghĩ 'tính tôi vốn vậy'.",
        rightUnderstanding: "Duyên khởi giải thích cơ chế để ta biết chỗ có thể điều chỉnh — ngay giữa cảm giác (Thọ) và phản ứng bám víu (Ái).",
      },
    ],
    dailyPractice: {
      title: "Dò lại một mắt xích nhỏ trong ngày",
      duration: "3 phút",
      steps: [
        "Nhớ lại một lúc hơi bực bội hôm nay.",
        "Ghi ngắn 3 bước: Điều gì xảy ra (Xúc) → Cảm giác thế nào (Thọ) → Mình đã muốn làm gì (Ái/Hành)?",
      ],
      reflectionPrompt: "Nếu có thêm 5 giây nghỉ giữa cảm giác và phản ứng, mình sẽ chọn cách nào nhẹ hơn?",
    },
    termIds: ["paticcasamuppada", "avijja", "vedana", "tanha", "upadana"],
  },
  {
    id: "sn-12-23",
    order: 29,
    level: "intermediate",
    levelLabel: "Bậc 2 · Hiểu sâu",
    themeId: "dependent-origination",
    themeName: "Duyên khởi & Tương thuộc",
    title: "Chuỗi nhân duyên tích cực: Từ khổ đau đến an vui",
    paliTitle: "Upanisa Sutta",
    refCode: "SN 12.23",
    collection: "Tương Ưng Bộ (Saṃyutta Nikāya)",
    traditionNote: "Hệ thống Nikāya / Pāli.",
    sourceNote: "Tóm lược chuỗi duyên hỗ trợ tích cực (Upanisa) theo SN 12.23 (SuttaCentral / PTS S ii 29).",
    durationMinutes: 12,
    wordDensity: "Vừa phải",
    summary:
      "Nếu chuỗi Duyên khởi quen thuộc nói về cách khổ đau phát sinh, bài kinh Upanisa lại hé lộ chiều đi lên: chính sự từng trải qua khó khăn có thể trở thành điểm tựa sinh ra niềm tin tỉnh táo, niềm vui nhẹ nhàng, sự an tĩnh và trí tuệ.",
    excerptPali: "Dukkhūpanisā saddhā, saddhūpanisaṃ pāmojjaṃ, pāmojjūpanisā pīti, pītūpanisā passaddhi, passaddhūpanisaṃ sukhaṃ.",
    excerptVi:
      "Khó khăn được hiểu đúng làm duyên cho niềm tin tỉnh táo; niềm tin làm duyên cho hân hoan; hân hoan làm duyên cho niềm vui; niềm vui làm duyên cho sự thư thái; thư thái làm duyên cho an lạc.",
    excerptLabel: "Trích lược chuỗi Upanisa từ SN 12.23",
    teacherExplanation: [
      "Trong đời sống, ít ai tránh khỏi những giai đoạn chông chênh. Điều thú vị của SN 12.23 là cách nhìn khó khăn như phân bón nuôi dưỡng hạt mầm trưởng thành.",
      "Chú ý thứ tự rất tự nhiên trong kinh: tâm phải có hân hoan nhẹ (pāmojja) và thư thái (passaddhi) thì an lạc và định tâm mới nảy nở — không phải bằng sự ép buộc cau có.",
    ],
    keyTakeaways: [
      "Duyên khởi không chỉ đi xuống khổ đau; cùng nguyên lý đó, điều lành cũng nâng đỡ điều lành.",
      "Sự vui vẻ lành mạnh và thư giãn là bệ phóng thiết thực cho sự tập trung và sáng suốt.",
    ],
    misconceptions: [
      {
        wrongThought: "Tu tập hay học hỏi thì phải nghiêm khắc, buồn bã mới gọi là sâu sắc.",
        wrongPractice: "Tự tạo áp lực, bỏ quên niềm vui giản dị khi làm việc thiện.",
        rightUnderstanding: "Kinh nêu rõ: thư thái (passaddhi) và an lạc (sukha) chính là nền móng của định và tuệ.",
      },
    ],
    dailyPractice: {
      title: "Gieo một niềm vui nhẹ (pāmojja)",
      duration: "3 phút",
      steps: [
        "Ghi nhận một việc lành nhỏ mình đã làm gần đây (một lời hỏi thăm, một lần kiên nhẫn).",
        "Để lòng ấm lên vài hơi thở nhẹ nhàng thay vì vội chạy sang việc kế tiếp.",
      ],
      reflectionPrompt: "Khó khăn nào từng dạy mình cách tin tưởng vào điều giản dị và bền vững hơn?",
    },
    termIds: ["paticcasamuppada", "dukkha", "kusala", "samadhi", "panna"],
  },
  {
    id: "sn-22-59",
    order: 30,
    level: "intermediate",
    levelLabel: "Bậc 2 · Hiểu sâu",
    themeId: "impermanence",
    themeName: "Vô thường & Buông nhẹ",
    title: "Năm uẩn không phải là chiếc hộp cố định",
    paliTitle: "Anattalakkhaṇa Sutta",
    refCode: "SN 22.59",
    collection: "Tương Ưng Bộ (Saṃyutta Nikāya)",
    traditionNote: "Hệ thống Nikāya / Pāli (đối ứng Tạp A-hàm 34).",
    sourceNote: "Tóm lược bài kinh về tướng Vô ngã qua năm uẩn theo SN 22.59 (SuttaCentral / PTS S iii 66).",
    durationMinutes: 15,
    wordDensity: "Vừa phải",
    summary:
      "Thay vì tranh luận triết học về 'có linh hồn hay không', kinh mời ta quan sát trực tiếp 5 phần tạo nên trải nghiệm hằng ngày (Sắc, Thọ, Tưởng, Hành, Thức). Vì chúng luôn đổi thay và không hoàn toàn nghe lệnh ta, gọi chúng là 'cái tôi vĩnh cửu' dễ dẫn tới mệt mỏi.",
    excerptPali: "Rūpaṃ bhikkhave anattā... Yaṃ kho pana aniccaṃ dukkhaṃ vipariṇāmadhammaṃ, kallaṃ nu taṃ samanupassituṃ: etaṃ mama, esohamasmi, eso me attā ti.",
    excerptVi:
      "Thân sắc, cảm thọ, tri giác, tâm hành và nhận thức đều luôn biến đổi. Với điều gì vô thường và đổi khác như vậy, liệu có hợp lý khi xem đó là 'của tôi', 'là tôi', hay 'tự ngã cố định của tôi' không?",
    excerptLabel: "Ý chính trích lược từ SN 22.59",
    teacherExplanation: [
      "Chúng ta hay nói 'tôi đang buồn lắm', 'tính tôi nóng sẵn rồi'. Kinh gợi một cách diễn đạt nhẹ hơn: đang có một cảm giác buồn đi ngang qua phần Thọ, hoặc một thói quen nóng đang khởi lên trong phần Hành.",
      "Chỉ cần lùi lại nửa bước như vậy, ta không còn bị đồng hóa trọn vẹn với cơn giận hay nỗi lo. Điều này mang lại sự tự do và lòng tự thương rất thực tế.",
    ],
    keyTakeaways: [
      "Năm uẩn là năm dòng tiến trình đang chảy cùng nhau, không phải năm khối đá cố định.",
      "Nhìn 'đây không phải bản sắc mãi mãi của mình' giúp buông bớt tự trách và cố chấp.",
    ],
    misconceptions: [
      {
        wrongThought: "Vô ngã nghĩa là mình không tồn tại, không cần chăm sóc bản thân hay chịu trách nhiệm.",
        wrongPractice: "Thờ ơ với sức khỏe và cảm xúc của chính mình.",
        rightUnderstanding: "Vô ngã nghĩa là không bị đóng khung cố định — nhờ vậy ta vẫn luôn có khả năng học hỏi và chuyển hóa.",
      },
    ],
    dailyPractice: {
      title: "Đổi cách gọi một cảm xúc nặng",
      duration: "2 phút",
      steps: [
        "Khi thấy khó chịu, thử nói thầm: 'Đang có cảm giác khó chịu' thay vì 'Tôi bực quá'.",
        "Chờ 3 hơi thở xem khoảng trống nhẹ trong lòng có mở rộng thêm chút nào không.",
      ],
      reflectionPrompt: "Hôm nay phần nào trong năm uẩn (thân, cảm giác, suy nghĩ) hay kéo mình chạy nhanh nhất?",
    },
    termIds: ["khandha", "rupa", "vedana", "sanna", "sankhara", "vinnana", "anatta"],
  },
  {
    id: "sn-22-95",
    order: 31,
    level: "advanced",
    levelLabel: "Bậc 3 · Quán chiếu",
    themeId: "wisdom",
    themeName: "Trí tuệ & Tỉnh táo",
    title: "Năm hình ảnh thơ về Ngũ uẩn: Bọt nước và ảo ảnh",
    paliTitle: "Pheṇapiṇḍūpama Sutta",
    refCode: "SN 22.95",
    collection: "Tương Ưng Bộ (Saṃyutta Nikāya)",
    traditionNote: "Hệ thống Nikāya / Pāli (đối ứng Tạp A-hàm 265).",
    sourceNote: "Tóm lược năm ẩn dụ kinh điển về ngũ uẩn theo SN 22.95 (SuttaCentral / PTS S iii 140).",
    durationMinutes: 14,
    wordDensity: "Vừa phải",
    summary:
      "Bằng năm hình ảnh thiên nhiên rất giàu chất thơ — bọt nước trên sông, bong bóng mưa, ảo ảnh nắng trưa, thân cây chuối bóc từng bẹ, và màn ảo thuật — bài kinh giúp ta thấy rõ sự mỏng manh nhưng sinh động của mọi trải nghiệm.",
    excerptPali: "Pheṇapiṇḍūpamaṃ rūpaṃ, vedanā bubbuḷūpamā; marīcikūpamā saññā, saṅkhārā kadalūpamā; māyūpamañca viññāṇaṃ.",
    excerptVi:
      "Sắc như nắm bọt nước trôi, Thọ như bong bóng trên mặt nước khi mưa rơi, Tưởng như ảo ảnh giữa trưa nắng, Hành như thân cây chuối không lõi cứng, và Thức như màn biến hóa khéo léo.",
    excerptLabel: "Bài kệ năm ẩn dụ trong SN 22.95",
    teacherExplanation: [
      "Mỗi ẩn dụ chạm đúng một đặc tính: cảm giác dễ chịu/khó chịu (Thọ) đến nhanh và tan nhanh hệt như bong bóng mưa vỡ; các dự đoán hay ký ức (Tưởng) đôi khi lấp lánh như vũng nước ảo ảnh trên đường nhựa giữa trưa.",
      "Nhìn năm uẩn qua hình ảnh thơ giúp sự quán chiếu không hề nặng nề bi quan — trái lại, ta ngắm đời sống với sự dịu dàng, không bám ghì quá chặt.",
    ],
    keyTakeaways: [
      "Bọt nước, bong bóng mưa, ảo ảnh, thân chuối, trò ảo thuật: 5 cách nhớ nhẹ về Ngũ uẩn.",
      "Quán chiếu sự mỏng manh giúp ta trân trọng hiện tại hơn là cố giữ mãi điều đang trôi.",
    ],
    misconceptions: [
      {
        wrongThought: "Gọi cuộc đời như bọt nước nghĩa là mọi thứ đều vô nghĩa, chẳng đáng yêu thương.",
        wrongPractice: "Sống lạnh nhạt, hời hợt với người thân quanh mình.",
        rightUnderstanding: "Chính vì bọt nước mong manh và mau tan, ta càng bớt giận hờn và đối đãi dịu dàng hơn.",
      },
    ],
    dailyPractice: {
      title: "Ngắm một cảm xúc như bong bóng mưa",
      duration: "3 phút",
      steps: [
        "Nhớ lại một suy nghĩ lo lắng hôm nay và ví nó như chiếc bong bóng nước trên hiên.",
        "Hít vào, thấy nó nổi lên; thở ra, để nó tự tan mà không cần vớt giữ.",
      ],
      reflectionPrompt: "Trong năm hình ảnh của bài kệ, hình ảnh nào dễ chạm và dễ nhớ nhất với bạn?",
    },
    termIds: ["khandha", "rupa", "vedana", "sanna", "sankhara", "vinnana", "anicca"],
  },
  {
    id: "an-6-63",
    order: 32,
    level: "beginner",
    levelLabel: "Bậc 1 · Làm quen",
    themeId: "ethics",
    themeName: "Sống đẹp & Hài hòa",
    title: "Tác ý chính là Nghiệp: Chọn hướng cho từng hành động",
    paliTitle: "Nibbedhika Sutta",
    refCode: "AN 6.63",
    collection: "Tăng Chi Bộ (Aṅguttara Nikāya)",
    traditionNote: "Hệ thống Nikāya / Pāli.",
    sourceNote: "Định nghĩa cốt lõi về Nghiệp theo tác ý trong AN 6.63 (SuttaCentral / PTS A iii 415).",
    durationMinutes: 12,
    wordDensity: "Ngắn gọn",
    summary:
      "Nhiều người hiểu Nghiệp như cuốn sổ chấm công hay hình phạt từ bên ngoài. Đức Phật định nghĩa giản dị và sâu sắc hơn nhiều: Nghiệp chính là ý định có chủ ý (cetanā) dẫn dắt lời nói, hành động và suy nghĩ của ta mỗi ngày.",
    excerptPali: "Cetanāhaṃ bhikkhave kammaṃ vadāmi; cetayitvā kammaṃ karoti kāyena vācāya manasā.",
    excerptVi:
      "Này các thầy, Như Lai gọi tác ý (ý định có chủ ý) chính là nghiệp. Sau khi khởi lên ý định rồi, con người mới hành động qua thân, qua lời nói và qua ý nghĩ.",
    excerptLabel: "Định nghĩa nổi tiếng về Nghiệp trong AN 6.63",
    teacherExplanation: [
      "Nếu lỡ làm rơi cái ly vì trượt tay, đó không phải hành động xuất phát từ ác ý. Nhưng nếu cố ý nói một câu mỉa mai để làm người kia đau lòng, hạt giống của lời nói ấy bắt đầu lưu lại ngay trong tâm trí mình.",
      "Nhìn Nghiệp bằng lăng kính 'ý định' biến việc tu tập thành thói quen kiểm tra nhẹ trước khi nói hay làm: 'Mình đang nói câu này để giúp ích hay để trút bực dọc?'",
    ],
    keyTakeaways: [
      "Nghiệp gốc rễ là tác ý (cetanā), không phải định mệnh bí ẩn.",
      "Mỗi lần dừng lại điều chỉnh ý định, ta đang gieo một hướng đi mới sáng sủa hơn.",
    ],
    misconceptions: [
      {
        wrongThought: "Gặp chuyện buồn là 'do nghiệp xấu kiếp trước nên đành chịu'.",
        wrongPractice: "Ngừng cố gắng hoặc phán xét người gặp khó khăn.",
        rightUnderstanding: "Phật học dạy kết quả chịu ảnh hưởng nhiều điều kiện kết hợp; điều quan trọng nhất là ý định lành mạnh ta gieo ngay hôm nay.",
      },
    ],
    dailyPractice: {
      title: "Hỏi ý định trước khi trả lời một tin nhắn khó",
      duration: "2 phút",
      steps: [
        "Trước khi bấm gửi một tin nhắn hay câu nói đang hơi nóng.",
        "Hỏi thầm: 'Ý định của mình lúc này là làm rõ vấn đề, hay muốn hơn thua?'",
      ],
      reflectionPrompt: "Hôm nay có khoảnh khắc nhỏ nào mình đã đổi ý định sang hướng hiền hòa hơn không?",
    },
    termIds: ["kamma", "cetana", "vipaka", "kusala", "akusala"],
  },
  {
    id: "mn-135",
    order: 33,
    level: "intermediate",
    levelLabel: "Bậc 2 · Hiểu sâu",
    themeId: "ethics",
    themeName: "Sống đẹp & Hài hòa",
    title: "Người thừa hưởng hành động của chính mình",
    paliTitle: "Cūḷakammavibhaṅga Sutta",
    refCode: "MN 135",
    collection: "Trung Bộ (Majjhima Nikāya)",
    traditionNote: "Hệ thống Nikāya / Pāli (đối ứng Trung A-hàm 170; lưu ý bối cảnh văn hóa Ấn Độ cổ đại khi đọc phần quả báo).",
    sourceNote: "Tóm lược nguyên lý trách nhiệm với hành động cá nhân theo MN 135 (SuttaCentral / PTS M iii 202).",
    durationMinutes: 14,
    wordDensity: "Vừa phải",
    summary:
      "Qua cuộc trò chuyện với chàng thanh niên Subha, bài kinh khẳng định rằng mỗi người đều là chủ nhân và người thừa hưởng thói quen do chính mình tạo ra. Lòng từ, sự hào phóng, khiêm tốn và ham học hỏi từng bước làm đẹp chính đời sống mình.",
    excerptPali: "Kammassakā māṇava sattā kammadāyādā kammayonī kammabandhū kammapaṭisaraṇā.",
    excerptVi:
      "Này thanh niên, mọi chúng sinh đều là chủ nhân của hành động mình làm, thừa hưởng gia tài từ hành động ấy, sinh ra từ đó, gắn bó với đó và nương tựa vào đó.",
    excerptLabel: "Lời mở đầu cốt lõi trong MN 135",
    teacherExplanation: [
      "Khi đọc kinh cổ về Nghiệp trong bối cảnh hiện đại, ta cần đọc với sự phân biệt tỉnh táo: không dùng luật Nghiệp để đổ lỗi hay thiếu cảm thông với người gặp bệnh tật, bất hạnh (kinh SN 36.21 còn nhắc rõ bệnh tật có nhiều nguyên nhân sinh lý và thời tiết chứ không phải tất cả đều do nghiệp).",
      "Điểm cốt lõi đáng giữ nhất của MN 135 nằm ở tinh thần tự chủ và lạc quan: những phẩm chất tốt đẹp như hiền hòa, sẻ chia và sẵn lòng lắng nghe học hỏi sẽ nuôi lớn sự an ổn và tin cậy quanh ta mỗi ngày.",
    ],
    keyTakeaways: [
      "Mỗi người có thể tự chọn và vun đắp gia tài tinh thần của mình bằng thói quen lành.",
      "Luôn kết hợp hiểu về Nghiệp với lòng trắc ẩn — không phán xét hoàn cảnh của ai.",
    ],
    misconceptions: [
      {
        wrongThought: "Mọi sự nghèo khó hay đau ốm của người khác đều chắc chắn do lỗi quá khứ của họ.",
        wrongPractice: "Thờ ơ hoặc thiếu lòng cảm thông trước người gặp khó khăn.",
        rightUnderstanding: "Kinh SN 36.21 (Sīvaka Sutta) khẳng định rõ có rất nhiều nguyên nhân tự nhiên, môi trường, xã hội và sinh học đan xen.",
      },
    ],
    dailyPractice: {
      title: "Gieo một 'gia tài nhỏ' cho ngày mai",
      duration: "3 phút",
      steps: [
        "Chọn một phẩm chất đẹp trong MN 135: hiền hòa, sẻ chia, khiêm tốn, hoặc ham học hỏi.",
        "Làm một hành động rất nhỏ thể hiện phẩm chất ấy trước khi kết thúc ngày.",
      ],
      reflectionPrompt: "Mình muốn trở thành 'người thừa hưởng' những thói quen và bầu không khí gia đình như thế nào?",
    },
    termIds: ["kamma", "vipaka", "cetana", "metta", "sila"],
  },
];
