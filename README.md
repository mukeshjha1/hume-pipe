# HumePipe

Pipe catalogue + ordering system with:

- **Customer Web** (React + Vite) — browse pipes, cart, checkout
- **Customer Mobile App** (React Native / Expo) — same flow on phone
- **Admin Web** — orders with full cost breakdown (pipe + freight + GST)
- **Backend** (Node.js + Express + MySQL) — WhatsApp & Email notifications (mock or live)

## Folder structure

```
humepipe/
  backend/     API + MySQL
  web/         Customer storefront + Admin dashboard
  mobile/      React Native (Expo) app
  docker-compose.yml
```

## Quick start

### 1) MySQL

```bash
docker compose up -d
```

Defaults: database `humepipe`, user `humepipe` / `humepipe123`, root `rootpass`.

### 2) Backend

```bash
cd backend
copy .env.example .env   # already created on Windows setup
npm install
npm run db:init
npm run dev
```

API: http://localhost:4000/api/health

Admin login:

- Email: `admin@humepipe.com`
- Password: `Admin@123`

### 3) Web (customer + admin)

```bash
cd web
npm install
npm run dev
```

- Storefront: http://localhost:5173
- Admin: http://localhost:5173/admin/login

### 4) Mobile app

```bash
cd mobile
npm install
npx expo start
```

Physical device: set `EXPO_PUBLIC_API_URL` in `mobile/.env` to your PC LAN IP, e.g. `http://192.168.1.10:4000/api`.

Android emulator uses `http://10.0.2.2:4000/api` by default.

## Cost calculation

Every quote/order includes:

| Line | Rule |
|------|------|
| Pipe cost | sum of (unit price × qty) |
| Shipping / freight | flat `SHIPPING_FLAT` (₹250) unless subtotal ≥ `SHIPPING_FREE_ABOVE` (₹15,000) |
| GST | `GST_PERCENT` (18%) on (pipe cost + shipping) |
| Grand total | pipe + shipping + GST |

Editable in `backend/.env`.

## WhatsApp + Email

`NOTIFY_MODE=mock` (default): logs to backend console + stores notification logs in DB.

For live sends set `NOTIFY_MODE=live` and fill:

**Twilio WhatsApp**

- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_WHATSAPP_FROM`
- `ADMIN_WHATSAPP` (e.g. `whatsapp:+91XXXXXXXXXX`)

**SMTP Email**

- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
- `MAIL_FROM`, `ADMIN_NOTIFY_EMAIL`

Customers receive WhatsApp confirmation + email (if email provided). Admin gets order alert on both channels.

## Admin features

- Dashboard: revenue, pipe revenue, freight, GST, pending count
- Order detail: each pipe with rate × qty, full cost stack, status updates
- Notification delivery log (mock/sent/failed)

## Seed catalogue

PVC, CPVC, GI Steel, HDPE, Copper pipes with diameters, ratings and prices — inserted by `npm run db:init`.
