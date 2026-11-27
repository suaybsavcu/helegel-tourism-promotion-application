# Security Specification (Phase 0)

## 1. Data Invariants
1. A `UserProfile` at `/users/{userId}` can only be read, created, or updated by the verified user whose `request.auth.uid == userId`, with `incoming().uid == userId` and no PII (`email`, `phone`, `address`).
2. A `FavoritePlace` at `/users/{userId}/favorites/{locationId}` belongs strictly to `{userId}` (`incoming().userId == userId`), requires valid path IDs (`isValidId(locationId)`), bounded strings, valid category enum, and server-verified `createdAt == request.time`.
3. A `TripItinerary` at `/users/{userId}/itineraries/{itineraryId}` belongs strictly to `{userId}` (`incoming().userId == userId`), restricts `days` to `1..5`, requires bounded `stops` array (`1..24`), and enforces immutable `createdAt` + `userId` + `id` across updates with `updatedAt == request.time`.
4. All collections enforce `request.auth != null && request.auth.token.email_verified == true`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated read on `/users/uid1/favorites/ulu-cami` -> PERMISSION_DENIED
2. Cross-user read on `/users/uid2/favorites/ulu-cami` as `uid1` -> PERMISSION_DENIED
3. Unverified email write on `/users/uid1` -> PERMISSION_DENIED
4. Identity spoofing (`userId: "uid2"` inside `/users/uid1/favorites/x`) -> PERMISSION_DENIED
5. Shadow field injection (`isAdmin: true` on `/users/uid1`) -> PERMISSION_DENIED
6. Oversized `placeName` (>120 chars) on favorite create -> PERMISSION_DENIED
7. Invalid `locationId` path containing `$` or spaces -> PERMISSION_DENIED
8. Client-forged `createdAt` timestamp (`"2020-01-01"`) -> PERMISSION_DENIED
9. Mutating `createdAt` during itinerary update -> PERMISSION_DENIED
10. Unbounded `stops` array (>24 items) on itinerary create -> PERMISSION_DENIED
11. Out-of-range `days` (e.g., `days: 99`) on itinerary -> PERMISSION_DENIED
12. Cross-user `list` query on `/users/uid2/itineraries` -> PERMISSION_DENIED
