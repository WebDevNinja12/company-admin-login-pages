# Feature completion (Dec 2026)

| Item | What shipped |
|------|----------------|
| Native store apps | `docs/NATIVE_STORE_APPS.md` — Capacitor shell path; PWA already live |
| Live sector logins in HR | HR `POST/GET /api/sectors/login-events` + Store/Logistics `report-hr-login` helpers |
| Brand theme | `styles/hama-brand.css` on portal, logistics, store |
| Documents → Finance | `hama-document-system` `src/lib/hama-finance.ts` |
| Support → Finance | `hama-chat-support` `src/lib/hama-finance.js` |

## Your ops checklist
1. HR: run `prisma/migrations/sector_login_event.sql`
2. Set `ADMIN_SERVICE_KEY` + `HR_API_URL` on Store & Logistics; call `reportLoginToHr` on login
3. Create Finance **Connected sites** for Documents & Support; set `HAMA_FINANCE_*`; call notify on payment/expense
4. Import `hama-brand.css` in each app’s global CSS
5. Native: follow NATIVE_STORE_APPS.md when ready for stores
