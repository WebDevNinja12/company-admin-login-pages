# Enterprise staff under Company Admin

## Web app (no Play Store required)

Open the portal in **Chrome (Android)** or **Safari (iPhone)** → **Install app** / **Add to Home Screen**.
Same site, full screen, works offline for shell pages. Store listing is optional later.

## Who controls access

| Actor | Can |
|-------|-----|
| **Company Admin (Super)** | See all staff from HR + sectors. **Revoke all** access for anyone — sector admins, Document, GPS, **and HR itself**. Reactivate. Lock modules. |
| **HR** | Day-to-day employment, Task Access, deactivate HR accounts (own app). |
| **Sector admins** | Only their product — until Super revokes them. |

## Wire-up

1. Same `ADMIN_SERVICE_KEY` on portal + every product.
2. Portal env URLs: `HR_API_URL`, `LOGISTICS_API_URL`, … (see `.env.example`).
3. HR exposes `GET/POST /api/enterprise/users`.
4. Sectors expose `GET .../enterprise/users` and `POST .../enterprise/revoke`.
5. Dashboard → **Staff** → **All systems** → **Revoke all**.

Revoke sets HR `isActive=false`, deletes sessions, suspends portal staff, and calls each sector revoke endpoint.
