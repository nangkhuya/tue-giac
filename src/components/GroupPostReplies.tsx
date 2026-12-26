import { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { MessageCircle, Send, Trash2 } from "lucide-react";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { GroupReply } from "../types/dharma";
import { formatViTime } from "../utils/storage";

interface GroupPostRepliesProps {
  groupId: string;
  postId: string;
  uid: string;
  groupOwnerId: string;
  authorLabel: string;
}

export function GroupPostReplies({
  groupId,
  postId,
  uid,
  groupOwnerId,
  authorLabel,
}: GroupPostRepliesProps) {
  const [open, setOpen] = useState(false);
  const [replies, setReplies] = useState<GroupReply[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const path = `studyGroups/${groupId}/posts/${postId}/replies`;

  useEffect(() => {
    if (!open) return;
    const q = query(collection(db, path), orderBy("createdAt", "asc"), limit(40));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setReplies(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              authorId: typeof data.authorId === "string" ? data.authorId : "",
              authorLabel:
                typeof data.authorLabel === "string"
                  ? data.authorLabel
                  : "Bạn đồng tu",
              content: typeof data.content === "string" ? data.content : "",
              date:
                typeof data.date === "string"
                  ? data.date
                  : new Date().toISOString(),
            };
          })
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [open, path]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim().slice(0, 800);
    if (!text || sending) return;
    setSending(true);
    try {
      const replyId = `rep-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 7)}`;
      await setDoc(doc(db, path, replyId), {
        authorId: uid,
        authorLabel: authorLabel.slice(0, 60),
        content: text,
        date: new Date().toISOString(),
        createdAt: serverTimestamp(),
      });
      setDraft("");
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (replyId: string) => {
    try {
      await deleteDoc(doc(db, path, replyId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${path}/${replyId}`);
    }
  };

  return (
    <div className="pt-3 border-t border-[#e4dfd6]/70 dark:border-[#2a2f2b] space-y-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 text-xs text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] cursor-pointer"
      >
        <MessageCircle className="w-3.5 h-3.5" />
        <span>
          {open
            ? `Ẩn phản hồi (${replies.length})`
            : "Gửi lời chia sẻ / phản hồi nhẹ"}
        </span>
      </button>

      {open && (
        <div className="space-y-3 pl-3 border-l border-[#e4dfd6] dark:border-[#2a2f2b]">
          {replies.length === 0 ? (
            <p className="text-xs text-[#868178]">
              Chưa có phản hồi nào. Một lời động viên ngắn cũng rất ấm áp.
            </p>
          ) : (
            <div className="space-y-2.5">
              {replies.map((r) => {
                const canDel = r.authorId === uid || groupOwnerId === uid;
                return (
                  <div
                    key={r.id}
                    className="p-3 rounded-lg bg-[#faf8f4] dark:bg-[#161816] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[#5c5952] dark:text-[#9c9890]">
                      <span>
                        <strong className="font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                          {r.authorLabel}
                        </strong>{" "}
                        · {formatViTime(r.date)}
                      </span>
                      {canDel && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(r.id)}
                          aria-label="Xóa phản hồi"
                          className="text-[#868178] hover:text-[#8b4531] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <p className="text-[#1e1d1a] dark:text-[#ece8e1] leading-relaxed whitespace-pre-wrap">
                      {r.content}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={800}
              placeholder="Viết vài lời hiền hòa..."
              className="flex-1 min-h-[36px] px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-xs text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
            />
            <button
              type="submit"
              disabled={!draft.trim() || sending}
              aria-label="Gửi phản hồi"
              className="px-3 min-h-[36px] rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
