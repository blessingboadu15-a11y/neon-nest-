# Neon Nest — Firestore Security Specification

## 1. Data Invariants
1. A private `users/{userId}` document (containing email PII) may only be read, created, updated, or deleted by the authenticated owner whose `request.auth.uid == userId`.
2. Public ranking documents in `leaderboard/{userId}` contain zero PII (never email, phone, or credentials) and are only readable/listable by others when `resource.data.isPublic == true`.
3. Every subcollection document under `users/{userId}` (`assessments`, `battles`, `labDrafts`) requires `isOwner(userId)` and `data.userId == request.auth.uid`.
4. `assessments/{assessmentId}` and `battles/{battleId}` are immutable once written (no `update` allowed) so historical scores cannot be tampered with retroactively.
5. `battleSubmissions/{submissionId}` contains no PII, is listable only where `resource.data.isPublic == true`, and can only be created or deleted by its owner.
6. Every document enforces strict `hasAll` + `hasOnly` keys, exact types, numeric bounds, array size caps, regex ID validation, and server timestamps (`request.time`).

## 2. Dirty Dozen Adversarial Payloads (all must return PERMISSION_DENIED)
1. **Identity Spoofing on Profile Create**: Writing `/users/alice` with `{ userId: "bob", ... }` as Alice.
2. **PII Leak Attempt**: Bob calling `get(/users/alice)` or `list(/users)`.
3. **Shadow Field Injection**: Updating `/users/alice` with an extra `isAdmin: true` field.
4. **Private Leaderboard Scraping**: Listing `/leaderboard` without `where('isPublic', '==', true)` or reading Bob's doc with `isPublic: false`.
5. **Email Injection into Leaderboard**: Writing `/leaderboard/alice` including an `email` property.
6. **Timestamp Forgery**: Creating `/users/alice/assessments/a1` with a client-supplied past `createdAt`.
7. **ID Poisoning**: Creating `/users/alice/labDrafts/../../hack` or a 300-character document ID.
8. **Score Tampering (Immutability Bypass)**: Calling `update` on `/users/alice/assessments/a1` to raise `score`.
9. **Resource Exhaustion (Huge Code Draft)**: Creating `/users/alice/labDrafts/ex1` with a 50,000-character `code` string.
10. **Array Overflow**: Updating `/users/alice` with `completedLessons` containing 500 elements.
11. **XP Manipulation Beyond Bounds**: Setting `xp: 999999999` or negative `xp: -50`.
12. **Unverified Write**: Sending any write with `request.auth.token.email_verified == false`.

## 3. Red Team Audit Summary
- Global catch-all default deny sits at the top of `/databases/{database}/documents`.
- All `list` operations check `resource.data` explicitly (`resource.data.isPublic == true` for public rankings/standings, `isOwner(userId)` for user subcollections).
- Every `update` block begins with `isValid[Entity](incoming())` and strictly gates `affectedKeys().hasOnly(...)`.
- No `incoming()` / `request.resource` is referenced inside `read` or `delete`.
- Evaluation order checks auth first, static validation second, and never performs unnecessary DB reads in `allow list`.
