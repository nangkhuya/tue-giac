# Security Spec — Tuệ Giác Cloud Sync

## 1. Data Invariants
- Every document in `/users/{userId}` and its subcollections (`journal`, `quizAttempts`) belongs strictly to the authenticated user whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
- No user can read, list, create, update, or delete another user's preferences, journal entries, or quiz history.
- No PII (`email`, `phone`, `address`) is stored in Firestore.
- All document IDs (`userId`, `entryId`, `attemptId`) match `^[a-zA-Z0-9_\\-]+$` and are bounded to 128 chars.
- Every string and array field has strict explicit bounds.
- `ownerId` and `createdAt` are immutable after creation; `createdAt`/`updatedAt` must equal `request.time`.
- Shadow/extra fields are strictly blocked via `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/users/alice`.
2. Verified user `bob` reading `/users/alice`.
3. Verified user `alice` creating `/users/alice` with `ownerId: "bob"` (identity spoofing).
4. Verified user `alice` creating `/users/alice` with extra shadow field `isAdmin: true`.
5. Unverified email user (`email_verified: false`) writing to `/users/alice`.
6. Oversized `entryId` (> 128 chars) or illegal characters (`../admin`) in `/users/alice/journal/{entryId}`.
7. Journal entry with `content` > 8000 chars (Denial of Wallet payload).
8. Journal entry with client-forged `createdAt` timestamp != `request.time`.
9. Updating `/users/alice` to mutate `ownerId` or `createdAt` (immortal field tampering).
10. Updating `/users/alice` with `selectedLevel: "superadmin"` (invalid enum).
11. `completedSuttaIds` array exceeding 100 items or element 0 not a string.
12. `quizAttempts` creation with `correctCount: 999` > `totalCount: 5` or `totalCount: 0`.
