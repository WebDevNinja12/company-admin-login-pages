# Hama Enterprise Ng — System status & gap report

**Date:** 2026-12-18  
**Scope:** Central portal + Finance + HR + Logistics + Construction + Store + Documents + Support + GPS + Website

---

## 1. Architecture (how pieces connect)

| Layer | Role |
|-------|------|
| **company-admin-login-pages** | Central SSO gate + module launcher |
| **hama-finance-app** | Parent ledger; ingests signed events from sectors via `/api/integrations/events` |
| **hama-hr** | People system; divisions map to sector portals; sector activity monitor |
| **Sector apps** | Own ops data; should push `payment_confirmed` (etc.) to Finance |

Money is **not** double-counted from orders alone — Finance only books cash on **`payment_confirmed`** (see Finance `INTEGRATION.md`).

---

## 2. Finance ↔ sectors (transaction collection)

### Already in Finance
- Integration model + HMAC event API
- Processor for payment / refund / expense / stock / price
- Connected Sites admin UI
- Activity + alerts

### Newly added helpers (call sites still need one line on payment success)
| Project | Helper | Env required |
|---------|--------|----------------|
| Store | `src/lib/hama-finance.ts` | `HAMA_FINANCE_URL`, `HAMA_FINANCE_KEY_ID`, `HAMA_FINANCE_SECRET` |
| Logistics | same pattern | same |
| Construction | same pattern | same |

### Remaining for full auto-ingest
1. In Finance admin → **Connected sites**: create one integration per sector; copy secret once.
2. Set the three env vars on each sector Vercel project.
3. Invoke `notify*Payment` when payment status becomes SUCCESS (Stripe webhook, Paystack, bank confirm).
4. Document system / Support: optional expense or fee events (not wired yet).

### Analysis in Finance
Use existing **Transactions**, **Reports**, **Publish** snapshots. Cross-sector analysis works once events flow; no separate warehouse yet.

---

## 3. HR — employment routing & monitoring

### Added
- `src/lib/sector-portals.ts` — division → sector URL + login path; inactive employment blocked
- `GET /api/sectors/activity` — headcount by division, recent logins, today’s clock-in/out
- `/sectors` page for SUPER_ADMIN / HR_MANAGER

### Behaviour intended
| Staff | Destination |
|-------|-------------|
| SUPER_ADMIN / HR_MANAGER / HR division | HR dashboard |
| Active employee other division | Sector portal login URL for their division |
| SUSPENDED / TERMINATED / … | Blocked |

### Remaining
- Call `resolvePostLoginDestination` from login success handler (client redirect option).
- Live **sector app** login/activity is still per-app; HR currently shows **HR DB** logins + attendance (not remote store sessions).
- Optional: sector apps POST activity heartbeats to HR (not built).

---

## 4. UI / brand consistency

### Target tokens (navy / royal / gold — Hama)
```
--navy-900 / navy-800  sidebar & dark surfaces
--royal-600            primary actions
--gold-500             accents / badges
--surface              page background
rounded-2xl + shadow-card cards
font-heading for titles
```

### Status
| App | UI |
|-----|-----|
| HR | Closest to target (shell already navy/gold) |
| Finance | Own admin theme — align gradients next |
| Portal | Tailwind modules — align to same tokens |
| Store | Cyberpunk dark — intentionally different storefront; **admin** can adopt navy |
| Logistics / Construction | Partial; need shared `brand.css` import |
| Support | Separate chat UI |

**Remaining:** publish `packages/hama-brand` or copy `brand.css` into each Next app; do not force public storefront to match admin.

---

## 5. Per-project gap checklist

### company-admin-login-pages (Portal)
- [x] SSO gate, modules, logistics/construction/finance/hr links
- [ ] Live stats for every module without env miss
- [ ] Staff Task Access management UI (lives in HR today)
- [ ] Unified brand CSS file committed

### hama-finance-app
- [x] Ledger, sectors companies, integrations API
- [x] Task Access schema/API foundation
- [ ] Task Access UI page
- [ ] Wire `requireFinanceModule` on all mutation APIs
- [ ] Confirm each sector integration CONNECTED in production

### hama-hr
- [x] Full HR suite + Task Access + sector monitor page
- [ ] Login → sector redirect wired in login page
- [ ] Remote sector session monitoring
- [ ] Complete module guards on every remaining API

### hama-logistics
- [x] Full domain model (vehicles, shipments, payments…)
- [x] Finance client helper + Task Access lib
- [ ] Call finance notify on payment success
- [ ] Admin Task Access UI
- [ ] Harden admin middleware vs CUSTOMER role

### buildforge-construction
- [x] Ops features + finance helper
- [ ] Payment success → finance event
- [ ] Multi-staff Task Access if more than one admin

### hama-enterprise-store
- [x] Commerce + ADMIN role + finance helper
- [ ] Stripe/Paystack success path → `notifyPaymentConfirmed`
- [ ] Admin UI brand align

### hama-document-system
- [x] Roles + permissions field
- [ ] Finance events for paid invoices
- [ ] Align permissions UX with HR Task Access language

### hama-chat-support
- [x] Agents + SSO path work ongoing
- [x] Task modules helper
- [ ] Enforce modules on every route
- [ ] Optional ticket cost → finance expense

### hama-nav (GPS)
- [x] Tracking + central-sso style access
- [ ] No multi-user Task Access (single admin model)

### Main website
- [x] Public marketing
- [ ] No admin/finance wire needed

---

## 6. Recommended next sprint (priority)

1. **Finance Connected sites** — create 3–4 integrations; set env on Store, Logistics, Construction.  
2. **One payment success hook per sector** — prove a transaction appears in Finance.  
3. **HR login redirect** — one client branch using `resolvePostLoginDestination`.  
4. **Add “Sectors” to HR nav** (shell link to `/sectors`).  
5. **Brand CSS** — shared tokens on Portal + Finance admin + HR only first.

---

## 7. What is *not* claimed complete

- Real-time HR view of logins **inside** Logistics/Store apps (only HR attendance/login tables).  
- Automatic UI restyle of every public storefront.  
- Every API route re-checked for Task Access (foundations only outside HR).  
- Document/Support money events.

This report should be updated after each integration is marked CONNECTED in Finance.
