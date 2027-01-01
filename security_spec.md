# Security Specification — Nazzel Platform

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every Firestore path is denied unless explicitly matched and permitted.
2. **Published Catalog (`/apps/{appId}`)**: Publicly readable (`get` and `list`) only when `isPublished == true` (with `isValidId(appId)` on `get`). All client writes remain forbidden (`false`).
3. **Seasonal Theme (`/settings/theme`)**:
   - Only the exact document ID `theme` is readable (`get`) by the public (`list` is denied).
   - Writes (`create`, `update`, `delete`) require: authenticated user (`request.auth != null`), verified admin identity (verified bootstrapped admin email `mahamedalshhat@gmail.com` with `email_verified == true` OR presence of `/admins/{request.auth.uid}`), valid `theme` document ID, and strict schema validation (`isValidThemeSettings`).
   - Exact allowed keys only: `season`, `primaryColor`, `accentColor`, `bannerText`, `bannerLink`, `bannerActive`, `logoText`.
   - `season` must be one of `default`, `ramadan`, `eid_fitr`, `eid_adha`, `newyear`.
   - `primaryColor` and `accentColor` must match strict hex format `^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$`.
   - `bannerLink` must be empty, start with `https://` / `http://`, or be an internal single-slash path (`^/[^/].*` or `/`).
4. **Admin Markers (`/admins/{adminId}`)**: Users may only `get` their own marker document. `list`, `create`, `update`, and `delete` are forbidden for all clients.
5. **User Profiles (`/users/{userId}`)**:
   - Strictly isolated PII: only the owning user (`request.auth.uid == userId`) can `get`. `list` and `delete` are forbidden.
   - `create` requires `request.auth.uid == userId`, allowed keys `['email', 'displayName', 'createdAt', 'isDeveloper', 'downloadsCount', 'uniqueAppsCount', 'downloadedAppIds', 'downloadHistory']`, `email == request.auth.token.email`, `createdAt == request.time`, and `isDeveloper` absent or `false`.
   - `update` allows only `displayName` and bounded download tracking fields (`downloadsCount` monotonic `>= existing`, `uniqueAppsCount`, `downloadedAppIds` max 200, `downloadHistory` max 100) while preserving `email`, `createdAt`, and admin-managed `isDeveloper` immutably. No writes to `/apps/{appId}` are ever permitted for download counting.
6. **Developer App Submissions (`/apps/{appId}` `create`)**:
   - Requires `users/{uid}.isDeveloper == true`, strict schema validation (`isValidDeveloperApp`), `ownerUid == request.auth.uid`, `isPublished == false`, `isFeatured == false`, and `downloadsCount == 0`. Public reads remain strictly restricted to `isPublished == true`.
7. **Support Chat (`/support_chats/{userId}` and `/messages/{messageId}`)**:
   - Chat `get` allowed for chat owner or verified admin; `list` restricted to admins.
   - Owner `create` enforces `unreadForAdmin == 1` and `lastMessageAt == request.time`; owner `update` allows only incrementing `unreadForAdmin` by 1 and updating `userName`, `lastMessage`, and `lastMessageAt`.
   - Messages `get`/`list` allowed for chat owner or verified admin; `create` enforces `senderId == request.auth.uid`, text length `1..1000`, and `createdAt == request.time`. `update` and `delete` are denied for everyone.

## 2. The "Dirty Dozen" Attack Payloads (All Must Be Denied)
1. Unauthenticated `update` on `/settings/theme` with `{ primaryColor: '#000000' }`.
2. Signed-in non-admin user `create` on `/settings/theme` with valid schema.
3. Email spoofing: signed-in user with `email: 'mahamedalshhat@gmail.com'` and `email_verified: false` writing `/settings/theme`.
4. Shadow field injection on `/settings/theme`: adding `{ isAdmin: true }` alongside valid keys.
5. Invalid `season` enum value: `{ season: 'halloween' }`.
6. CSS injection in `primaryColor`: `{ primaryColor: 'red; background:url(x)' }`.
7. Oversized hex string in `accentColor`: `{ accentColor: '#1234567' }`.
8. Malicious `bannerLink`: `{ bannerLink: 'javascript:alert(1)' }` or `'//evil.com'`.
9. Oversized `bannerText` (`> 240` chars) or oversized `logoText` (`> 60` chars) or empty `logoText`.
10. Wrong `settings` document ID write/read (e.g., `/settings/secrets` or `/settings/theme-copy`).
11. Self-promotion: signed-in user creating `/admins/{uid}`, setting `isDeveloper: true` inside `/users/{uid}`, or sending a message with another user's `senderId`.
12. Collection enumeration / cross-user PII read: `list` on `/settings`, `/admins`, or `/users`, `get` on another user's `/users/{otherUid}` or `/support_chats/{otherUid}`, editing/deleting any support message, or a non-developer creating `/apps/{appId}` (or a developer creating with `isPublished: true`).
