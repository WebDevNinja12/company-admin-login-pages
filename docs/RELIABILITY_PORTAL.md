# Company Admin portal reliability

## Already strong
- Login rate limit (5 / 15 min / IP)
- Staff lockout after 5 failures
- HttpOnly session cookie
- Directory Super Admin gate + per-source errors

## This pass
1. JWT_SECRET fail-closed in production (no `dev-secret`)
2. Prisma connection_limit=1 + pooler hints
3. Sector directory fetches timeout at 12s (one slow app no longer hangs the whole page)
4. `GET /api/health` and `?db=1`
5. UI error / not-found pages

## Env required in production
- JWT_SECRET, DEVICE_GATE_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD_HASH, ADMIN_SERVICE_KEY
- Optional DATABASE_URL for portal staff
- Sector *_API_URL bases

## Verify
```bash
curl -sS "$PORTAL/api/health?db=1"
```

## Remaining risks
- Next 14.2.5 has known security advisories — plan upgrade to a patched 14.x/15.x
- In-memory login rate limit is per isolate
- Sequential directory fetches still accumulate latency (8 sources × up to 12s worst case)
