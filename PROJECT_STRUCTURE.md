# Folder structure — MERN starter with auth

Copy this folder to start any new MERN app. Login, sign-up, email OTP,
forgot / reset password, roles and token refresh are already done.
You only add your own features.

```
Auth/
├── package.json             Run everything from here (see "Commands")
├── README.md                What the auth system does
├── PROJECT_STRUCTURE.md     This file
├── server/                  Express + MongoDB API
└── client/                  React + Vite + Tailwind site
```

## Server: `server/`

```
server/
├── .env / .env.example      Settings (database, secrets, email, Cloudinary)
├── scripts/
│   ├── new-module.js        npm run new-module -- <name>   → new API feature
│   ├── create-admin.js      npm run create-admin -- ...    → first salon owner
│   └── rename-role.js       npm run rename-role -- old new → move users to a new role name
└── src/
    ├── server.js            Starts the app (database, then listen)
    ├── app.js               Security middlewares + /api/v1 routes
    ├── config/
    │   ├── roles.js         ROLE NAMES (change here only)
    │   ├── env.js           Reads and checks .env
    │   ├── database.js      MongoDB connection
    │   ├── cloudinary.js    Image upload / delete
    │   └── mailer.js        Nodemailer (sendMail)
    ├── middlewares/
    │   ├── auth.middleware.js       protect (logged in), allowRoles(...)
    │   ├── validate.middleware.js   validate(zodSchema) for req.body
    │   ├── upload.middleware.js     uploadAvatar (multer, images)
    │   ├── rateLimit.middleware.js  authLimiter, otpLimiter, apiLimiter
    │   └── error.middleware.js      notFound + errorHandler (always JSON)
    ├── routes/v1.routes.js  Every module is mounted here
    ├── utils/               ApiError, asyncHandler, sendResponse
    └── modules/             ONE FOLDER PER FEATURE
        ├── auth/            register, login, refresh, OTP, password, devices
        ├── user/            user model, profile, photo, delete account
        ├── admin/           stats, users, role, block
        └── <your feature>/  made by npm run new-module
```

Every module has the same five files:

| File | Job |
| --- | --- |
| `name.model.js` | Mongoose schema (database fields) |
| `name.validation.js` | zod rules for request bodies |
| `name.service.js` | The logic: database work, checks, throws `ApiError` |
| `name.controller.js` | Reads `req`, calls the service, sends `sendResponse` |
| `name.routes.js` | URLs + middlewares (`protect`, `allowRoles`, `validate`) |

Request path: **routes → middlewares → controller → service → model**.

## Client: `client/`

```
client/
├── .env / .env.example      VITE_APP_NAME, CLIENT_PORT, API_URL
├── scripts/new-page.js      npm run new-page -- <name>  → new page + API file
├── index.html
├── vite.config.js           Tailwind + /api proxy to the server
└── src/
    ├── main.jsx             Router, AuthProvider, toasts
    ├── App.jsx              ALL ROUTES (home, logged-in pages, admin pages)
    ├── index.css            Tailwind + design tokens (fonts, animations)
    ├── config/
    │   ├── app.js           App name and home page text
    │   └── roles.js         ROLE NAMES, labels, sign-up roles, home page per role
    ├── api/
    │   ├── client.js        axios + access token + auto refresh (don't change)
    │   ├── auth.api.js      Auth, profile and admin requests
    │   └── <name>.api.js    Made by npm run new-page
    ├── context/             AuthProvider + useAuth() (user, login, logout ...)
    ├── routes/              ProtectedRoute (login + roles; opens the login popup)
    ├── layouts/             SiteLayout (header, menu, footer, auth popup)
    ├── components/          Button, Input, Modal, OtpInput, Card, Avatar, Logo ...
    │   └── auth/            THE AUTH POPUP: AuthModal + Login, Register, VerifyEmail,
    │                        ForgotPassword, ResetPassword forms
    ├── hooks/               useAuthModal (open/close the popup), useCountdown
    ├── pages/
    │   ├── admin/           AdminUsers
    │   ├── Home.jsx         Public front page (replace with your product)
    │   ├── Profile.jsx      The logged-in page: details, password, devices, account
    │   ├── NotFound.jsx
    │   └── <Name>Page.jsx   Made by npm run new-page
    └── utils/               errors (getErrorMessage, getFieldErrors), validate
```

## Auth popup

Login, sign-up, verify email, forgot and reset password are **one popup**, not pages.
It is opened by the address, so any link works and Back closes it:

| Open | How |
| --- | --- |
| From code | `const { openAuth } = useAuthModal(); openAuth("login")` |
| From a link | `/?auth=login` · `register` · `verify` · `forgot` |
| Automatically | visiting a protected page while logged out opens `login`, then comes back |

Old links (`/login`, `/register`, `/forgot-password`, `/verify-email`) still work.

## Design

Warm stone greys, one dark accent, a serif (Instrument Serif) for headings and Inter
for text. Fonts and animations live in `client/src/index.css`; colours are plain
Tailwind `stone-*` classes. To re-brand, change the fonts there and the `stone-900`
buttons in `components/Button.jsx`.

## Where do I put a new file?

| I am adding... | Put it in | Example |
| --- | --- | --- |
| A new API feature | `npm run new-module -- product` | `server/src/modules/product/` |
| A page for it | `npm run new-page -- product` | `client/src/pages/ProductsPage.jsx` |
| A page that only admins see | route inside the admin block in `App.jsx` | `/admin/reports` |
| A shared UI piece | `client/src/components/` | `Modal.jsx` |
| A React hook | `client/src/hooks/` | `useDebounce.js` |
| A helper function | `client/src/utils/` or `server/src/utils/` | `formatPrice.js` |
| A setting | `server/.env` + `server/src/config/env.js` | `STRIPE_KEY` |
| A role | `config/roles.js` on **both** sides | `OWNER: "salon_owner"` |

## Rules

1. One feature = one folder in `server/src/modules/`.
2. Controllers stay thin: logic goes in the service.
3. Throw `new ApiError(status, message)` for expected errors; never send errors by hand.
4. Every `POST` / `PATCH` body goes through `validate(schema)`.
5. Use `protect` for logged-in routes and `allowRoles(ROLES.X)` for role-only routes.
6. Never type a role name as text; always use `ROLES.X` from `config/roles.js`.
7. Client requests go through `api` from `api/client.js` (it adds the token and refreshes it).

## Start a new project from this folder

1. **Copy** the folder without `node_modules` (example: a project called `shop`):

   ```powershell
   robocopy Auth shop /E /XD node_modules dist
   ```

2. **Server settings**: in `shop/server/.env` (start from `.env.example`) set
   - `APP_NAME=Shop`
   - `DB_NAME=shop` — a **new database**, so projects never share users
   - a **new** `JWT_ACCESS_SECRET`:

     ```powershell
     node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
     ```

   - `PORT` and `FRONTEND_URL` if another app already uses 5050 / 5180

3. **Client settings**: in `shop/client/.env` set `VITE_APP_NAME`, `CLIENT_PORT` and `API_URL`
   (`API_URL` must point to the server `PORT`; `FRONTEND_URL` must match `CLIENT_PORT`).

4. **Roles**: this salon app uses `customer` and `salon_owner` in both `config/roles.js` files.

5. **Install and run**:

   ```powershell
   cd shop
   npm run install-all
   npm run create-admin -- "Your Name" you@example.com +919876543210 "StrongPass123"
   npm run server
   npm run client
   ```

6. **Add features**:

   ```powershell
   npm run new-module -- product
   npm run new-page -- product
   ```

   Then change the fields in `product.model.js`, `product.validation.js` and `ProductsPage.jsx`.

## Commands (run in the project folder)

| Command | What it does |
| --- | --- |
| `npm run install-all` | Installs server and client packages |
| `npm run server` | API with auto restart |
| `npm run client` | Website |
| `npm run build` | Builds the site into `client/dist` |
| `npm run new-module -- <name>` | New server feature (CRUD) + registers `/api/v1/<names>` |
| `npm run new-page -- <name>` | New page + API file + route + menu link |
| `npm run create-admin -- "Name" email phone password` | Makes a salon owner |
| `npm run rename-role -- <old> <new>` | Renames a role for saved users |
