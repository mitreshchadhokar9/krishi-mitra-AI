# Krishi Mitra AI — Security Specification

## Data Invariants
1. A `farmers/{farmerId}` document contains PII (`email`, `mobileNumber`, GPS coordinates) and is strictly readable and writable only when `request.auth.uid == farmerId` and `email_verified == true`.
2. Every `farms`, `soil_reports`, `seed_inspections`, `farm_tasks`, `farm_reminders`, `sms_delivery_logs`, `ai_advisories`, `saved_schemes`, and `market_prices` document must bind `farmerId == request.auth.uid` on create and keep `farmerId` and `createdAt`/`fetchedAt` immutable on update.
3. Relational child documents (`soil_reports`, `farm_tasks`, `farm_reminders`, `farmer_student_requests`, `soil_testing_requests`) referencing `farmId` must prove that the parent farm exists and belongs to `request.auth.uid` via `get()`.
4. All string inputs enforce strict `.size()` upper bounds, all arrays (`crops`, `recommendations`, `areasOfInterest`, `services`, `micronutrients`) are bounded `<= 10`, and all timestamps must match `request.time`.
5. No client-side writes are permitted to `government_schemes` or `admins`, and `sms_delivery_logs` records are immutable once written (`allow update: if false`).
6. Directory profiles (`student_profiles`, `lab_profiles`, `expert_profiles`) store searchable non-PII attributes only, always initialize with `verificationStatus == 'Pending'` on create, and forbid non-admin owners from self-approving `'Verified'` status.
7. Verification credentials and private contact PII (`email`, `mobileNumber`, `documentUrl`) live in `verification_submissions/{submissionId}` and are strictly readable only by the submitting owner (`userId == request.auth.uid`) or verified admin (`isAdmin()`).
8. `lab_reports` can only be created by the verified laboratory owner (`isVerifiedLab(labId) && labOwnerId == request.auth.uid`) referencing an authentic `soil_testing_requests` document owned by the target farmer (`farmerId`, `farmId`, `labId`).
9. `student_connections`, `direct_messages`, and `user_notifications` are strictly participant/recipient-scoped and never readable by third parties.
10. `notification_preferences/{uid}` is strictly owner-only. `legal_consents/{consentId}` requires `age18Confirmed == true && termsAccepted == true && privacyAccepted == true` and is immutable once created. `privacy_requests/{requestId}` is readable/creatable only by the owning user (and admins).

## Dirty Dozen Payloads (Must Fail with PERMISSION_DENIED)
1. Unauthenticated read/write on `/farmers/{uid}` or `/verification_submissions/{subId}`
2. Cross-user `get` or `list` on `/farms`, `/farm_reminders`, `/user_notifications`, or `/direct_messages`
3. Creating a farm, reminder, or student connection with spoofed `farmerId`/`requesterId != request.auth.uid`
4. Creating a soil report, farm reminder, or soil testing request referencing another user's `farmId`
5. Self-setting `verificationStatus: 'Verified'` on `/student_profiles`, `/lab_profiles`, or `/expert_profiles` creation or update by non-admin user
6. Spoofing `labOwnerId` on `/soil_testing_requests` creation to hijack another laboratory's requests
7. Unverified or unauthorized user creating a `/lab_reports` document
8. Injecting a 10KB oversized string into `taskTitle`, `description`, `message`, or `body`
9. Invalid document ID path (`../admin` or >128 chars) on single-doc create
10. Unbounded array (>10 items) in `farms.crops`, `soil_reports.recommendations`, `student_profiles.areasOfInterest`, or `lab_profiles.services`
11. Client-supplied past/future `createdAt` timestamp not equal to `request.time`
12. Non-admin reading `/verification_submissions` belonging to another user or modifying `/admins/{uid}`
