# Hama Company Admin Portal

Central Super Admin portal for Hama Enterprise Ng: device gate, JWT login, SSO into sector apps, enterprise staff directory, module locks, and diagnostics.

Stack: **Next.js 14**, **Tailwind**, **JWT** (HttpOnly cookies), **bcrypt**, optional **Prisma** staff DB.

## Production checklist (portal)

### Required env on Vercel (`company-admin-login-pages`)

| Variable | Purpose |
|----------|---------|
| `DEVICE_GATE_SECRET` | Unlock browser before login (`/api/gate?key=…`) |
| `JWT_SECRET` | Sign session cookies (≥ 32 chars) |
| `ADMIN_EMAIL` | Super Admin email |
| `ADMIN_PASSWORD_HASH` | bcrypt hash (`npm run hash-password -- "…"`) |
| `ADMIN_SERVICE_KEY` | Shared HMAC/service key with **all** child apps |

### Recommended

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` or `ADMIN_DATABASE_URL` | Portal task-staff accounts (Postgres) |
| `MAIN_WEBSITE_URL` | Public site (default `https://hama-enterprise-ng.vercel.app`) |
| `HR_API_URL` | HR base URL — **primary staff directory** |
| `LOGISTICS_API_URL` | Logistics |
| `CONSTRUCTION_API_URL` | Construction |
| `FINANCE_API_URL` | Finance |
| `STORE_API_URL` | Enterprise Store |
| `DOCUMENTS_API_URL` | Document system |
| `SUPPORT_API_URL` | Chat Support API |
| `GPS_API_URL` | hama-nav / GPS |

### Required on each child app

```text
ADMIN_SERVICE_KEY=<same value as portal>
```

| App | Staff list endpoint |
|-----|---------------------|
| HR | `GET /api/enterprise/users` |
| Support | `GET /api/enterprise/users` |
| Logistics / Finance / Store / Docs / GPS / Construction | `GET /api/admin/enterprise/users` |

Auth header: `x-admin-service-key: $ADMIN_SERVICE_KEY`

### After deploy

1. Gate: `https://<portal>/api/gate?key=$DEVICE_GATE_SECRET`
2. Login as Super Admin
3. **Diagnostics** → Probe all sources
4. **Staff** → directory should list HR (+ Support when configured)
5. SSO: open each sector from nav (HMAC handoff must succeed)
6. Settings → module locks / password change

### Verify directory

```bash
curl -sS -H "x-admin-service-key: $ADMIN_SERVICE_KEY" \
  "$HR_API_URL/api/enterprise/users"
```

Empty `users: []` means the HR database has no users yet (seed/create in HR), not a portal bug.

## Security

- Sessions: HttpOnly, Secure, SameSite cookies — secrets never sent to the client
- Login rate limit (in-memory; upgrade to Upstash for multi-region)
- Device gate before login UI
- Service key compared server-side only
- Super Admin only for Staff, Diagnostics, Settings, enterprise revoke

## Local

```bash
npm install
cp .env.example .env.local
npm run hash-password -- "YourStrongPassword"
npm run dev
# open /api/gate?key=$DEVICE_GATE_SECRET then /
```

## License

Private / internal use.
