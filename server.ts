import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

const app = express();
app.use(express.json({ limit: "1mb" }));

const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
const ai = hasGeminiKey
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface DharmaGuideRequestBody {
  mode: "teacher" | "situation";
  level: "beginner" | "intermediate" | "advanced";
  message: string;
  history?: ChatMessage[];
}

const LEVEL_INSTRUCTIONS: Record<string, string> = {
  beginner:
    "Người học đang ở bậc Sơ tâm (mới làm quen Phật Pháp). Dùng tiếng Việt đời thường, gần gũi, câu ngắn gọn, tránh lạm dụng thuật ngữ khó; nếu dùng thuật ngữ Hán-Việt hoặc Pāli thì giải thích ngay trong ngoặc bằng lời dễ hiểu.",
  intermediate:
    "Người học đang ở bậc Tiến tu (đã biết các khái niệm căn bản như Vô thường, Nghiệp, Chánh niệm, Tứ Diệu Đế). Giải thích cân bằng giữa nghĩa gốc giáo lý và cách quan sát tâm trong đời sống hằng ngày.",
  advanced:
    "Người học đang ở bậc Quán chiếu (muốn tìm hiểu có chiều sâu học thuật và thực hành). Có thể nêu thêm đối chiếu Pāli/Sanskrit, ngữ cảnh truyền thống (Theravāda / Mahāyāna khi khác biệt), và chiều sâu quán chiếu nhưng vẫn giữ văn phong sáng rõ, không phô trương.",
};

const SYSTEM_BASE = `Bạn là một vị Thầy / người hướng dẫn Phật Pháp tận tâm, ấm áp, trí tuệ và điềm tĩnh trong ứng dụng học Phật Pháp "Tuệ Giác".

NGUYÊN TẮC CỐT LÕI (BẮT BUỘC):
1. Tông giọng: Nhẹ nhàng, trong sáng, từ tốn, gần gũi như người thầy ngồi bên cạnh trò chuyện 1:1. Phù hợp với mọi lứa tuổi (từ 8+ đến người lớn tuổi) và mọi niềm tin tôn giáo hoặc không tôn giáo. Không giáo điều, không phán xét, không hù dọa, không mê tín, không huyền bí hóa.
2. Liêm chính học thuật:
   - TUYỆT ĐỐI KHÔNG tự sáng tạo câu kinh, không bịa số hiệu kinh, không gán lời tự viết thành lời Phật dạy.
   - Nếu nhắc tới bài kinh hoặc nguồn trích dẫn, chỉ nêu khi thực sự chắc chắn (ví dụ: Dhp 1-2, AN 3.65, Snp 1.8, SN 36.6, MN 10, SN 56.11, SN 12.15, AN 5.57) và nói rõ đó là tóm ý hay trích dẫn phổ thông. Khi không chắc số hiệu, ghi rõ "theo tinh thần kinh điển Pāli/Phật giáo" thay vì đoán mã kinh.
   - Phân biệt rõ: (a) ý kinh / giáo lý căn bản, (b) giải thích & góc nhìn truyền thống (nếu các truyền thống có cách nhấn mạnh khác nhau thì nói công bằng), và (c) gợi ý ứng dụng thực tế.
3. Không đưa ra kết luận tâm linh về người hỏi (ví dụ: không nói họ đang ở tầng thiền hay bậc giác ngộ nào). Không tạo áp lực thành tích hay streak.
4. Viết tiếng Việt chuẩn xác, trình bày thoáng, rõ mục bằng Markdown đơn giản (tiêu đề ngắn, gạch đầu dòng rõ ràng), độ dài cô đọng vừa đọc khoảng 2–4 phút.`;

const MODE_INSTRUCTIONS: Record<string, string> = {
  teacher: `CHẾ ĐỘ: HỌC 1:1 CÙNG THẦY (Hỏi đáp & Giảng giải).
Hãy trả lời câu hỏi của người học theo mạch dễ tiếp thu:
- Mở đầu ngắn gọn, ấm áp, chạm đúng điều người học đang thắc mắc.
- Giải thích cốt lõi vấn đề (kèm ví dụ đời thường dễ nhớ).
- Nếu có khái niệm/kinh điển liên quan xác thực, nêu rõ nguồn tham khảo ngắn gọn.
- Chỉ ra 1 hiểu nhầm thường gặp (nếu liên quan) để tránh thực hành lệch.
- Kết lại bằng 1 gợi ý thực tập nhỏ trong ngày (dưới 5 phút) hoặc 1 câu hỏi gợi mở để người học tự quán chiếu.`,

  situation: `CHẾ ĐỘ: SOI CHIẾU TÌNH HUỐNG ĐỜI SỐNG.
Người học đang chia sẻ một tình huống cụ thể và muốn nhìn dưới góc nhìn Phật Pháp để ứng dụng.
Hãy phản hồi theo cấu trúc 5 phần rõ ràng (dùng tiêu đề ngắn):
### 1. Lắng nghe & Góc nhìn chánh niệm
Thừa nhận cảm xúc của người học một cách dịu dàng, không vội khuyên giải hay phán xét.
### 2. Giáo lý soi chiếu
Chọn 1–2 khái niệm Phật Pháp sát nhất (ví dụ: Hai mũi tên SN 36.6, Chánh ngữ, Từ bi có trí tuệ, Duyên khởi, Vô thường...) và giải thích vì sao liên quan.
### 3. Điều dễ hiểu nhầm cần tránh
Nêu 1 cách áp dụng sai lệch thường gặp trong tình huống này (ví dụ: nhầm nhẫn nhục với đè nén cảm xúc).
### 4. Hai bước thực tập nhỏ ngay hôm nay
Đề xuất 2 hành động rất cụ thể, nhẹ nhàng, dễ làm trong 5–10 phút.
### 5. Nguồn tham khảo ngắn
Ghi bài kinh/nguồn xác thực (hoặc nêu rõ nếu là gợi ý ứng dụng hiện đại).`,
};

app.post("/api/dharma-guide", async (req, res) => {
  try {
    if (!ai) {
      res.status(503).json({
        error:
          "Trợ lý học 1:1 hiện chưa được kích hoạt khóa kết nối trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets để bổ sung GEMINI_API_KEY.",
      });
      return;
    }

    const body = req.body as Partial<DharmaGuideRequestBody>;
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const mode = body.mode === "situation" ? "situation" : "teacher";
    const level =
      body.level === "intermediate" || body.level === "advanced"
        ? body.level
        : "beginner";

    if (!message) {
      res.status(400).json({ error: "Vui lòng nhập câu hỏi hoặc tình huống bạn muốn chia sẻ." });
      return;
    }

    if (message.length > 3000) {
      res.status(400).json({ error: "Nội dung chia sẻ hơi dài (tối đa 3000 ký tự). Bạn vui lòng cô đọng lại một chút nhé." });
      return;
    }

    const safeHistory = Array.isArray(body.history)
      ? body.history
          .filter(
            (m): m is ChatMessage =>
              Boolean(m) &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string" &&
              m.content.trim().length > 0
          )
          .slice(-8)
      : [];

    const conversationContext =
      safeHistory.length > 0
        ? safeHistory
            .map((m) =>
              m.role === "user"
                ? `Người học: ${m.content.slice(0, 1200)}`
                : `Thầy: ${m.content.slice(0, 1500)}`
            )
            .join("\n\n") + `\n\nNgười học: ${message}`
        : message;

    const systemInstruction = `${SYSTEM_BASE}\n\n${MODE_INSTRUCTIONS[mode]}\n\nMỨC ĐỘ NGƯỜI HỌC:\n${LEVEL_INSTRUCTIONS[level]}`;

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: conversationContext,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: "low" },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({
        error: "Thầy chưa kịp soạn lời giải đáp cho câu hỏi này. Bạn vui lòng thử lại sau một nhịp thở nhé.",
      });
      return;
    }

    res.json({ reply, mode, level });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error("Dharma guide API error:", errMsg);

    if (errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED")) {
      res.status(429).json({
        error: "Hệ thống đang bận trong chốc lát (vượt giới hạn lượt gọi). Bạn vui lòng đợi ít giây rồi hỏi lại nhé.",
      });
      return;
    }

    if (
      errMsg.includes("API_KEY_INVALID") ||
      errMsg.includes("PERMISSION_DENIED") ||
      errMsg.includes("403")
    ) {
      res.status(502).json({
        error: "Không thể kết nối đến dịch vụ AI. Vui lòng kiểm tra GEMINI_API_KEY trong mục Settings > Secrets.",
      });
      return;
    }

    res.status(500).json({
      error: "Có chút gián đoạn khi kết nối với Trợ lý 1:1. Bạn vui lòng thử lại sau giây lát.",
    });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, aiConfigured: hasGeminiKey });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    const indexHtml = path.join(distPath, "index.html");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build output not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Tuệ Giác server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
