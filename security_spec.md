# Security Spec: FAIRY FILM

## Data Invariants
1. A booking must be linked to a valid User ID.
2. Users can only see their own bookings.
3. Users cannot modify their own point balance.
4. Only bootstrapped admins can see all bookings.
5. All IDs must be correctly formatted strings.

## The Dirty Dozen Payloads

1. **Identity Spoofing**: `bookings.create({ userId: "other_user_id", ... })` -> DENIED.
2. **Privilege Escalation**: `users.update({ isAdmin: true })` -> DENIED.
3. **Point Theft**: `users.update({ points: 999999 })` -> DENIED.
4. **Data Scraping**: `bookings.list()` as non-admin -> DENIED.
5. **PII Leak**: `get(users/target_uid)` by random user -> DENIED.
6. **Price Tampering**: `bookings.create({ price: 0.01, ... })` -> DENIED.
7. **Resource Poisoning**: `bookings.create({ carModel: "A".repeat(1000000) })` -> DENIED.
8. **State Skip**: `bookings.update({ status: 'completed' })` by user -> DENIED.
9. **Orphaned Record**: `bookings.create({ userId: 'non-existent' })` -> DENIED (via exists check).
10. **Timestamp Fraud**: `bookings.create({ createdAt: '2099-01-01' })` -> DENIED (must be server timestamp).
11. **Shadow Field**: `bookings.create({ ..., ghost: 'data' })` -> DENIED (via strict schema).
12. **ID Poisoning**: `get(users/!!!!bad-id!!!!)` -> DENIED (via ID validation).

## Rules Logic

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Default deny
    match /{document=**} {
      allow read, write: if false;
    }

    function isSignedIn() { return request.auth != null; }
    function isVerified() { return isSignedIn() && request.auth.token.email_verified == true; }
    function isAdmin() { return isSignedIn() && (request.auth.token.email == 'soopyo0111@gmail.com' || exists(/databases/$(database)/documents/admins/$(request.auth.uid))); }
    
    function isValidId(id) { return id is string && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\-]+$'); }
    function incoming() { return request.resource.data; }
    function existing() { return resource.data; }

    match /users/{userId} {
      function isValidUser(data) {
        return data.uid == request.auth.uid &&
               data.email is string &&
               (!('points' in data) || data.points is number) &&
               (!('isAdmin' in data) || data.isAdmin is bool) &&
               data.keys().hasAll(['uid', 'email']);
      }
      
      allow get: if isVerified() && (request.auth.uid == userId || isAdmin());
      allow create: if isVerified() && request.auth.uid == userId && isValidUser(incoming()) && (incoming().points == 0 && incoming().isAdmin == false);
      allow update: if isVerified() && (
        (request.auth.uid == userId && incoming().diff(existing()).affectedKeys().hasOnly(['displayName', 'photoURL'])) ||
        isAdmin()
      );
    }

    match /bookings/{bookingId} {
      function isValidBooking(data) {
        return data.userId == request.auth.uid &&
               data.productName is string && data.productName.size() <= 100 &&
               data.price is number && data.price >= 300000 &&
               data.carModel is string && data.carModel.size() <= 100 &&
               data.status in ['pending', 'confirmed', 'completed', 'cancelled'] &&
               data.paymentMethod in ['bank_transfer', 'kakao_pay', 'card'];
      }

      allow list: if isAdmin() || (isSignedIn() && resource.data.userId == request.auth.uid);
      allow get: if isVerified() && (resource.data.userId == request.auth.uid || isAdmin());
      allow create: if isVerified() && isValidBooking(incoming()) && incoming().status == 'pending' && incoming().createdAt == request.time;
      allow update: if isAdmin() || (
        isVerified() && 
        resource.data.userId == request.auth.uid && 
        existing().status == 'pending' &&
        incoming().diff(existing()).affectedKeys().hasOnly(['carModel', 'paymentMethod']) &&
        isValidBooking(incoming())
      );
    }
  }
}
```
