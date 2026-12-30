# Auth — MERN starter with a full auth system

**Use this folder to start new MERN apps.** Folder layout, rules, generators and the
steps for a new project are in [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md).

Sign up, email verification, login, auto token refresh, forgot / reset password
and two roles: **customer** and **salon owner**.
The salon owner is the admin of the salon. Role names live in one file on each side (see *Change a role name*).

Built with MongoDB, Express, React (Vite) and Tailwind CSS.

## Run it

Open two terminals inside the `Auth` folder.

```powershell
npm run install-all     # first time only
npm run server          # API  -> http://localhost:5050
npm run client          # site -> http://localhost:5180
```

Open **http://localhost:5180**.

### Make the first salon owner

Salon owners cannot sign up from the website. Create one from the terminal:

```powershell
npm run create-admin -- "Your Name" you@example.com +919876543210 "StrongPass123"
```

If the email already belongs to an account, that account becomes a salon owner.

## Salon booking and admin panel

The salon owner manages everything at **/admin**. Customers log in to book at
`/book-appointment` and manage visits at `/my-bookings`.

On first start the server fills an empty database with starter services, staff, offers,
gallery photos and reviews (`server/src/seed/`). Set `SEED_DEFAULTS=false` to skip this.

| Method | URL (`/api/v1`) | Who |
| --- | --- | --- |
| GET | `/catalog` · `/settings` · `/services` · `/staff` · `/offers` · `/gallery` · `/reviews` | public |
| POST | `/enquiries` | public |
| GET | `/bookings/availability?serviceIds=a,b&date=&staffId=` | public |
| POST / GET | `/bookings` · `/bookings/mine` | logged in |
| PATCH | `/bookings/:id/cancel` · `/bookings/:id/reschedule` | logged in |
| POST | `/bookings/:id/review` | logged in |
| GET | `/admin/dashboard` · `/admin/bookings/day?date=` | salon owner |
| CRUD | `/admin/bookings` · `services` · `staff` · `offers` · `gallery` · `reviews` · `enquiries` | salon owner |
| PUT | `/admin/staff/:id/schedule` | salon owner |
| GET / PATCH | `/admin/settings` | salon owner |
| POST | `/admin/upload` (multipart `image`, up to 5 MB) | salon owner |

Admin pages are in `client/src/pages/admin/`, shared pieces in `client/src/components/admin/`,
the layout in `client/src/layouts/AdminLayout.jsx` and the sidebar in `client/src/config/adminNav.js`.
Appointment times use `SALON_TIMEZONE` (default `Asia/Kolkata`).

## Folder structure

See [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md). In short:

- `server/src/modules/<feature>/` — model, validation, service, controller, routes
- `client/src/pages/` + `App.jsx` — pages and routes
- `client/src/components/auth/` — the login / sign-up popup (no auth pages)
- `npm run new-module -- product` and `npm run new-page -- product` create a new feature

## Change a role name

The roles are written in **two files only**. Keep their values the same:

| File | What to change |
| --- | --- |
| `server/src/config/roles.js` | `OWNER: "salon_owner"` |
| `client/src/config/roles.js` | the same value, plus the label, sign-up text and badge in `ROLE_INFO` |

Every model, validation, route, badge, menu and admin filter reads from these files,
so nothing else needs editing.

If the database already has users with the old name, move them to the new one:

```powershell
npm --prefix server run rename-role -- salon_owner owner
```

Do not use find-and-replace across the project for this: words like `AuthProvider`
and `AuthContext.Provider` are React code, and renaming them breaks the site.

## How login works

1. **Login** returns an **access token** (JWT, 15 minutes) in JSON and sets a
   **refresh token** (random, 7 days) in an `httpOnly` cookie.
2. The client keeps the access token **in memory only** and sends it as
   `Authorization: Bearer <token>`.
3. **Auto refresh:** one minute before the access token expires, and whenever the API
   answers `TOKEN_EXPIRED`, the client calls `/auth/refresh` and retries the request.
4. Every refresh **rotates** the refresh token: the old one stops working.
5. Sessions are stored in MongoDB (one per device), so users can see their devices
   and log them out.

On page reload the client calls `/auth/refresh` once, so users stay logged in.

## Features

| Feature | Details |
| --- | --- |
| Sign up | Name, email, phone, password, optional profile photo. New accounts are customers |
| Email verification | 6-digit code by email, 10 minutes, 5 tries, 60 s between resends |
| Login | In a popup. Unverified users get a new code and see the verify step |
| Forgot / reset password | Code by email, then a new password. Logs out every device |
| Change password | Needs the current password. Logs out other devices |
| Profile | Photo (Cloudinary), name, phone, password, devices, account |
| Devices | List logged-in devices, log out one or all |
| Delete account | Confirm popup: password + typing DELETE |
| Roles | Customers land on /profile; salon owners land on the /admin panel |
| Salon owner | Stats, search / filter users, change role, block / unblock |

## Security

- Passwords hashed with bcrypt (12 rounds); never returned by the API
- Refresh tokens and OTP codes are stored **hashed**, never in plain text
- `httpOnly` + `sameSite` cookie, `secure` in production
- Rate limits on login, sign-up and every OTP route
- Helmet headers, CORS limited to `FRONTEND_URL`, JSON size limit
- zod validation on every request body; unknown fields (such as `role`) are dropped
- Forgot password gives the same answer for unknown emails
- Blocking a user or changing their role logs them out at once
- Tokens made before a password change stop working

## API (`/api/v1`)

| Method | URL | Who |
| --- | --- | --- |
| POST | `/auth/register` (multipart, `avatar` optional) | public |
| POST | `/auth/verify-email` · `/auth/resend-verification` | public |
| POST | `/auth/login` · `/auth/refresh` · `/auth/logout` | public |
| POST | `/auth/forgot-password` · `/auth/reset-password` | public |
| GET | `/auth/me` | logged in |
| POST | `/auth/change-password` · `/auth/logout-all` | logged in |
| GET / DELETE | `/auth/sessions` · `/auth/sessions/:id` | logged in |
| PATCH / DELETE | `/users/me` | logged in |
| PUT / DELETE | `/users/me/avatar` | logged in |
| GET | `/admin/stats` · `/admin/users?search=&role=&status=&page=` | salon owner |
| PATCH | `/admin/users/:id/role` · `/admin/users/:id/status` | salon owner |

Errors always look like `{ success: false, message, code?, errors?: [{ field, message }] }`.

## Settings (`server/.env`)

Copied from `orla/server/.env`: MongoDB, Cloudinary and email settings.
This project uses its **own database** (`DB_NAME=orla_auth`) and its **own JWT secret**,
so it never touches orla's users.

| Key | Meaning |
| --- | --- |
| `APP_NAME` | App name in emails (and the sender name) |
| `PORT` | API port (5050) |
| `FRONTEND_URL` | Site address allowed by CORS (http://localhost:5180) |
| `DB_NAME` | Database name — use a new one for each project |
| `JWT_ACCESS_EXPIRES_IN` | Access token life, e.g. `15m` |
| `REFRESH_TOKEN_EXPIRES_DAYS` | Refresh token life in days |
| `COOKIE_SAME_SITE` | `lax` for one domain; `none` if site and API are on different domains |
| `MAIL_LOG_ONLY` | `true` prints OTP codes in the terminal instead of emailing them |
| `OTP_EXPIRES_MINUTES` | How long a code works |

`server/.env.example` has the same keys without secrets.

Client settings live in `client/.env`: `VITE_APP_NAME` (site name), `CLIENT_PORT`, `API_URL`.

## Going live

- Set `NODE_ENV=production` and the real `FRONTEND_URL`.
- Best: serve the site and the API from one domain (e.g. `/api` proxied to Express).
  If they are on different domains, set `COOKIE_SAME_SITE=none` (needs HTTPS).
- Build the site with `npm run build` → `client/dist`.
