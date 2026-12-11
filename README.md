# 🎬 MovieHub

A full-stack **MERN** movie streaming platform with subscriptions, an AI movie assistant and a complete admin dashboard.

**🔗 Live demo:** [movie-hub-gilt-nine.vercel.app](https://movie-hub-gilt-nine.vercel.app) &nbsp;·&nbsp; **API:** [movie-hub-feb7.onrender.com/api/health](https://movie-hub-feb7.onrender.com/api/health)

> Hosted on free tiers - the first request may take ~30-60 s while the API wakes up.

![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?logo=stripe&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?logo=googlegemini&logoColor=white)

<!-- Add screenshots to docs/screenshots and uncomment:
![Home page](docs/screenshots/home.png)
-->

## ✨ Features

**For viewers**
- Cinematic home page with an auto-playing hero carousel and scrollable rows (top rated, latest, series, free titles)
- Browse by genre, language and type with shareable, URL-based filters; instant title search
- Title pages with trailer, cast, related titles and **1–5 star reviews**
- **Subscriptions with Stripe** (Basic / Standard / Premium) - payments are verified server-side before a plan is activated
- Free-to-watch titles plus a paywall for premium content
- **AI assistant powered by Google Gemini** that only recommends titles in the catalogue (answers in English or Sinhala)
- Account management: edit profile, change password, cancel subscription, delete account
- Secure password reset by email (hashed, time-limited tokens)
- Fully responsive, accessible UI with toasts, skeleton loaders and empty states

**For admins**
- Dashboard with live stats, revenue chart, plan breakdown and CSV export of transactions
- Full CRUD for titles (poster upload, cast picker, trailer validation, free-to-watch flag)
- Manage genres and cast members (with photos)
- Activate / deactivate / delete members
- Inbox for contact-form enquiries

## 🛠️ Tech Stack

| Layer     | Technologies |
|-----------|--------------|
| Frontend  | React 19, Vite, React Router 7, Tailwind CSS v4, Axios, Swiper, Recharts, Sonner, Lucide icons, Stripe Elements |
| Backend   | Node.js, Express 5, Mongoose 9, JWT, bcrypt, Multer, Nodemailer, Helmet, express-rate-limit |
| Services  | MongoDB Atlas, Stripe (test mode), Google Gemini API |

## 🏗️ Architecture highlights

- **Server-authoritative payments** - the server sets the price, creates the Stripe PaymentIntent and verifies its status, owner and amount before activating a plan. Each PaymentIntent is stored with a unique index, so a payment can never be counted twice.
- **Security** - JWT auth with active-account checks on every request, bcrypt password hashing, Helmet headers, CORS allow-list, rate limiting on login/register/password reset/chatbot, input validation, regex escaping for search and a central error handler that hides internals in production.
- **Performance** - route-level code splitting (`React.lazy`), the charts library loads only when the admin opens analytics, lazy-loaded images.
- **Clean frontend structure** - a shared Axios client (auth header + global session-expiry handling), a small `useApi` data hook, route guards (`ProtectedRoute`, admin-only routes) and reusable UI components.

```
Movie_Hub/
├── backend/
│   ├── config/        # subscription plans (single source of truth for prices)
│   ├── controllers/   # route handlers
│   ├── middleware/    # auth, uploads, error handling
│   ├── models/        # Mongoose schemas
│   ├── routes/        # Express routers
│   ├── scripts/       # seed data, create admin, fetch actor photos
│   └── server.js
└── frontend/
    └── src/
        ├── components/   # Navbar, MovieCard, Chatbot, route guards, ...
        ├── context/      # AuthProvider
        ├── hooks/        # useAuth, useApi
        ├── lib/          # API client, helpers, plan data
        └── pages/        # route pages (+ pages/admin/*)
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A MongoDB database (free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works)
- [Stripe](https://dashboard.stripe.com/test/apikeys) test keys and a [Gemini API key](https://aistudio.google.com/app/apikey) (optional - the app runs without them, but payments / the assistant are disabled)

### 1. Clone
```bash
git clone https://github.com/Pubudugunawardhana/Movie_Hub.git
cd Movie_Hub
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env      # then fill in your values
npm run seed              # sample genres, cast, titles + demo accounts
npm run dev               # http://localhost:5000
```

### 3. Frontend
```bash
cd ../frontend
npm install
cp .env.example .env.local   # set VITE_API_URL and VITE_STRIPE_PUBLISHABLE_KEY
npm run dev                  # http://localhost:5173
```

### Demo accounts (created by `npm run seed`)
| Role  | Email                | Password   |
|-------|----------------------|------------|
| Admin | `admin@moviehub.com` | `admin123` |
| User  | `demo@moviehub.com`  | `demo1234` |

> Change these before deploying anywhere public. `npm run create-admin` creates or promotes an admin using `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

### Test payment
Use Stripe's test card **4242 4242 4242 4242** with any future expiry date and any CVC.

## ☁️ Deployment

| Part | Host |
|------|------|
| Frontend (`frontend/`) | [Vercel](https://vercel.com) - `vercel.json` rewrites all routes to the SPA |
| API (`backend/`) | [Render](https://render.com) free web service, configured in [`render.yaml`](render.yaml) |
| Database | MongoDB Atlas |

> The API runs on Render's free tier, so the first request after a period of inactivity can take ~30-60 seconds while the server wakes up.

## 📡 API overview

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| POST | `/api/auth/forgot-password` · PUT `/api/auth/reset-password/:token` | Public |
| GET | `/api/movies`, `/api/movies/:id`, `/api/movies/search?query=&language=` | Public |
| POST / PUT / DELETE | `/api/movies` | Admin |
| GET / POST / DELETE | `/api/reviews` | Public read, user write |
| GET / PUT / DELETE | `/api/users/profile` | User |
| GET · PUT · DELETE | `/api/users`, `/api/users/:id/status`, `/api/users/:id` | Admin |
| GET | `/api/payment/plans` | Public |
| POST | `/api/payment/create-payment-intent`, `/api/payment/confirm`, `/api/payment/cancel` | User |
| GET / DELETE | `/api/transactions` | Admin |
| CRUD | `/api/categories`, `/api/actors`, `/api/enquiries` | Admin (public reads / submit) |
| POST | `/api/chatbot` | Public (rate limited) |
| GET | `/api/health` | Public |

## 📄 License

ISC - built as a portfolio project. Movie trailers are embedded from YouTube and belong to their respective owners.
