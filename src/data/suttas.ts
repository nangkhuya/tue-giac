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
];
