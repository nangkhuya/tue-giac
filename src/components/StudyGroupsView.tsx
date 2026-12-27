import { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import {
  BookOpen,
  Check,
  Cloud,
  Copy,
  LogOut,
  Pin,
  Plus,
  Send,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { SUTTA_LESSONS } from "../data/suttas";
import { SearchableSelect } from "./SearchableSelect";
import { GroupPostReplies } from "./GroupPostReplies";
import {
  db,
  handleFirestoreError,
  OperationType,
} from "../firebase";
import {
  GroupMember,
  GroupPost,
  JournalEntry,
  SuttaLesson,
  UserGroupMembership,
} from "../types/dharma";
import { formatViTime } from "../utils/storage";

interface StudyGroupsViewProps {
  uid: string | null;
  displayName: string | null;
  journalEntries: JournalEntry[];
  onSignIn: () => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
}

function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  const array = new Uint8Array(8);
  crypto.getRandomValues(array);
  for (let i = 0; i < array.length; i++) {
    code += chars[array[i] % chars.length];
  }
  return code;
}

function generateDocId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

export function StudyGroupsView({
  uid,
  displayName,
  journalEntries,
  onSignIn,
  onOpenLesson,
}: StudyGroupsViewProps) {
  const [memberships, setMemberships] = useState<UserGroupMembership[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const [groupInfo, setGroupInfo] = useState<{
    id: string;
    name: string;
    description: string;
    themeFocus?: string;
    pinnedLessonId?: string;
    inviteCode: string;
    ownerId: string;
  } | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [posts, setPosts] = useState<GroupPost[]>([]);

  const [panelMode, setPanelMode] = useState<"none" | "create" | "join">("none");
  const [copiedCode, setCopiedCode] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Create form
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newTheme, setNewTheme] = useState("");
  const [myLabel, setMyLabel] = useState(() =>
    (displayName || "").trim().slice(0, 60)
  );

  // Join form
  const [joinCode, setJoinCode] = useState("");
  const [joinLabel, setJoinLabel] = useState(() =>
    (displayName || "").trim().slice(0, 60)
  );

  // Post composer
  const [postKind, setPostKind] = useState<"note" | "quote" | "question">("note");
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postRef, setPostRef] = useState("");
  const [showSharePicker, setShowSharePicker] = useState(false);

  useEffect(() => {
    if (displayName && !myLabel) {
      setMyLabel(displayName.trim().slice(0, 60));
    }
    if (displayName && !joinLabel) {
      setJoinLabel(displayName.trim().slice(0, 60));
    }
  }, [displayName]);

  // Listen to user's joined circles
  useEffect(() => {
    if (!uid) {
      setMemberships([]);
      setSelectedGroupId(null);
      return;
    }

    setLoadingGroups(true);
    const path = `users/${uid}/myGroups`;
    const q = query(
      collection(db, path),
      orderBy("joinedAt", "desc"),
      limit(20)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: UserGroupMembership[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            groupId: typeof data.groupId === "string" ? data.groupId : d.id,
            groupName:
              typeof data.groupName === "string" ? data.groupName : "Nhóm học",
            inviteCode:
              typeof data.inviteCode === "string" ? data.inviteCode : "",
          };
        });
        setMemberships(list);
        setLoadingGroups(false);
        setSelectedGroupId((cur) => {
          if (cur && list.some((m) => m.groupId === cur)) return cur;
          return list[0]?.groupId ?? null;
        });
      },
      (err) => {
        setLoadingGroups(false);
        setErrorMsg("Chưa tải được danh sách nhóm học lúc này.");
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );

    return unsub;
  }, [uid]);

  // Listen to active circle details, members, and posts
  useEffect(() => {
    if (!uid || !selectedGroupId) {
      setGroupInfo(null);
      setMembers([]);
      setPosts([]);
      return;
    }

    const groupRef = doc(db, "studyGroups", selectedGroupId);
    const membersPath = `studyGroups/${selectedGroupId}/members`;
    const postsPath = `studyGroups/${selectedGroupId}/posts`;

    const unsubGroup = onSnapshot(
      groupRef,
      (snap) => {
        if (!snap.exists()) {
          setGroupInfo(null);
          return;
        }
        const d = snap.data();
        setGroupInfo({
          id: snap.id,
          name: typeof d.name === "string" ? d.name : "Nhóm học",
          description: typeof d.description === "string" ? d.description : "",
          themeFocus:
            typeof d.themeFocus === "string" && d.themeFocus
              ? d.themeFocus
              : undefined,
          pinnedLessonId:
            typeof d.pinnedLessonId === "string" && d.pinnedLessonId
              ? d.pinnedLessonId
              : undefined,
          inviteCode: typeof d.inviteCode === "string" ? d.inviteCode : "",
          ownerId: typeof d.ownerId === "string" ? d.ownerId : "",
        });
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, `studyGroups/${selectedGroupId}`);
      }
    );

    const unsubMembers = onSnapshot(
      query(collection(db, membersPath), limit(50)),
      (snap) => {
        const list: GroupMember[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            uid: typeof data.uid === "string" ? data.uid : d.id,
            displayLabel:
              typeof data.displayLabel === "string"
                ? data.displayLabel
                : "Bạn đồng tu",
            role: data.role === "owner" ? "owner" : "member",
          };
        });
        setMembers(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, membersPath);
      }
    );

    const unsubPosts = onSnapshot(
      query(
        collection(db, postsPath),
        orderBy("createdAt", "desc"),
        limit(50)
      ),
      (snap) => {
        const list: GroupPost[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            authorId: typeof data.authorId === "string" ? data.authorId : "",
            authorLabel:
              typeof data.authorLabel === "string"
                ? data.authorLabel
                : "Bạn đồng tu",
            kind:
              data.kind === "quote" || data.kind === "question"
                ? data.kind
                : "note",
            title: typeof data.title === "string" ? data.title : "Chia sẻ",
            content: typeof data.content === "string" ? data.content : "",
            refCode:
              typeof data.refCode === "string" && data.refCode
                ? data.refCode
                : undefined,
            date:
              typeof data.date === "string"
                ? data.date
                : new Date().toISOString(),
          };
        });
        setPosts(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, postsPath);
      }
    );

    return () => {
      unsubGroup();
      unsubMembers();
      unsubPosts();
    };
  }, [uid, selectedGroupId]);

  const showTempFeedback = (msg: string) => {
    setFeedback(msg);
    setErrorMsg(null);
    window.setTimeout(() => setFeedback(null), 3500);
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid) return;
    const trimmedName = newName.trim().slice(0, 100);
    const trimmedLabel = (myLabel.trim() || "Bạn đồng tu").slice(0, 60);
    if (trimmedName.length < 2) {
      setErrorMsg("Tên nhóm cần ít nhất 2 ký tự.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const groupId = generateDocId("grp");
      const inviteCode = generateInviteCode();
      const batch = writeBatch(db);

      const groupData: Record<string, unknown> = {
        ownerId: uid,
        name: trimmedName,
        description: newDesc.trim().slice(0, 400),
        inviteCode,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (newTheme.trim()) {
        groupData.themeFocus = newTheme.trim().slice(0, 80);
      }

      batch.set(doc(db, "studyGroups", groupId), groupData);
      batch.set(doc(db, "studyGroups", groupId, "members", uid), {
        uid,
        displayLabel: trimmedLabel,
        role: "owner",
        joinedAt: serverTimestamp(),
      });
      batch.set(doc(db, "groupInvites", inviteCode), {
        groupId,
        groupName: trimmedName,
        ownerId: uid,
        createdAt: serverTimestamp(),
      });
      batch.set(doc(db, "users", uid, "myGroups", groupId), {
        ownerId: uid,
        groupId,
        groupName: trimmedName,
        inviteCode,
        joinedAt: serverTimestamp(),
      });

      await batch.commit();
      setSelectedGroupId(groupId);
      setNewName("");
      setNewDesc("");
      setNewTheme("");
      setPanelMode("none");
      showTempFeedback(`Đã tạo nhóm “${trimmedName}”. Mã mời: ${inviteCode}`);
    } catch (err) {
      setErrorMsg("Chưa tạo được nhóm học lúc này. Bạn vui lòng thử lại.");
      handleFirestoreError(err, OperationType.WRITE, "studyGroups");
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid) return;
    const code = joinCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    const trimmedLabel = (joinLabel.trim() || "Bạn đồng tu").slice(0, 60);
    if (code.length < 6 || code.length > 12) {
      setErrorMsg("Mã mời gồm 6–12 ký tự chữ hoa và số.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const inviteSnap = await getDoc(doc(db, "groupInvites", code));
      if (!inviteSnap.exists()) {
        setErrorMsg("Không tìm thấy nhóm với mã mời này.");
        return;
      }
      const inv = inviteSnap.data();
      const groupId = typeof inv.groupId === "string" ? inv.groupId : "";
      const groupName =
        typeof inv.groupName === "string" ? inv.groupName : "Nhóm học";
      if (!groupId) {
        setErrorMsg("Thông tin mã mời chưa hợp lệ.");
        return;
      }

      if (memberships.some((m) => m.groupId === groupId)) {
        setSelectedGroupId(groupId);
        setPanelMode("none");
        setJoinCode("");
        showTempFeedback(`Bạn đã ở trong nhóm “${groupName}”.`);
        return;
      }

      const batch = writeBatch(db);
      batch.set(doc(db, "studyGroups", groupId, "members", uid), {
        uid,
        displayLabel: trimmedLabel,
        role: "member",
        joinedAt: serverTimestamp(),
      });
      batch.set(doc(db, "users", uid, "myGroups", groupId), {
        ownerId: uid,
        groupId,
        groupName: groupName.slice(0, 100),
        inviteCode: code,
        joinedAt: serverTimestamp(),
      });

      await batch.commit();
      setSelectedGroupId(groupId);
      setJoinCode("");
      setPanelMode("none");
      showTempFeedback(`Đã tham gia nhóm “${groupName}”.`);
    } catch (err) {
      setErrorMsg("Chưa tham gia được nhóm lúc này. Bạn kiểm tra mã mời nhé.");
      handleFirestoreError(err, OperationType.WRITE, `groupInvites/${code}`);
    } finally {
      setSubmitting(false);
    }
  };

  const myCurrentMember = members.find((m) => m.uid === uid);
  const myAuthorLabel = (
    myCurrentMember?.displayLabel ||
    displayName ||
    "Bạn đồng tu"
  ).slice(0, 60);

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !selectedGroupId) return;
    const trimmedTitle = postTitle.trim().slice(0, 160);
    const trimmedContent = postContent.trim().slice(0, 2000);
    if (!trimmedTitle || !trimmedContent) {
      setErrorMsg("Vui lòng nhập tiêu đề và nội dung muốn chia sẻ.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const postId = generateDocId("post");
      const postData: Record<string, unknown> = {
        authorId: uid,
        authorLabel: myAuthorLabel,
        kind: postKind,
        title: trimmedTitle,
        content: trimmedContent,
        date: new Date().toISOString(),
        createdAt: serverTimestamp(),
      };
      if (postRef.trim()) {
        postData.refCode = postRef.trim().slice(0, 40);
      }
      const batch = writeBatch(db);
      batch.set(doc(db, "studyGroups", selectedGroupId, "posts", postId), postData);
      await batch.commit();

      setPostTitle("");
      setPostContent("");
      setPostRef("");
      showTempFeedback("Đã chia sẻ nhẹ nhàng cùng nhóm.");
    } catch (err) {
      setErrorMsg("Chưa gửi được bài chia sẻ. Bạn thử lại nhé.");
      handleFirestoreError(
        err,
        OperationType.CREATE,
        `studyGroups/${selectedGroupId}/posts`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillFromJournal = (entry: JournalEntry) => {
    setPostKind(entry.type === "quote" ? "quote" : "note");
    setPostTitle(entry.title.slice(0, 160));
    setPostContent(entry.content.slice(0, 2000));
    setPostRef(entry.refCode || "");
    setShowSharePicker(false);
  };

  const handleDeletePost = async (postId: string) => {
    if (!selectedGroupId) return;
    try {
      await deleteDoc(doc(db, "studyGroups", selectedGroupId, "posts", postId));
      showTempFeedback("Đã gỡ bài chia sẻ.");
    } catch (err) {
      setErrorMsg("Không thể gỡ bài này.");
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `studyGroups/${selectedGroupId}/posts/${postId}`
      );
    }
  };

  const handleLeaveGroup = async () => {
    if (!uid || !selectedGroupId || !groupInfo) return;
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, "studyGroups", selectedGroupId, "members", uid));
      batch.delete(doc(db, "users", uid, "myGroups", selectedGroupId));
      if (groupInfo.ownerId === uid && groupInfo.inviteCode && members.length <= 1) {
        batch.delete(doc(db, "groupInvites", groupInfo.inviteCode));
        batch.delete(doc(db, "studyGroups", selectedGroupId));
      }
      await batch.commit();
      setSelectedGroupId(null);
      showTempFeedback("Đã rời nhóm học.");
    } catch (err) {
      setErrorMsg("Chưa thể rời nhóm lúc này.");
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `studyGroups/${selectedGroupId}/members/${uid}`
      );
    }
  };

  const handleCopyInvite = async () => {
    if (!groupInfo?.inviteCode) return;
    try {
      await navigator.clipboard.writeText(groupInfo.inviteCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      showTempFeedback(`Mã mời: ${groupInfo.inviteCode}`);
    }
  };

  const handlePinLesson = async (lessonId: string) => {
    if (!selectedGroupId || !groupInfo || groupInfo.ownerId !== uid) return;
    try {
      await updateDoc(doc(db, "studyGroups", selectedGroupId), {
        pinnedLessonId: lessonId,
        updatedAt: serverTimestamp(),
      });
      showTempFeedback("Đã cập nhật bài kinh gợi ý của tuần.");
    } catch (err) {
      setErrorMsg("Chưa ghim được bài kinh gợi ý.");
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `studyGroups/${selectedGroupId}`
      );
    }
  };

  if (!uid) {
    return (
      <section className="p-8 sm:p-12 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-center space-y-5">
        <Users className="w-8 h-8 mx-auto text-[#1f4a3c] dark:text-[#89bda8]" />
        <div className="space-y-2 max-w-[50ch] mx-auto">
          <h2 className="font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
            Nhóm học chung riêng tư
          </h2>
          <p className="text-sm leading-relaxed text-[#5c5952] dark:text-[#a8a49c]">
            Lập nhóm nhỏ cùng gia đình hoặc bạn đồng tu bằng mã mời kín, chia sẻ ghi chép và câu kinh tâm đắc nhẹ nhàng.
          </p>
        </div>
        <button
          type="button"
          onClick={onSignIn}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-sm font-medium transition-colors cursor-pointer"
        >
          <Cloud className="w-4 h-4" />
          <span>Đăng nhập Google để tham gia</span>
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top actions bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#5c5952] dark:text-[#a8a49c] max-w-[58ch]">
          Nhóm học dùng mã mời riêng tư và chỉ hiển thị tên gọi do bạn chọn (không hiện email).
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setPanelMode((m) => (m === "join" ? "none" : "join"))
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Nhập mã mời</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setPanelMode((m) => (m === "create" ? "none" : "create"))
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-xs font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tạo nhóm nhỏ</span>
          </button>
        </div>
      </div>

      {feedback && (
        <p className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
          {feedback}
        </p>
      )}
      {errorMsg && (
        <p role="alert" className="text-xs font-medium text-[#8b4531] dark:text-[#d88f7a]">
          {errorMsg}
        </p>
      )}

      {/* Create group drawer */}
      {panelMode === "create" && (
        <form
          onSubmit={handleCreateGroup}
          className="p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-4"
        >
          <h3 className="font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
            Lập một nhóm học chung mới
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              maxLength={100}
              required
              placeholder="Tên nhóm (vd: Góc trà đọc kinh tối)"
              className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
            />
            <input
              type="text"
              value={myLabel}
              onChange={(e) => setMyLabel(e.target.value)}
              maxLength={60}
              placeholder="Tên gọi của bạn trong nhóm"
              className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
            />
          </div>
          <input
            type="text"
            value={newTheme}
            onChange={(e) => setNewTheme(e.target.value)}
            maxLength={80}
            placeholder="Chủ đề đọc chung (vd: Bớt lo âu, Kinh Pháp Cú...)"
            className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
          />
          <textarea
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            maxLength={400}
            rows={2}
            placeholder="Vài dòng giới thiệu ngắn (không bắt buộc)..."
            className="w-full p-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setPanelMode("none")}
              className="px-3.5 py-2 text-xs text-[#5c5952] dark:text-[#9c9890] cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Đang tạo..." : "Tạo nhóm & nhận mã mời"}
            </button>
          </div>
        </form>
      )}

      {/* Join group drawer */}
      {panelMode === "join" && (
        <form
          onSubmit={handleJoinGroup}
          className="p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-4"
        >
          <h3 className="font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
            Tham gia nhóm bằng mã mời
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              maxLength={12}
              required
              placeholder="Mã mời (vd: AB3D8K2M)"
              className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm font-mono uppercase tracking-wider text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
            />
            <input
              type="text"
              value={joinLabel}
              onChange={(e) => setJoinLabel(e.target.value)}
              maxLength={60}
              placeholder="Tên gọi của bạn trong nhóm"
              className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setPanelMode("none")}
              className="px-3.5 py-2 text-xs text-[#5c5952] dark:text-[#9c9890] cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Đang tìm..." : "Vào nhóm"}
            </button>
          </div>
        </form>
      )}

      {/* Groups List & Active Feed */}
      {loadingGroups ? (
        <p className="text-sm text-[#5c5952] dark:text-[#a8a49c] py-8 text-center">
          Đang tải nhóm học...
        </p>
      ) : memberships.length === 0 ? (
        <div className="py-12 px-6 text-center border border-dashed border-[#d8d1c5] dark:border-[#323833] rounded-xl text-sm text-[#5c5952] dark:text-[#a8a49c] space-y-2">
          <p>Bạn chưa tham gia nhóm học nào.</p>
          <p className="text-xs">
            Tạo một nhóm nhỏ để mời bạn bè, hoặc nhập mã mời người thân vừa gửi.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar circle list */}
          <aside className="lg:col-span-4 space-y-2">
            <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] pb-1">
              Nhóm của bạn ({memberships.length})
            </p>
            <div
              className={`space-y-2 ${
                memberships.length > 5
                  ? "max-h-[420px] overflow-y-auto overscroll-contain scroll-thin pr-1"
                  : ""
              }`}
            >
              {memberships.map((m) => {
                const active = m.groupId === selectedGroupId;
                return (
                  <button
                    key={m.groupId}
                    type="button"
                    onClick={() => setSelectedGroupId(m.groupId)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#f4f7f5] dark:bg-[#1a221e] border-[#1f4a3c] dark:border-[#78ad98]"
                        : "bg-white dark:bg-[#1b1f1c] border-[#e4dfd6] dark:border-[#2a2f2b] hover:border-[#b8b1a4]"
                    }`}
                  >
                    <p className="font-serif text-base font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                      {m.groupName}
                    </p>
                    <p className="text-xs font-mono text-[#5c5952] dark:text-[#9c9890] mt-0.5">
                      Mã: {m.inviteCode}
                    </p>
                  </button>
                );
              })}
            </div>
            {memberships.length > 5 && (
              <p className="text-[11px] text-[#868178] pt-1">
                {memberships.length} nhóm · cuộn để xem thêm
              </p>
            )}
          </aside>

          {/* Main circle space */}
          <div className="lg:col-span-8 space-y-6">
            {groupInfo && (
              <>
                <div className="p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#f2efe9] dark:bg-[#1f2320] space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                        {groupInfo.name}
                      </h3>
                      {groupInfo.themeFocus && (
                        <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                          Chủ đề: {groupInfo.themeFocus}
                        </p>
                      )}
                      {groupInfo.description && (
                        <p className="text-sm text-[#5c5952] dark:text-[#a8a49c]">
                          {groupInfo.description}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleCopyInvite()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d6ded8] dark:border-[#324039] bg-white dark:bg-[#161816] text-xs font-mono font-medium text-[#1f4a3c] dark:text-[#89bda8] cursor-pointer"
                    >
                      {copiedCode ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedCode ? "Đã chép" : groupInfo.inviteCode}</span>
                    </button>
                  </div>

                  <div className="pt-2 border-t border-[#e4dfd6] dark:border-[#2a2f2b] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5c5952] dark:text-[#9c9890]">
                    <span>
                      Thành viên ({members.length}):{" "}
                      {members.map((m) => m.displayLabel).join(" · ")}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleLeaveGroup()}
                      className="inline-flex items-center gap-1 hover:text-[#8b4531] dark:hover:text-[#d88f7a] cursor-pointer"
                    >
                      <LogOut className="w-3 h-3" />
                      <span>
                        {groupInfo.ownerId === uid && members.length <= 1
                          ? "Đóng nhóm"
                          : "Rời nhóm"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Pinned weekly suggested reading */}
                <div className="p-4 sm:p-5 rounded-xl border border-[#1f4a3c]/20 dark:border-[#78ad98]/30 bg-[#f4f7f5] dark:bg-[#1a221e] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                      <Pin className="w-3.5 h-3.5" />
                      <span>Bài kinh gợi ý cùng đọc tuần này</span>
                    </p>
                    {groupInfo.ownerId === uid && (
                      <SearchableSelect
                        ariaLabel="Chọn bài kinh ghim cho tuần"
                        value={groupInfo.pinnedLessonId || ""}
                        onChange={(val) => void handlePinLesson(val)}
                        clearValue=""
                        placeholder="Gõ để chọn bài ghim..."
                        showSearchIcon
                        size="xs"
                        className="w-full sm:w-64"
                        options={SUTTA_LESSONS.map((l) => ({
                          value: l.id,
                          label: l.title,
                          badge: l.refCode,
                          searchText: l.themeName,
                        }))}
                      />
                    )}
                  </div>
                  {(() => {
                    const pinned = groupInfo.pinnedLessonId
                      ? SUTTA_LESSONS.find(
                          (l) => l.id === groupInfo.pinnedLessonId
                        )
                      : undefined;
                    return pinned ? (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <p className="font-serif text-base font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                            {pinned.title}
                          </p>
                          <p className="text-xs text-[#5c5952] dark:text-[#a8a49c]">
                            <span className="font-mono">{pinned.refCode}</span> ·{" "}
                            {pinned.durationMinutes} phút đọc
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenLesson(pinned)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Đọc cùng nhóm</span>
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-[#5c5952] dark:text-[#a8a49c]">
                        {groupInfo.ownerId === uid
                          ? "Hãy chọn một bài kinh ngắn phía trên để cả nhóm cùng đọc thong thả tuần này."
                          : "Người lập nhóm chưa ghim bài đọc gợi ý cho tuần này."}
                      </p>
                    );
                  })()}
                </div>

                {/* Gentle post composer */}
                <form
                  onSubmit={handlePublishPost}
                  className="p-5 sm:p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] max-w-full overflow-x-auto no-scrollbar">
                      {(
                        [
                          ["note", "Cảm nhận"],
                          ["quote", "Câu kinh hay"],
                          ["question", "Câu hỏi nhẹ"],
                        ] as const
                      ).map(([k, lbl]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setPostKind(k)}
                          className={`px-2.5 sm:px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            postKind === k
                              ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                              : "text-[#5c5952] dark:text-[#a8a49c]"
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>

                    {journalEntries.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowSharePicker((s) => !s)}
                        className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 cursor-pointer"
                      >
                        Chọn nhanh từ Sổ cá nhân
                      </button>
                    )}
                  </div>

                  {showSharePicker && (
                    <div className="p-3 rounded-lg bg-[#f4f7f5] dark:bg-[#1a221e] border border-[#dce6df] dark:border-[#2c3a32] space-y-1.5 max-h-48 overflow-y-auto">
                      <p className="text-[11px] font-medium text-[#5c5952] dark:text-[#9c9890]">
                        Chạm một ghi chép để điền vào khung chia sẻ:
                      </p>
                      {journalEntries.slice(0, 8).map((entry) => (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => handleFillFromJournal(entry)}
                          className="w-full text-left px-2.5 py-2 rounded hover:bg-white dark:hover:bg-[#161816] text-xs text-[#1e1d1a] dark:text-[#ece8e1] cursor-pointer"
                        >
                          <span className="font-medium">{entry.title}</span>
                          {entry.refCode && (
                            <span className="ml-2 font-mono text-[11px] text-[#8a6a33]">
                              {entry.refCode}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={postTitle}
                      onChange={(e) => setPostTitle(e.target.value)}
                      maxLength={160}
                      placeholder="Tiêu đề ngắn..."
                      className="sm:col-span-2 w-full min-h-[40px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                    />
                    <input
                      type="text"
                      value={postRef}
                      onChange={(e) => setPostRef(e.target.value)}
                      maxLength={40}
                      placeholder="Mã kinh (nếu có)"
                      className="w-full min-h-[40px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm font-mono text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                    />
                  </div>
                  <textarea
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    maxLength={2000}
                    rows={3}
                    placeholder="Chia sẻ điều bạn tâm đắc, câu hỏi hoặc trải nghiệm nhỏ..."
                    className="w-full p-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={submitting || !postTitle.trim() || !postContent.trim()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-xs font-medium disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Chia sẻ cùng nhóm</span>
                    </button>
                  </div>
                </form>

                {/* Shared feed */}
                <div className="space-y-4">
                  {posts.length === 0 ? (
                    <div className="py-10 text-center border border-dashed border-[#d8d1c5] dark:border-[#323833] rounded-xl text-sm text-[#5c5952] dark:text-[#a8a49c]">
                      Nhóm chưa có bài chia sẻ nào. Hãy gửi dòng mở đầu nhẹ nhàng nhé.
                    </div>
                  ) : (
                    posts.map((post) => {
                      const canDelete =
                        post.authorId === uid || groupInfo.ownerId === uid;
                      const kindText =
                        post.kind === "quote"
                          ? "Câu kinh hay"
                          : post.kind === "question"
                          ? "Câu hỏi nhẹ"
                          : "Cảm nhận";
                      return (
                        <article
                          key={post.id}
                          className="p-5 sm:p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5c5952] dark:text-[#9c9890]">
                                <span className="font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                                  {post.authorLabel}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#8a6a33] dark:text-[#c9a96e]">
                                  {kindText}
                                </span>
                                {post.refCode && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono">{post.refCode}</span>
                                  </>
                                )}
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {formatViTime(post.date)}
                                </span>
                              </div>
                              <h4 className="font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                                {post.title}
                              </h4>
                            </div>
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => void handleDeletePost(post.id)}
                                aria-label="Gỡ bài chia sẻ"
                                className="p-1.5 rounded-lg text-[#868178] hover:text-[#8b4531] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <p
                            className={`text-sm leading-relaxed whitespace-pre-wrap ${
                              post.kind === "quote"
                                ? "font-serif italic text-[#1e1d1a] dark:text-[#f0ece4]"
                                : "text-[#2b2926] dark:text-[#d6d1c9]"
                            }`}
                          >
                            {post.kind === "quote" ? `“${post.content}”` : post.content}
                          </p>

                          {selectedGroupId && (
                            <GroupPostReplies
                              groupId={selectedGroupId}
                              postId={post.id}
                              uid={uid}
                              groupOwnerId={groupInfo.ownerId}
                              authorLabel={myAuthorLabel}
                            />
                          )}
                        </article>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
