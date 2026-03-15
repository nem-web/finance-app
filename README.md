# FinanceApp — Multi-Currency Personal Finance Manager

A modern, full-stack personal finance management application with multi-currency support. Track income, expenses, savings, budgets, and financial insights — all in your preferred currency.

---

## Features

- 💰 **Multi-currency support** — USD, INR, EUR, GBP, JPY, CAD, AUD, SGD
- 📊 **Dashboard** — Income/expense overview, pie charts, bar charts, recent transactions
- 🧾 **Transactions** — Full CRUD with filters (type, category, date range, search)
- 📁 **Categories** — Custom income & expense categories
- 📅 **Budgets** — Monthly budgets with real-time spending progress
- 📈 **Reports** — Monthly trends, category breakdown, savings summary
- 🌙 **Dark mode** — Persisted toggle
- 📱 **Responsive** — Mobile and desktop layouts
- 🔐 **Secure** — JWT auth, bcrypt hashing, input validation

---

## Tech Stack

| Layer    | Technology                            |
|----------|---------------------------------------|
| Frontend | React 18 + Vite, TailwindCSS, Recharts |
| Backend  | FastAPI (Python), SQLAlchemy          |
| Database | SQLite (dev) / PostgreSQL (prod)      |
| Auth     | JWT (python-jose), bcrypt (passlib)   |
| Deploy   | Docker + docker-compose               |

---

## Quick Start (Docker)

```bash
# 1. Clone the repo
git clone https://github.com/nem-web/finance-app.git
cd finance-app

# 2. Start everything
docker-compose up --build

# 3. Open http://localhost in your browser
```

---

## Local Development

### Backend

**Prerequisites:** Python 3.12+

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and set a strong SECRET_KEY

# Start the server
uvicorn main:app --reload --port 8000
```

API available at: http://localhost:8000  
Interactive docs: http://localhost:8000/docs

### Frontend

**Prerequisites:** Node.js 18+

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# VITE_API_URL=http://localhost:8000

# Start dev server
npm run dev
```

App available at: http://localhost:5173

---

## Environment Variables

### Backend (`backend/.env`)

| Variable                  | Default                          | Description                    |
|---------------------------|----------------------------------|--------------------------------|
| `DATABASE_URL`            | `sqlite:///./finance.db`         | Database connection string     |
| `SECRET_KEY`              | `change-me-in-production`        | JWT signing secret (change this!) |
| `ALGORITHM`               | `HS256`                          | JWT algorithm                  |
| `ACCESS_TOKEN_EXPIRE_DAYS`| `30`                             | Token expiry in days           |
| `ALLOWED_ORIGINS`         | `http://localhost:5173,...`      | CORS allowed origins           |

For PostgreSQL: `DATABASE_URL=postgresql://user:password@host:5432/financedb`

### Frontend (`frontend/.env`)

| Variable       | Default                    | Description        |
|----------------|----------------------------|--------------------|
| `VITE_API_URL` | `http://localhost:8000`    | Backend API URL    |

---

## API Reference

| Method | Endpoint                       | Description                        |
|--------|--------------------------------|------------------------------------|
| POST   | `/api/auth/register`           | Create account                     |
| POST   | `/api/auth/login`              | Login → JWT token                  |
| GET    | `/api/auth/me`                 | Current user profile               |
| GET    | `/api/transactions`            | List transactions (with filters)   |
| POST   | `/api/transactions`            | Create transaction                 |
| PUT    | `/api/transactions/{id}`       | Update transaction                 |
| DELETE | `/api/transactions/{id}`       | Delete transaction                 |
| GET    | `/api/categories`              | List categories                    |
| POST   | `/api/categories`              | Create category                    |
| GET    | `/api/budgets`                 | List budgets                       |
| GET    | `/api/budgets/status`          | Budget status with spending        |
| POST   | `/api/budgets`                 | Create budget                      |
| GET    | `/api/reports/summary`         | Income / expense / savings totals  |
| GET    | `/api/reports/monthly`         | Last 12 months by month            |
| GET    | `/api/reports/category`        | Spending by category               |
| GET    | `/api/currencies`              | List supported currencies          |
| PUT    | `/api/users/me`                | Update profile / preferred currency|

Full interactive docs at http://localhost:8000/docs when the backend is running.

---

## Supported Currencies

| Code | Symbol | Name              |
|------|--------|-------------------|
| USD  | $      | US Dollar         |
| INR  | ₹      | Indian Rupee      |
| EUR  | €      | Euro              |
| GBP  | £      | British Pound     |
| JPY  | ¥      | Japanese Yen      |
| CAD  | CA$    | Canadian Dollar   |
| AUD  | A$     | Australian Dollar |
| SGD  | S$     | Singapore Dollar  |

---

## Deployment

### Render

1. Create a **Web Service** for the backend:
   - Build: `pip install -r requirements.txt`
   - Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - Set `DATABASE_URL` to a PostgreSQL connection string
   - Set a strong `SECRET_KEY`

2. Create a **Static Site** for the frontend:
   - Build: `npm install && npm run build`
   - Publish dir: `dist`
   - Set `VITE_API_URL` to your backend URL

### Vercel (frontend only)

```bash
cd frontend
npx vercel --prod
```

Set `VITE_API_URL` in Vercel environment settings.