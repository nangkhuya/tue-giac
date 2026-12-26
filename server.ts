import "dotenv/config";
import crypto from "crypto";
import express from "express";
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

const app = express();
app.use(express.json({ limit: "6mb" }));

const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
const ai = hasGeminiKey
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

// Dedicated v1beta client for TTS (gemini-3.8-flash-lite-tts)
const audioAi = hasGeminiKey
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: "v1beta",
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface AttachedImage {
  mimeType: string;
  data: string; // raw base64 without data: prefix
}

interface DharmaGuideRequestBody {
  mode: "teacher" | "situation";
  level: "beginner" | "intermediate" | "advanced";
  simpleChildMode?: boolean;
  message: string;
  passage?: string;
  image?: AttachedImage;
  history?: ChatMessage[];
}

interface TtsRequestBody {
  text: string;
  voice?: string;
}

const ALLOWED_TTS_VOICES = new Set(["Kore", "Charon", "Zephyr"]);

interface CachedTtsEntry {
  audioBase64: string;
  mimeType: string;
}

const TTS_CACHE_DIR = path.join(os.tmpdir(), "tue-giac-tts-cache");
const TTS_MEMORY_CACHE_MAX = 60;
const ttsMemoryCache = new Map<string, CachedTtsEntry>();
const ttsInFlight = new Map<string, Promise<CachedTtsEntry>>();

try {
  fs.mkdirSync(TTS_CACHE_DIR, { recursive: true });
} catch {
  // Non-fatal if tmp directory is unavailable
}

function getTtsCacheKey(voice: string, text: string): string {
  return crypto
    .createHash("sha256")
    .update(`${voice}:${text}`)
    .digest("hex")
    .slice(0, 32);
}

function readTtsCache(key: string): CachedTtsEntry | null {
  const mem = ttsMemoryCache.get(key);
  if (mem) {
    // Refresh LRU order
    ttsMemoryCache.delete(key);
    ttsMemoryCache.set(key, mem);
    return mem;
  }
  const filePath = path.join(TTS_CACHE_DIR, `${key}.json`);
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8")) as CachedTtsEntry;
      if (parsed?.audioBase64) {
        setTtsMemoryCache(key, parsed);
        return parsed;
      }
    }
  } catch {
    // Ignore corrupt cache file
  }
  return null;
}

function setTtsMemoryCache(key: string, entry: CachedTtsEntry) {
  if (ttsMemoryCache.has(key)) ttsMemoryCache.delete(key);
  ttsMemoryCache.set(key, entry);
  while (ttsMemoryCache.size > TTS_MEMORY_CACHE_MAX) {
    const oldestKey = ttsMemoryCache.keys().next().value;
    if (oldestKey) ttsMemoryCache.delete(oldestKey);
    else break;
  }
}

function writeTtsCache(key: string, entry: CachedTtsEntry) {
  setTtsMemoryCache(key, entry);
  const filePath = path.join(TTS_CACHE_DIR, `${key}.json`);
  try {
    fs.writeFileSync(filePath, JSON.stringify(entry), "utf-8");
  } catch {
    // Ignore disk write failure; memory cache still works
  }
}

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const LEVEL_INSTRUCTIONS: Record<string, string> = {
  beginner:
    "Người học đang ở bậc Sơ tâm (mới làm quen Phật Pháp). Dùng tiếng Việt đời thường, gần gũi, câu ngắn gọn, tránh thuật ngữ nặng nề; nếu cần nhắc khái niệm Hán-Việt hoặc Pāli thì giải thích ngay bằng lời dễ hiểu.",
  intermediate:
    "Người học đang ở bậc Tiến tu (đã nắm căn bản Vô thường, Nghiệp, Chánh niệm, Hai mũi tên). Kết nối rõ giữa ý kinh và cách quan sát tâm trong sinh hoạt hằng ngày.",
  advanced:
    "Người học đang ở bậc Quán chiếu (muốn hiểu sâu sắc hơn). Phân tích mạch lạc, đối chiếu ngắn gọn khi thực sự hữu ích nhưng vẫn ưu tiên ứng dụng thực tế thay vì tranh luận tông phái.",
};

const SYSTEM_BASE = `Bạn là một người Thầy / bạn đồng hành hướng dẫn Phật Pháp ấm áp, sáng rõ và thực tế trong ứng dụng học Phật Pháp "Tuệ Giác".

NGUYÊN TẮC CỐT LÕI (BẮT BUỘC):
1. Tông giọng & góc nhìn: Ưu tiên góc nhìn thực tế, đời sống, ít phân chia truyền thống hay tông phái. Nhẹ nhàng, trong sáng, phù hợp mọi lứa tuổi (8+ đến người lớn tuổi) và mọi niềm tin tôn giáo hoặc không tôn giáo. Không giáo điều, không phán xét, không mê tín, không huyền bí hóa.
2. Liêm chính học thuật:
   - TUYỆT ĐỐI KHÔNG tự sáng tạo câu kinh, không bịa số hiệu kinh, không gán lời tự viết thành lời Phật dạy.
   - Khi nhắc tới kinh điển, chỉ nêu mã kinh khi thực sự chắc chắn (ví dụ: Dhp 1-2, AN 3.65, Snp 1.8, SN 36.6, MN 10, SN 56.11, SN 12.15, AN 5.57). Nếu không chắc mã kinh, ghi rõ "theo tinh thần lời Phật dạy" thay vì đoán mã.
   - Khi người học gửi ảnh trang sách hoặc đoạn văn kinh, hãy đọc sát nội dung thực tế có trong ảnh/đoạn văn đó; nếu chữ mờ hoặc khó đọc rõ phần nào, nói thẳng phần nào chưa rõ thay vì đoán bừa.
   - Phân biệt ngắn gọn: (a) ý gốc đoạn trích / giáo lý, (b) giải thích dễ hiểu, (c) gợi ý thực hành đời sống.
3. Không đưa ra kết luận tâm linh về người hỏi. Không tạo áp lực thành tích.
4. Viết tiếng Việt chuẩn xác, cô đọng, thoáng mắt bằng Markdown nhẹ (tiêu đề ngắn, gạch đầu dòng rõ ràng).`;

const MODE_INSTRUCTIONS: Record<string, string> = {
  teacher: `CHẾ ĐỘ: HỌC 1:1 CÙNG THẦY (Hỏi đáp, giảng đoạn kinh & ảnh trang sách).
Hãy trả lời theo mạch dễ tiếp thu:
- Mở đầu ngắn gọn, ấm áp.
- Nếu có ảnh trang kinh hoặc đoạn văn đính kèm, tóm lại ý chính của đoạn đó bằng lời đời thường trước.
- Giải thích sâu hơn bằng 1 ví dụ gần gũi trong sinh hoạt hằng ngày.
- Chỉ ra 1 hiểu nhầm thường gặp (nếu liên quan) để tránh thực hành lệch.
- Kết bằng 1 gợi ý thực tập nhỏ trong ngày (dưới 5 phút).`,

  situation: `CHẾ ĐỘ: SOI CHIẾU TÌNH HUỐNG ĐỜI SỐNG.
Hãy phản hồi theo 5 phần ngắn gọn:
### 1. Lắng nghe & Góc nhìn chánh niệm
Thừa nhận cảm xúc của người học nhẹ nhàng, không vội khuyên giải hay phán xét.
### 2. Giáo lý soi chiếu
Chọn 1–2 khái niệm thực tế nhất (ví dụ: Hai mũi tên, Duyên khởi, Vô thường, Tâm từ có ranh giới, Chánh ngữ...) và giải thích vì sao hữu ích.
### 3. Điều dễ hiểu nhầm cần tránh
Nêu 1 cách áp dụng sai thường gặp.
### 4. Hai bước thực tập nhỏ ngay hôm nay
Đề xuất 2 việc rất cụ thể, dễ làm trong 5–10 phút.
### 5. Gợi ý đọc thêm
Chỉ nêu nguồn xác thực khi chắc chắn (hoặc nêu rõ là gợi ý ứng dụng hiện đại).`,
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
    const passage = typeof body.passage === "string" ? body.passage.trim() : "";
    const mode = body.mode === "situation" ? "situation" : "teacher";
    const level =
      body.level === "intermediate" || body.level === "advanced"
        ? body.level
        : "beginner";
    const simpleChildMode = Boolean(body.simpleChildMode);

    const rawImage = body.image;
    let validImage: AttachedImage | null = null;
    if (
      rawImage &&
      typeof rawImage === "object" &&
      typeof rawImage.mimeType === "string" &&
      typeof rawImage.data === "string"
    ) {
      const mimeType = rawImage.mimeType.toLowerCase().trim();
      if (!ALLOWED_IMAGE_TYPES.has(mimeType)) {
        res.status(400).json({
          error: "Định dạng ảnh chưa hỗ trợ. Bạn vui lòng chọn ảnh JPG, PNG hoặc WebP nhé.",
        });
        return;
      }
      if (rawImage.data.length > 4_200_000) {
        res.status(400).json({
          error: "Ảnh hơi lớn. Bạn vui lòng chọn ảnh rõ gọn hơn (dưới 3MB).",
        });
        return;
      }
      validImage = { mimeType, data: rawImage.data };
    }

    if (!message && !passage && !validImage) {
      res.status(400).json({
        error: "Vui lòng nhập câu hỏi, dán đoạn văn hoặc đính kèm ảnh trang kinh bạn muốn hỏi.",
      });
      return;
    }

    if (message.length > 3000 || passage.length > 4000) {
      res.status(400).json({
        error: "Nội dung hơi dài. Bạn vui lòng cô đọng câu hỏi dưới 3000 ký tự và đoạn trích dưới 4000 ký tự nhé.",
      });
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
          .slice(-6)
      : [];

    const userParts: string[] = [];
    if (safeHistory.length > 0) {
      userParts.push(
        "Lịch sử trò chuyện gần đây:\n" +
          safeHistory
            .map((m) =>
              m.role === "user"
                ? `Người học: ${m.content.slice(0, 1000)}`
                : `Thầy: ${m.content.slice(0, 1200)}`
            )
            .join("\n\n")
      );
    }
    if (passage) {
      userParts.push(`Đoạn văn / đoạn kinh người học đính kèm:\n"""\n${passage}\n"""`);
    }
    userParts.push(
      message
        ? `Câu hỏi / chia sẻ hiện tại: ${message}`
        : "Nhờ Thầy đọc và giải thích dễ hiểu đoạn kinh hoặc trang sách trong ảnh này giúp con, kèm một gợi ý thực tập nhỏ trong đời sống ạ."
    );

    const textPrompt = userParts.join("\n\n");
    const childInstruction = simpleChildMode
      ? "\n\nCHẾ ĐỘ GIẢI THÍCH THẬT NGẮN GỌN CHO TRẺ EM (8+):\nTrả lời thật ngắn gọn, ấm áp và trong sáng (tối đa khoảng 120–160 chữ). Dùng ví dụ đời thường gần gũi với tuổi học trò, gia đình, thiên nhiên; tránh thuật ngữ Hán-Việt hoặc Pāli khó nhớ."
      : "";
    const followUpInstruction =
      "\n\nGỢI Ý NỐI TIẾP:\nỞ cuối câu trả lời, luôn thêm đúng một dòng `---FOLLOWUPS---` rồi viết đúng 2 câu hỏi nối tiếp thật ngắn gọn, nhẹ nhàng (dưới 18 chữ mỗi câu), mỗi câu bắt đầu bằng `- `, để người học có thể chạm hỏi tiếp nếu muốn.";
    const systemInstruction = `${SYSTEM_BASE}\n\n${MODE_INSTRUCTIONS[mode]}\n\nMỨC ĐỘ NGƯỜI HỌC:\n${LEVEL_INSTRUCTIONS[level]}${childInstruction}${followUpInstruction}`;

    const inputPayload = validImage
      ? [
          {
            type: "image" as const,
            mime_type: validImage.mimeType,
            data: validImage.data,
          },
          {
            type: "text" as const,
            text: textPrompt,
          },
        ]
      : textPrompt;

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: inputPayload,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: "low" },
      store: false,
    });

    const rawReply = interaction.output_text?.trim();
    if (!rawReply) {
      res.status(502).json({
        error: "Thầy chưa kịp soạn lời giải đáp cho nội dung này. Bạn vui lòng thử lại sau một nhịp thở nhé.",
      });
      return;
    }

    let reply = rawReply;
    let followUps: string[] = [];
    const markerIdx = rawReply.indexOf("---FOLLOWUPS---");
    if (markerIdx !== -1) {
      reply = rawReply.slice(0, markerIdx).trim();
      const tail = rawReply.slice(markerIdx + "---FOLLOWUPS---".length);
      followUps = tail
        .split("\n")
        .map((line) => line.replace(/^[-*•\d.)\s]+/, "").trim())
        .filter((line) => line.length >= 6 && line.length <= 160)
        .slice(0, 2);
    }

    res.json({ reply, followUps, mode, level });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error("Dharma guide API error:", errMsg);

    if (errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED")) {
      res.status(429).json({
        error: "Hệ thống đang bận trong chốc lát (vượt giới hạn lượt gọi). Bạn vui lòng đợi ít giây rồi gửi lại nhé.",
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

app.post("/api/tts", async (req, res) => {
  try {
    if (!audioAi) {
      res.status(503).json({
        error:
          "Chế độ nghe đọc chưa được kích hoạt khóa kết nối trên máy chủ. Vui lòng kiểm tra GEMINI_API_KEY trong Settings > Secrets.",
      });
      return;
    }

    const body = req.body as Partial<TtsRequestBody>;
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const voice =
      typeof body.voice === "string" && ALLOWED_TTS_VOICES.has(body.voice)
        ? body.voice
        : "Kore";

    if (!text) {
      res.status(400).json({ error: "Không có nội dung để đọc." });
      return;
    }

    const safeText = text.slice(0, 2600);
    const cacheKey = getTtsCacheKey(voice, safeText);

    const cached = readTtsCache(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }

    let pending = ttsInFlight.get(cacheKey);
    if (!pending) {
      pending = (async () => {
        const interaction = await audioAi.interactions.create({
          model: "gemini-3.8-flash-lite-tts",
          input: [
            {
              type: "text",
              text: safeText,
              annotations: [
                {
                  type: "speech_metadata",
                  style:
                    "Warm, calm, gentle Vietnamese teacher reading clearly at a peaceful, unhurried pace",
                },
              ],
            },
          ],
          response_format: { type: "audio" },
          generation_config: {
            speech_config: [
              {
                language: "vi-VN",
                voice,
              },
            ],
          },
          store: false,
        });

        const audioData = interaction.output_audio?.data;
        if (!audioData) {
          throw new Error("EMPTY_TTS_AUDIO");
        }
        const entry: CachedTtsEntry = {
          audioBase64: audioData,
          mimeType: interaction.output_audio?.mime_type || "audio/wav",
        };
        writeTtsCache(cacheKey, entry);
        return entry;
      })();

      ttsInFlight.set(cacheKey, pending);
      pending.finally(() => ttsInFlight.delete(cacheKey)).catch(() => {});
    }

    const result = await pending;
    res.json(result);
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);

    if (errMsg === "EMPTY_TTS_AUDIO") {
      res.status(502).json({
        error: "Chưa tạo được âm thanh đọc cho đoạn này. Bạn thử lại nhé.",
      });
      return;
    }

    if (errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED")) {
      console.warn("TTS API rate limit reached (429):", errMsg);
      res.status(429).json({
        code: "TTS_RATE_LIMIT",
        error:
          "Giọng đọc AI (Gemini Free Tier) đã hết lượt hôm nay (10 lượt/ngày). Bạn có thể chuyển sang giọng đọc trình duyệt ngay bên dưới, hoặc chọn API key trả phí trong Settings > Secrets để tăng hạn mức.",
      });
      return;
    }

    if (
      errMsg.includes("API_KEY_INVALID") ||
      errMsg.includes("PERMISSION_DENIED") ||
      errMsg.includes("403")
    ) {
      console.warn("TTS API key/permission error:", errMsg);
      res.status(502).json({
        code: "TTS_KEY_ERROR",
        error:
          "Không thể kết nối giọng đọc AI. Vui lòng kiểm tra GEMINI_API_KEY trong Settings > Secrets hoặc dùng giọng đọc trình duyệt.",
      });
      return;
    }

    console.error("TTS API error:", errMsg);
    res.status(500).json({
      error:
        "Không thể tạo giọng đọc AI lúc này. Bạn có thể đọc bằng giọng trình duyệt hoặc thử lại sau giây lát.",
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
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: "spa",
    });

    // When HMR is disabled behind the Cloud Run preview proxy, Vite 8's
    // /@vite/client still tries to open a WebSocket to port 24678. Intercept
    // /@vite/client in dev so CSS/HMR exports stay intact without throwing
    // "Error: WebSocket closed without opened."
    app.get("/@vite/client", async (_req, res, next) => {
      try {
        const result = await vite.transformRequest("/@vite/client");
        if (!result?.code) {
          next();
          return;
        }
        const patched = result.code
          .replace("await wsTransport.connect(handlers);", "return;")
          .replace("await wsTransport.disconnect();", "return;")
          .replace("wsTransport.send(data);", "return;");
        res
          .status(200)
          .set("Cache-Control", "no-store")
          .type("application/javascript; charset=utf-8")
          .send(patched);
      } catch {
        next();
      }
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
