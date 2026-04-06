# FreshPlate — Food ordering (MERN)

Full-stack food ordering app: **MongoDB**, **Express**, **React (Vite)**, **Node.js**, with **JWT** auth, **bcryptjs** passwords, **Tailwind CSS**, **Axios**, **React Context** (auth + cart), and **Lucide React** icons.

## Features

- **Auth**: Register, login, JWT on protected routes; **bcryptjs** password hashing.
- **Roles**: Logged-in users can checkout and view **My orders**; **admins** use the **Dashboard** for foods CRUD and all orders + status updates.
- **Public menu**: Search, category + min rating filters, sort by price/rating; responsive UI.
- **Cart**: Add/remove, quantities, **localStorage** persistence, live totals.
- **Orders**: Checkout creates orders; users see history; admins manage status.
- **INR**: Prices display in **Indian Rupees** (`en-IN` formatting).

## Prerequisites

- Node.js 18+
- MongoDB running locally or a connection string (MongoDB Atlas).

## Run everything (from project root)

```bash
# First time: installs root + backend + frontend deps
npm install

# Set backend/.env (copy from .env.example): MONGODB_URI, JWT_SECRET, CLIENT_URL
npm run seed
npm run dev
```

This starts the API on port **5000** and Vite on **5173** (proxy sends `/api` to the backend).

## Backend only

```bash
cd backend
cp .env.example .env
# Edit .env: MONGODB_URI, JWT_SECRET, CLIENT_URL
npm install
npm run seed
npm run dev
```

Default seed **admin** (change in `.env` before seeding if you like):

- Email: `admin@foodorder.com`
- Password: `admin123`

## Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The Vite dev server proxies `/api` to `http://localhost:5000`.

For a **production build** pointing at a **separate** API host, set `VITE_API_URL` to that API origin (no trailing slash). **Do not** use `http://localhost:5000` on Vercel — that causes **Network Error** in the browser.

## Deploy on Vercel (frontend + API together)

This repo includes `vercel.json` and `api/index.mjs` so the Express app runs as a **serverless function** and the Vite app is static. Requests use **relative** `/api/...` URLs (leave **`VITE_API_URL` unset** in Vercel).

1. Push the project to GitHub and **Import** it in [Vercel](https://vercel.com). Use the **repository root** (do not set “Root Directory” to `frontend` only).
2. In **Settings → Environment Variables** (Production + Preview), add:
   - **`MONGODB_URI`** — your Atlas connection string.
   - **`JWT_SECRET`** — long random string.
   - **`CLIENT_URL`** — your live site URL, e.g. `https://your-project.vercel.app` (no trailing slash). After you add a custom domain, include it too, comma-separated: `https://your-project.vercel.app,https://www.example.com`.
   - **`ALLOW_VERCEL_PREVIEWS`** — set to `true` if you want **Preview** deployments (`*.vercel.app`) to call the API without listing every preview URL in `CLIENT_URL`.
3. Deploy. After the first successful deploy, confirm **`CLIENT_URL`** matches the exact URL you open in the browser (including `https`). Redeploy if you change env vars.
4. **Avoid network errors**: Do **not** set `VITE_API_URL` to `localhost` on Vercel. For this setup, leave `VITE_API_URL` empty so the app calls `/api` on the **same** host as the page.

Optional: run `npm run seed` **locally** with `MONGODB_URI` in `backend/.env` to create the admin user and sample menu (or use Atlas UI).

## API overview

| Method | Path | Access |
|--------|------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | JWT |
| GET | `/api/foods` | Public (query: `search`, `category`, `minRating`, `sortBy`) |
| GET | `/api/foods/:id` | Public |
| POST/PUT/DELETE | `/api/foods`… | Admin + JWT |
| POST | `/api/orders` | User + JWT |
| GET | `/api/orders/my` | User + JWT |
| GET | `/api/orders` | Admin + JWT |
| PATCH | `/api/orders/:id/status` | Admin + JWT |

## Project layout

- `backend/`: `models/`, `controllers/`, `routes/`, `middleware/`, `scripts/seed.js`
- `frontend/src/`: `pages/`, `components/`, `context/`, `lib/api.js`
