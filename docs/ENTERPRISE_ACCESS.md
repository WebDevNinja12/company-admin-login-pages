# Enterprise staff & access (Company Admin)

## Web app (not Play/App Store)
Staff install **Hama Admin** from the website (PWA): browser → Install / Add to Home Screen. No store required.

## Source of staff data
| System | Role |
|--------|------|
| **HR** | Master people record (division, job, employment) |
| Sector apps | Local admin/agent accounts |
| **Company Admin portal** | Orchestrator: directory view + **revoke everywhere** + optional portal task accounts |

## Super Admin powers
- View aggregated directory: `GET /api/enterprise/directory`
- Revoke/reactivate by email across portal + HR + configured sectors: `POST /api/enterprise/revoke`
- Can revoke sector admins and HR users (service key on HR)

## Env on portal
```
ADMIN_SERVICE_KEY=...
HR_API_URL=https://...
LOGISTICS_API_URL=...
CONSTRUCTION_API_URL=...
FINANCE_API_URL=...
STORE_API_URL=...
DOCUMENTS_API_URL=...
SUPPORT_API_URL=...
GPS_API_URL=...
```

Same `ADMIN_SERVICE_KEY` on HR (required). Optional list/revoke routes on other apps when ready.

## HR endpoints
- `GET /api/enterprise/users` — list (service key)
- `POST /api/enterprise/users` — `{ email, action: "REVOKE" | "REACTIVATE" }`
