# finance-app

## Frontend Setup

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
cd frontend
npm install
```

### Development

```bash
npm run dev
```

The app will be available at http://localhost:5173

### Build

```bash
npm run build
```

### Environment Variables

Copy `.env.example` to `.env` and set:

```
VITE_API_URL=http://localhost:8000
```

## Full Stack Setup

1. Start the backend (see backend setup instructions above)
2. Start the frontend:
   ```bash
   cd frontend && npm run dev
   ```
3. Open http://localhost:5173 in your browser

## Architecture

### Frontend Stack
- **React 18** with Vite for fast development
- **TailwindCSS** with dark mode support
- **Recharts** for financial charts and visualizations
- **React Router v6** for client-side routing
- **Axios** for API communication with JWT interceptors
- **React Hook Form** for form handling and validation
- **date-fns** for date formatting
- **lucide-react** for icons

### Pages
- **Dashboard** – Overview with income/expense stats, charts, recent transactions
- **Transactions** – Full CRUD with search and filters
- **Categories** – Manage income/expense categories
- **Budgets** – Monthly budget tracking with progress indicators
- **Reports** – Charts and analytics with date range filtering
- **Settings** – Profile, currency preferences, and password management