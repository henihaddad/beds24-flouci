# Flouci Payment Gateway — Beds24 Integration

## Overview
Custom payment gateway connecting Beds24 to Flouci (Tunisian payment provider).
Stripe doesn't support TND, so Flouci is used instead.

**Live URL:** https://beds24-flouci.vercel.app
**Stack:** Next.js (App Router) deployed on Vercel (Paris region — `cdg1`)

---

## Credentials

| Key | Location |
|-----|----------|
| Flouci Public Key | Vercel env: `FLOUCI_PUBLIC_KEY` |
| Flouci Private Key | Vercel env: `FLOUCI_PRIVATE_KEY` |
| Beds24 Notify Key | Vercel env: `BEDS24_NOTIFY_KEY` = `hanimyfriendhani` |
| Base URL | Vercel env: `NEXT_PUBLIC_BASE_URL` = `https://beds24-flouci.vercel.app` |

> ⚠️ Keys were set using `printf` (not `echo`) to avoid trailing newline issues.

---

## Payment Flow

```
Beds24 (guest clicks Pay)
  │
  ▼ POST bookid + deposit
/api/pay
  │
  ▼ POST Bearer public:private
Flouci API → generates checkout link
  │
  ▼ 303 redirect
Guest pays on Flouci checkout
  │
  ├── success → /api/success
  │               ├── verify payment (Flouci)
  │               ├── POST notify → Beds24
  │               └── redirect → /payment/success
  │
  └── fail    → /api/fail
                  └── redirect → /payment/fail
```

---

## API Endpoints

### Flouci
- **Generate payment:** `POST https://developers.flouci.com/api/v2/generate_payment`
- **Verify payment:** `GET https://developers.flouci.com/api/v2/verify_payment/{payment_id}`
- **Auth header:** `Authorization: Bearer <public_key>:<private_key>`
- **Amount unit:** millimes (1 TND = 1000 millimes)

### Beds24 Notify
- **URL:** `POST https://api.beds24.com/custompaymentgateway/notify.php`
- **Fields:** `key`, `bookid`, `status` (1=confirmed), `amount`
- **Confirmed working:** returns HTTP 200, booking deposit updates ✅

---

## Beds24 Portal Configuration

**Settings → Payments → Payment Gateways → Custom Gateway:**
- URL: `https://beds24-flouci.vercel.app/api/pay`
- POST fields: `bookid=[BOOKID]&deposit=[PAYMENTAMOUNT]`
- Secret key: `hanimyfriendhani`

---

## Deployment

```bash
# Deploy
vercel --prod

# Add/update env vars (always use printf, never echo)
printf "value" | vercel env add VAR_NAME production

# Remove and re-add
vercel env rm VAR_NAME production --yes
printf "value" | vercel env add VAR_NAME production
```

> ⚠️ After adding env vars, always redeploy with `vercel --prod` for them to take effect.

---

## Known Issues / Notes

- **Flouci sandbox card processing** is unreliable — test cards timeout intermittently. The code is correct; use production keys for real testing.
- **Vercel region** must be `cdg1` (Paris) for Flouci API to be reachable. Configured in `vercel.json`.
- **Test cards (Flouci sandbox):**
  - Visa success: `4509 2111 1111 1119` | exp 12/26 | CVV 748
  - MC success: `5440 2127 1111 1110` | exp 12/26 | CVV 665
  - MC fail: `5471 2511 1111 1116` | exp 11/23 | CVV 858
