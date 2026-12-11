<div align="center">

<img src="frontend/public/favicon.svg" width="72" alt="MovieHub logo" />

# MovieHub

**A full-stack movie streaming platform with Stripe subscriptions, an AI movie assistant and a complete admin dashboard.**

[**Live Demo**](https://movie-hub-gilt-nine.vercel.app) · [**API Health**](https://movie-hub-feb7.onrender.com/api/health) · [**Releases**](https://github.com/Pubudugunawardhana/Movie_Hub/releases)

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini_AI-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)

![Release](https://img.shields.io/github/v/release/Pubudugunawardhana/Movie_Hub?style=flat-square&color=e50914)
![Vercel](https://img.shields.io/badge/frontend-Vercel-000?style=flat-square&logo=vercel)
![Render](https://img.shields.io/badge/API-Render-46E3B7?style=flat-square&logo=render&logoColor=black)
![License](https://img.shields.io/badge/license-ISC-blue?style=flat-square)

<br />

<img src="docs/screenshots/home.jpg" alt="MovieHub home page" width="100%" />

</div>

> [!NOTE]
> The API runs on Render's free tier and sleeps when idle, so the **first load can take 30–60 seconds**. After that it's fast.

---

## 📑 Contents

- [Features](#-features)
- [Screenshots](#-screenshots)
- [Tech stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting started](#-getting-started)
- [Environment variables](#-environment-variables)
- [API reference](#-api-reference)
- [Deployment](#-deployment)

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🍿 For viewers

- Cinematic home page with a hero carousel and scrollable rows
- Browse by **genre, language and type**, with filters kept in the URL so links can be shared
- Instant title search
- Title pages with **trailer, cast, related titles and 1–5 ★ reviews**
- **Stripe subscriptions**: Basic, Standard and Premium
- Free-to-watch titles plus a **paywall** for premium content
- **AI assistant (Google Gemini)** that recommends titles from the catalogue in English or Sinhala
- Profile, password change, cancel subscription, delete account
- Password reset by email with a hashed token that expires
- Fully responsive UI with skeleton loaders and toasts

</td>
<td width="50%" valign="top">

### 🛠️ For admins

- Overview with live stats, newest members and payments
- **Full CRUD for titles**: poster upload, cast picker, trailer link, free-to-watch flag
- Manage **genres and cast** (with photos)
- **Activate, deactivate or delete** members
- **Revenue analytics**: monthly chart, members by plan, **CSV export**
- Inbox for contact-form enquiries

</td>
</tr>
</table>

## 📸 Screenshots

| Browse & filters | Title details |
|:---:|:---:|
| <img src="docs/screenshots/browse.jpg" alt="Browse page" /> | <img src="docs/screenshots/movie-details.jpg" alt="Movie details page" /> |
| **Subscription plans** | **Admin: manage titles** |
| <img src="docs/screenshots/plans.png" alt="Subscription plans" /> | <img src="docs/screenshots/admin-movies.png" alt="Admin dashboard" /> |

<details>
<summary><b>📱 Mobile view</b></summary>
<br />
<img src="docs/screenshots/mobile.png" alt="Mobile home page" width="300" />
</details>

## 🧰 Tech stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19 · Vite · React Router 7 · Tailwind CSS v4 · Axios · Swiper · Recharts · Sonner · Lucide · Stripe Elements |
| **Backend** | Node.js · Express 5 · Mongoose 9 · JWT · bcrypt · Multer · Nodemailer · Helmet · express-rate-limit · compression |
| **Services** | MongoDB Atlas · Stripe (test mode) · Google Gemini API |
| **Hosting** | Vercel (frontend) · Render (API) · MongoDB Atlas (database) |

## 🏗️ Architecture

```mermaid
flowchart LR
    U([User]) --> FE["React SPA<br/>Vercel"]
    FE -- "REST + JWT" --> API["Express API<br/>Render"]
    API --> DB[(MongoDB Atlas)]
    API -- "PaymentIntents" --> ST[Stripe]
    API -- "Chat" --> GM[Google Gemini]
    API -- "Reset emails" --> ML[SMTP]
    FE -- "Card form" --> ST
```

**Highlights**

- 💳 **Payments are checked on the server.**
  - The server sets the price and creates the Stripe PaymentIntent.
  - Before it activates a plan, it checks the payment's status, its owner and the amount.
  - Each payment is stored under a unique index, so it can never be counted twice.
- 🔐 **Security**
  - JWT auth, and every request checks that the account is still active.
  - bcrypt password hashing and Helmet security headers.
  - A CORS allow-list that accepts wildcard origins.
  - Rate limits on login, register, password reset and the chatbot.
  - Input validation, plus regex escaping on search.
  - One central error handler that hides internal details in production.
- ⚡ **Performance**
  - Images are served from their own endpoints, cached for a year, so the movie list is about 10 KB instead of 6.5 MB.
  - gzip compression on API responses.
  - Pages are split into separate bundles, and the charts library loads only when the analytics tab opens.
  - Images load lazily.
- 🧩 **Clean frontend**
  - One shared Axios client that adds the auth header and handles expired sessions in one place.
  - A small `useApi` data hook.
  - Route guards and reusable UI components.

<details>
<summary><b>📁 Project structure</b></summary>

```
Movie_Hub/
├── backend/
│   ├── config/        # subscription plans (single source of truth for prices)
│   ├── controllers/   # route handlers
│   ├── middleware/    # auth, uploads, error handling
│   ├── models/        # Mongoose schemas
│   ├── routes/        # Express routers
│   ├── scripts/       # seed data, create admin, fetch actor photos
│   ├── utils/         # helpers, email, image serving
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/   # Navbar, MovieCard, Chatbot, route guards, ...
│       ├── context/      # AuthProvider
│       ├── hooks/        # useAuth, useApi
│       ├── lib/          # API client, helpers, plan data
│       └── pages/        # route pages (+ pages/admin/*)
└── docs/screenshots/
```

</details>

## 🚀 Getting started

**Prerequisites:**
- Node.js **20+**
- A MongoDB database. A free [Atlas](https://www.mongodb.com/atlas) cluster works.
- Optional: [Stripe test keys](https://dashboard.stripe.com/test/apikeys) and a [Gemini API key](https://aistudio.google.com/app/apikey). The app runs without them, but payments and the AI assistant are turned off.

```bash
# 1. Clone
git clone https://github.com/Pubudugunawardhana/Movie_Hub.git
cd Movie_Hub

# 2. Backend  →  http://localhost:5000
cd backend
npm install
cp .env.example .env        # fill in your values
npm run seed                # sample genres, cast, titles + demo accounts
npm run dev

# 3. Frontend  →  http://localhost:5173   (new terminal)
cd frontend
npm install
cp .env.example .env.local  # set VITE_API_URL and VITE_STRIPE_PUBLISHABLE_KEY
npm run dev
```

> [!WARNING]
> `npm run seed` **replaces** the movies, genres and cast in the database you point it at. Use it on a fresh or local database only.

**Local demo accounts** (created by `npm run seed`):

| Role | Email | Password |
|---|---|---|
| Admin | `admin@moviehub.com` | `admin123` |
| User | `demo@moviehub.com` | `demo1234` |

**Test payment:** card `4242 4242 4242 4242`, any future expiry date, any CVC.

<details>
<summary><b>Available scripts</b></summary>

| Where | Command | What it does |
|---|---|---|
| backend | `npm run dev` | Start the API with auto-reload |
| backend | `npm start` | Start the API (production) |
| backend | `npm run seed` | Load sample data and demo accounts |
| backend | `npm run create-admin` | Create or promote an admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` |
| backend | `npm run actors:photos` | Fetch cast photos |
| frontend | `npm run dev` | Start the Vite dev server |
| frontend | `npm run build` | Production build |
| frontend | `npm run lint` | Run ESLint |

</details>

## 🔑 Environment variables

<details>
<summary><b>backend/.env</b></summary>

| Variable | Required | Description |
|---|:---:|---|
| `MONGO_URI` | ✅ | MongoDB connection string |
| `JWT_SECRET` | ✅ | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | | Token lifetime (default `7d`) |
| `FRONTEND_URL` | | Allowed origins, comma-separated. `*` matches one subdomain label. |
| `PORT` / `NODE_ENV` | | Server port and mode |
| `STRIPE_SECRET_KEY` | | Stripe secret key (test mode) |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | | Google Gemini for the AI assistant |
| `EMAIL_SERVICE` / `EMAIL_USER` / `EMAIL_PASS` | | SMTP for password-reset emails (Gmail needs an App Password) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | | Used by `create-admin` and `seed` |

</details>

<details>
<summary><b>frontend/.env.local</b></summary>

| Variable | Description |
|---|---|
| `VITE_API_URL` | API base URL, e.g. `http://localhost:5000/api` |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (test mode) |

</details>

## 📡 API reference

<details>
<summary><b>Endpoints</b></summary>

| Method | Endpoint | Access |
|---|---|---|
| `POST` | `/api/auth/register` · `/api/auth/login` | Public |
| `POST` / `PUT` | `/api/auth/forgot-password` · `/api/auth/reset-password/:token` | Public |
| `GET` | `/api/movies` · `/api/movies/:id` · `/api/movies/search?query=&language=&category=&type=` | Public |
| `GET` | `/api/movies/:id/poster` · `/api/actors/:id/photo` | Public (cached images) |
| `POST` / `PUT` / `DELETE` | `/api/movies` | Admin |
| `GET` / `POST` / `DELETE` | `/api/reviews` | Public read, user write |
| `GET` / `PUT` / `DELETE` | `/api/users/profile` | User |
| `GET` / `PUT` / `DELETE` | `/api/users` · `/api/users/:id/status` · `/api/users/:id` | Admin |
| `GET` | `/api/payment/plans` | Public |
| `POST` | `/api/payment/create-payment-intent` · `/confirm` · `/cancel` | User |
| `GET` / `DELETE` | `/api/transactions` | Admin |
| CRUD | `/api/categories` · `/api/actors` · `/api/enquiries` | Admin (public read / submit) |
| `POST` | `/api/chatbot` | Public, rate limited |
| `GET` | `/api/health` | Public |

</details>

## ☁️ Deployment

| Part | Host | Notes |
|---|---|---|
| Frontend (`frontend/`) | **Vercel** | `vercel.json` rewrites every route to the SPA. Set the `VITE_*` variables. |
| API (`backend/`) | **Render** | Web service: root directory `backend`, build `npm ci`, start `npm start`, health check `/api/health` |
| Database | **MongoDB Atlas** | Allow Render's outbound IPs, or `0.0.0.0/0` |

## 📄 License

ISC. Built as a portfolio project. Trailers are embedded from YouTube, and posters belong to their respective owners.

<div align="center">
<sub>Made with ❤️ using the MERN stack</sub>
</div>
