import { UserProgress } from "../types/dharma";
import { SUTTA_LESSONS } from "../data/suttas";

const MOOD_LABELS: Record<string, string> = {
  peaceful: "Bình an",
  grateful: "Biết ơn",
  reflective: "Lắng đọng",
  stressed: "Căng thẳng",
};

export function exportJournalMarkdown(progress: UserProgress): void {
  const lines: string[] = [];
  const today = new Date().toLocaleDateString("vi-VN");

  lines.push("# ༄༅ Sổ tay Tuệ Giác");
  lines.push("");
  lines.push(`> Ngày xuất bản: ${today}`);
  lines.push(
    `> Bài kinh đã đọc: ${progress.completedSuttaIds.length}/${SUTTA_LESSONS.length} · Ghi chép: ${progress.journalEntries.length} · Nhật ký cảm xúc: ${progress.moodLogs?.length || 0}`
  );
  lines.push("");

  // Quotes grouped by collection / tag
  const quotes = progress.journalEntries.filter((e) => e.type === "quote");
  if (quotes.length > 0) {
    lines.push("## ༄༅ Bộ sưu tập trích dẫn");
    lines.push("");
    const grouped = new Map<string, typeof quotes>();
    quotes.forEach((q) => {
      const key = q.tag?.trim() || "Chưa phân loại";
      const list = grouped.get(key) || [];
      list.push(q);
      grouped.set(key, list);
    });
    grouped.forEach((items, collection) => {
      lines.push(`### ${collection}`);
      lines.push("");
      items.forEach((q) => {
        const ref = q.refCode ? ` (${q.refCode})` : "";
        lines.push(`- > “${q.content.replace(/\n+/g, " ")}” — *${q.title}${ref}*`);
      });
      lines.push("");
    });
  }

  // Reflections & notes
  const others = progress.journalEntries.filter((e) => e.type !== "quote");
  if (others.length > 0) {
    lines.push("## ༄༅ Ghi chép & Thực tập");
    lines.push("");
    others.forEach((e) => {
      const dateStr = new Date(e.date).toLocaleDateString("vi-VN");
      const meta = [dateStr, e.refCode, e.tag].filter(Boolean).join(" · ");
      lines.push(`### ${e.title}`);
      lines.push(`*${meta}*`);
      lines.push("");
      lines.push(e.content);
      if (e.application) {
        lines.push("");
        lines.push(`**Ứng dụng / gợi ý:** ${e.application}`);
      }
      lines.push("");
      lines.push("---");
      lines.push("");
    });
  }

  // Mood logs
  if (progress.moodLogs && progress.moodLogs.length > 0) {
    lines.push("## ༄༅ Nhật ký cảm xúc gần đây");
    lines.push("");
    progress.moodLogs.slice(0, 30).forEach((m) => {
      const label = MOOD_LABELS[m.mood] || m.mood;
      lines.push(
        `- **${m.dateKey}** — ${label}${m.note ? `: ${m.note}` : ""}`
      );
    });
    lines.push("");
  }

  const blob = new Blob([lines.join("\n")], {
    type: "text/markdown;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `tue-giac-so-tay-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
