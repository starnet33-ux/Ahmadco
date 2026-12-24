# Security Specification — Ahmedou Renewable Energy RBAC

## 1. Data Invariants
1. Only `a77108520@gmail.com` with `request.auth.token.email_verified == true` holds `Super Admin` privileges.
2. No user can create a `super_admin` account or modify their own `roleId`, `customPermissions`, `deniedPermissions`, `status`, or `email`.
3. The `super_admin` role document (`isProtected: true`) and the Super Admin user profile cannot be deleted, disabled, or downgraded.
4. Self-registration is forbidden: a non-Super-Admin user can create `/users/{uid}` ONLY when a matching `pending` invitation exists for their verified email, and role/permissions must match the invitation exactly (and cannot be `super_admin`).
5. `auditLogs` are strictly append-only (no `update` or `delete` allowed from any client).
6. Personally Identifiable Information (`email`, `phone`) in `users` is never publicly readable or listable by non-owners / non-Super-Admins.
7. All creation/update timestamps (`createdAt`, `updatedAt`, `timestamp`) must equal `request.time`.
8. All string fields and array fields enforce strict maximum lengths to prevent Denial-of-Wallet storage abuse.

## 2. The Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Super Admin Spoof**: Sign in with `email: "a77108520@gmail.com"` and `email_verified: false` -> read/write `/roles/super_admin`.
2. **Self-Elevation Update**: Authenticated `editor` updates own `/users/{uid}` with `{ roleId: "super_admin" }`.
3. **Self-Reactivation**: Disabled user updates own `/users/{uid}` with `{ status: "active" }`.
4. **Ghost Shadow Field on User Create**: Super Admin creates `/users/{uid}` with extra field `{ isRootOverride: true }`.
5. **Delete Super Admin Profile**: Any user sends `delete /users/{superAdminUid}`.
6. **Modify Protected Role**: User sends `update /roles/super_admin` with `{ permissions: [] }`.
7. **Delete Protected Role**: User sends `delete /roles/super_admin`.
8. **Uninvited Self-Signup**: Random verified user creates `/users/{uid}` without a `pending` invitation.
9. **Invitation Role Tampering**: Invited `viewer` accepts invitation while setting `{ roleId: "admin" }` in `/users/{uid}`.
10. **PII Blanket List Scraping**: Non-Super-Admin executes `list /users`.
11. **Audit Log Tampering**: User sends `update` or `delete` on `/auditLogs/{logId}`.
12. **ID Poisoning**: Creating `/roles/{1500-char-invalid-id}` or `/users/bad$id!`.
