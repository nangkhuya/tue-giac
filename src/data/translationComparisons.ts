export interface TranslationComparison {
  lessonId: string;
  traditionalLabel: string;
  traditionalVi: string;
  plainLabel: string;
  plainVi: string;
  comparisonNote: string;
}

/**
 * Hai lối diễn đạt tiếng Việt đối chiếu:
 * - Bản sát nghĩa / truyền thống (gần với văn phong Hán-Việt quen thuộc trong kinh dịch cổ điển).
 * - Bản giản dị đời sống (diễn đạt hiện đại, dễ tiếp cận cho người mới và gia đình 8+).
 * Ghi rõ mục đích tham khảo học tập; đối chiếu chi tiết tại các bản dịch học thuật (SuttaCentral, HT. Thích Minh Châu).
 */
export const TRANSLATION_COMPARISONS: Record<string, TranslationComparison> = {
  "dhp-1-2": {
    lessonId: "dhp-1-2",
    traditionalLabel: "Sát nghĩa / Truyền thống",
    traditionalVi:
      "Ý dẫn đầu các pháp, ý làm chủ, ý tạo tác. Nếu với ý ô nhiễm, nói năng hay hành động, khổ não bước theo sau như bánh xe chân vật kéo.",
    plainLabel: "Giản dị đời sống",
    plainVi:
      "Tâm trí đi trước và dẫn lối mọi hành động. Khi tâm đang đầy bực bội hay ganh ghét mà ta nói hoặc làm, sự nặng nề tự nhiên theo sau như chiếc xe lăn sát dấu chân người kéo.",
    comparisonNote:
      "Chữ ‘pháp’ (dhammā) ở đây chỉ các trạng thái tâm và hành vi; bản giản dị làm rõ nghĩa để không nhầm với ‘luật lệ’ bên ngoài.",
  },
  "dhp-183": {
    lessonId: "dhp-183",
    traditionalLabel: "Sát nghĩa / Truyền thống",
    traditionalVi:
      "Không làm mọi điều ác, thành tựu các hạnh lành, giữ tâm ý thanh tịnh — ấy lời chư Phật dạy.",
    plainLabel: "Giản dị đời sống",
    plainVi:
      "Không làm điều gây tổn hại, chăm làm những điều tốt lành, và giữ cho lòng mình sáng trong — đó là cốt lõi lời dạy của các bậc giác ngộ.",
    comparisonNote:
      "Từ ‘pāpa’ dịch truyền thống là ‘ác’, còn dịch gần gũi là ‘điều gây tổn hại’ giúp mọi lứa tuổi dễ soi lại việc nhỏ hằng ngày.",
  },
  "snp-1-8": {
    lessonId: "snp-1-8",
    traditionalLabel: "Sát nghĩa / Truyền thống",
    traditionalVi:
      "Như người mẹ đem cả mạng sống mình bảo hộ đứa con một, cũng vậy, đối với tất cả chúng sinh, hãy tu tập tâm lượng vô biên.",
    plainLabel: "Giản dị đời sống",
    plainVi:
      "Giống như người mẹ hết lòng chở che cho đứa con duy nhất của mình, hãy nuôi lớn một tấm lòng hiền hòa, rộng mở hướng về tất cả mọi loài.",
    comparisonNote:
      "‘Vô biên’ (aparimāṇaṃ) nhấn mạnh việc không đóng khung lòng thương chỉ trong vài người thân quen.",
  },
  "sn-12-1": {
    lessonId: "sn-12-1",
    traditionalLabel: "Sát nghĩa / Truyền thống",
    traditionalVi:
      "Cái này có, cái kia có; cái này sinh, cái kia sinh. Cái này không, cái kia không; cái này diệt, cái kia diệt.",
    plainLabel: "Giản dị đời sống",
    plainVi:
      "Khi điều này có mặt thì điều kia cũng có mặt; do điều này nảy sinh nên điều kia nảy sinh. Khi điều này vắng đi thì điều kia không còn; khi điều này lắng dịu thì điều kia cũng lắng dịu.",
    comparisonNote:
      "Chữ ‘diệt’ (nirodha) trong văn phong hiện đại được làm dịu thành ‘lắng dịu’ để tránh hiểu lầm là phá hủy thô bạo.",
  },
  "sn-22-59": {
    lessonId: "sn-22-59",
    traditionalLabel: "Sát nghĩa / Truyền thống",
    traditionalVi:
      "Cái gì vô thường, khổ, biến hoại pháp — có hợp lý không nếu quán cái ấy: ‘Cái này là của tôi, cái này là tôi, cái này là tự ngã của tôi’?",
    plainLabel: "Giản dị đời sống",
    plainVi:
      "Với những gì vốn luôn thay đổi và không đứng yên mãi như thế, liệu có hợp lý không khi ta cứ xem chúng là ‘tài sản chắc chắn của tôi’, ‘chính là con người cố định của tôi’?",
    comparisonNote:
      "Bản sát nghĩa giữ chặt nhịp hỏi đáp lặp lại của văn tụng truyền khẩu cổ đại Ấn Độ.",
  },
  "sn-22-95": {
    lessonId: "sn-22-95",
    traditionalLabel: "Sát nghĩa / Truyền thống",
    traditionalVi:
      "Sắc như tụ bọt nước, thọ ví như bọt mưa, tưởng giống như dương diễm, hành như cây chuối lớn, thức như trò huyễn thuật.",
    plainLabel: "Giản dị đời sống",
    plainVi:
      "Thân sắc như nắm bọt nước trôi, cảm giác như bong bóng mưa mau vỡ, tri giác như vũng ảo ảnh giữa trưa nắng, thói quen tâm như thân cây chuối bóc mãi chẳng có lõi cứng, và nhận thức như màn biến hóa kỳ khéo.",
    comparisonNote:
      "‘Dương diễm’ (marīci) là từ Hán-Việt cổ chỉ hiện tượng ảo ảnh ánh nắng lung linh trên đường xa.",
  },
  "an-6-63": {
    lessonId: "an-6-63",
    traditionalLabel: "Sát nghĩa / Truyền thống",
    traditionalVi:
      "Này các Tỷ-kheo, Ta tuyên bố tư (tác ý) là nghiệp; sau khi suy tư, con người hành động với thân, khẩu, ý.",
    plainLabel: "Giản dị đời sống",
    plainVi:
      "Các bạn ơi, ý định có chủ ý chính là cốt lõi của nghiệp. Từ ý định khởi lên bên trong, ta mới biến nó thành việc làm, lời nói hay suy nghĩ.",
    comparisonNote:
      "Thuật ngữ Hán-Việt ‘tư’ (cetanā) ở đây không phải ‘tư tưởng triết học’, mà là ‘ý định muốn làm một việc gì’.",
  },
  "mn-135": {
    lessonId: "mn-135",
    traditionalLabel: "Sát nghĩa / Truyền thống",
    traditionalVi:
      "Các loài hữu tình là chủ nhân của nghiệp, là kẻ thừa tự nghiệp; nghiệp là thai tạng, nghiệp là quyến thuộc, nghiệp là điểm tựa.",
    plainLabel: "Giản dị đời sống",
    plainVi:
      "Mỗi chúng ta đều là chủ nhân của những việc mình làm và sẽ thừa hưởng kết quả từ đó; thói quen và hành động gắn bó mật thiết với ta như người thân và chỗ nương tựa.",
    comparisonNote:
      "Bản truyền thống giữ nguyên hình ảnh ‘thai tạng’ và ‘quyến thuộc’ của bản Pāli; bản giản dị chuyển ý sang đời sống hằng ngày.",
  },
  "sn-56-11": {
    lessonId: "sn-56-11",
    traditionalLabel: "Sát nghĩa / Truyền thống",
    traditionalVi:
      "Từ bỏ hai cực đoan này là Trung đạo, do Như Lai chứng ngộ, tác thành mắt, tác thành trí, đưa đến an tịnh, thắng trí, giác ngộ, Niết-bàn.",
    plainLabel: "Giản dị đời sống",
    plainVi:
      "Tránh xa cả hai thái cực buông thả và tự hành hạ là con đường cân bằng. Con đường này mở ra sự sáng suốt, hiểu biết sâu, bình an và tự do khỏi phiền não.",
    comparisonNote:
      "Cụm ‘tác thành mắt’ (cakkhukaraṇī) mang nghĩa ẩn dụ: giúp ta có đôi mắt nhìn rõ sự thật thay vì đi trong mờ mịt.",
  },
  "heart-sutra": {
    lessonId: "heart-sutra",
    traditionalLabel: "Âm Hán-Việt truyền thống",
    traditionalVi: "Sắc bất dị Không, Không bất dị Sắc; Sắc tức thị Không, Không tức thị Sắc.",
    plainLabel: "Giản dị đời sống",
    plainVi:
      "Hình tướng bên ngoài không tách rời bản chất tương thuộc bên trong; bản chất tương thuộc ấy cũng không nằm ngoài những gì đang hiện hữu ngay đây.",
    comparisonNote:
      "Trong bản Đại thừa Hán tạng (T 251), câu ngắn giàu nhạc điệu dễ tụng; bản giản dị diễn ý giúp tránh hiểu ‘Không’ thành hư vô.",
  },
  "diamond-sutra-32": {
    lessonId: "diamond-sutra-32",
    traditionalLabel: "Sát nghĩa / Truyền thống",
    traditionalVi:
      "Nhất thiết hữu vi pháp, như mộng, huyễn, bào, ảnh; như lộ diệc như điện, ưng tác như thị quán.",
    plainLabel: "Giản dị đời sống",
    plainVi:
      "Mọi sự việc do nhân duyên hợp thành đều thoảng qua như giấc mộng, bóng ảnh, bọt nước, như giọt sương mai và tia chớp — hãy tập nhìn chúng với tâm thoáng nhẹ như vậy.",
    comparisonNote:
      "Bài kệ nổi tiếng của Kinh Kim Cang (bản dịch Cưu-ma-la-thập); diễn đạt giản dị giúp nhớ tinh thần không bám chặt.",
  },
  "truc-lam-cu-tran": {
    lessonId: "truc-lam-cu-tran",
    traditionalLabel: "Cổ văn Việt – Nôm",
    traditionalVi:
      "Cư trần lạc đạo thả tùy duyên; cơ tắc xan hề khốn tắc miên. Gia trung hữu bảo hưu tầm mịch; đối cảnh vô tâm mạc vấn thiền.",
    plainLabel: "Giản dị đời sống",
    plainVi:
      "Ở giữa đời thường mà vui với đạo, thuận theo hoàn cảnh hợp lý; đói thì ăn, mệt thì ngủ. Trong lòng đã có sẵn sự sáng suốt thì chẳng cần tìm kiếm đâu xa; gặp chuyện giữ tâm yên bình thì chẳng cần hỏi thiền ở nơi nào.",
    comparisonNote:
      "Trích đoạn cuối bài Phú Cư Trần Lạc Đạo của Phật hoàng Trần Nhân Tông — nét đẹp dung dị của Phật giáo Việt Nam.",
  },
};
