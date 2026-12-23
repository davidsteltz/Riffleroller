# Riffleroller Firestore Security Spec (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Identity Binding**: A `/users/{userId}` document may only be created, read, or updated by `request.auth.uid == userId`, with zero PII fields (`email`, `phone`, `address` prohibited).
2. **Confidential Hands Isolation**: Every `/rooms/{roomId}/seats/{seatId}` document is bound to `roomId` and `seat in ['south', 'west', 'north', 'east']`. A signed-in user may only `get` a seat document if `ownerUid == request.auth.uid`, or if `ownerUid == null` (bot seat) and the caller is the parent room's `hostUid`. `list` queries on `/seats` are denied.
3. **Room Lifecycle & Terminal State**: Closed rooms (`status == 'finished'`) cannot be mutated. Every room mutation must increment `version` by exactly `+1` and set `updatedAt == request.time`.
4. **Immutable Roots**: `uid`, `roomCode`, `gameType`, `roomId`, `seat`, and `createdAt` can never change after document creation.
5. **Private Parlor State Isolation**: `/users/{userId}/parlorState/{docId}` (`docId in ['preferences', 'notes', 'chapbook']`) is readable and writable strictly by `request.auth.uid == userId`, with `list` denied, bounded entry counts (`<= 50` notes, `<= 36` chapbook), and strict key allowlists.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Room Read**: `get /rooms/7K4NP` with `auth == null`.
2. **Profile Impersonation**: `create /users/alice` with `auth.uid == 'bob'` and `uid: 'alice'`.
3. **PII Injection on Profile**: `create /users/bob` with extra field `email: 'bob@example.com'` (shadow field blocked by `hasOnly`).
4. **Privilege Escalation / Ghost Field on Room**: `update /rooms/7K4NP` adding `isAdmin: true` or skipping `version` (`version: 99`).
5. **Client Timestamp Forgery**: `create /rooms/7K4NP` with `createdAt: Timestamp(2020-01-01)`.
6. **ID Poisoning**: `get /users/` + 200-char ID or invalid characters `../admin`.
7. **Peeking Opponent Hand**: `get /rooms/7K4NP/seats/north` by `west` player (`ownerUid == 'northUid'`).
8. **Host Peeking Human Hand**: `get /rooms/7K4NP/seats/west` by `hostUid` when `west` is occupied by human `'westUid'`.
9. **Seat Subcollection Scraping**: `list /rooms/7K4NP/seats` by any user.
10. **Out-of-Turn Play on Room**: Seated player in `west` mutating `publicState` while `publicState.turnSeat == 'east'`.
11. **Mutating Finished Room**: Updating `publicState` or `seats` when existing `status == 'finished'`.
12. **Unbounded Room List Scraping**: `list /rooms` without filtering to `visibility == 'open'` or `memberUids array-contains auth.uid`.
13. **Cross-User Parlor Notes/Prefs Peek**: `get /users/alice/parlorState/notes` or `list /users/alice/parlorState` by `auth.uid == 'bob'`.
