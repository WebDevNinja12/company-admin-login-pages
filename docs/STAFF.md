# Staff accounts (task-based)

## Setup
1. Set `DATABASE_URL` on the portal Vercel project (Neon/Postgres).
2. Deploy or run `npx prisma db push`.
3. Super Admin still logs in with `ADMIN_EMAIL` + `ADMIN_PASSWORD_HASH`.
4. Open **Dashboard → Staff** to create staff.

## Roles
- **Super Admin**: env login; manages staff, settings, all tasks.
- **Staff**: DB accounts with VIEW or ACT per task.

## Tasks
payments, documents, clients, reservations, services, tools, workers, refunds, qr, reports, activity.

## Enforcement
- Middleware blocks staff from `/dashboard/staff` and `/dashboard/settings`.
- Construction proxy checks task + level before forwarding; logs denials.
- Suspended staff get `sessionVersion` bump → JWT rejected on next request.

## Testing checklist
1. Create Payments-only staff and Documents-only staff.
2. Login as Payments staff → payments APIs OK; documents/clients/settings/staff → 403.
3. Suspend staff → cannot login / existing session invalid after version bump.
4. Reset password → temp password + must change on login.

## Not fully automated in this release
- Email delivery of credentials (temp password shown once in UI).
- Authenticator 2FA UI (schema fields `totpSecret` / `totpEnabled` reserved).
- Idle auto-logout client timer (cookie maxAge 20 minutes).
- Full field-level masking on every nested Construction response (payments/documents path covered).
