# IssueFlow — Issue Tracker

A full-stack issue tracking application with CRUD operations, JWT authentication, search/filter, pagination, and export features.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS |
| State | Zustand (auth + issues) |
| Backend | Express.js |
| Database | MySQL 8+ |
| Auth | JWT (jsonwebtoken + bcryptjs) |

---

## Project Structure

```
issue-tracker/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js       # MySQL pool + table init
│   │   ├── controllers/
│   │   │   ├── authController.js # Register, login, me
│   │   │   └── issueController.js# Full CRUD + export + comments
│   │   ├── middleware/
│   │   │   └── auth.js           # JWT verify middleware
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   └── issues.js
│   │   └── index.js              # Express app entry
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── auth/             # ProtectedRoute
    │   │   ├── issues/           # IssueRow, IssueFilters, IssueFormModal, Pagination
    │   │   ├── layout/           # Sidebar, AppLayout
    │   │   └── ui/               # Avatar, Badge, Modal, ConfirmDialog, Skeleton
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── IssuesPage.jsx
    │   │   └── IssueDetailPage.jsx
    │   ├── store/
    │   │   ├── authStore.js      # Zustand auth store (persisted)
    │   │   └── issueStore.js     # Zustand issues store
    │   └── utils/
    │       ├── api.js            # Axios instance with interceptors
    │       └── helpers.js        # Status/priority configs, date formatters
    ├── tailwind.config.js
    └── vite.config.js
```

---

## Prerequisites

- **Node.js** v18+
- **MySQL** 8.0+
- **npm** or **yarn**

---

## Setup Instructions

### 1. Clone / Extract the project

```bash
cd issue-tracker
```

### 2. MySQL Database Setup

Log into MySQL and create the database:

```sql
CREATE DATABASE issue_tracker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

> The application will **automatically create all tables** on first run via `initializeDatabase()`.

### 3. Backend Setup

```bash
cd backend
npm install
```

Copy the env example and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=issue_tracker
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The server starts at `http://localhost:5000`.  
On first start, all MySQL tables are created automatically.

### 4. Frontend Setup

```bash
cd ../frontend
npm install
npm run dev
```

The frontend starts at `http://localhost:5173`.

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user (auth required) |

### Issues (all require JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/issues` | List issues (paginated, filtered) |
| POST | `/api/issues` | Create issue |
| GET | `/api/issues/:id` | Get single issue + comments |
| PUT | `/api/issues/:id` | Update issue |
| DELETE | `/api/issues/:id` | Delete issue |
| POST | `/api/issues/:id/comments` | Add comment |
| GET | `/api/issues/export` | Export as JSON or CSV |
| GET | `/api/issues/users` | List all users (for assignee dropdown) |

### Query Parameters for GET /api/issues
```
page=1&limit=10&search=bug&status=open&priority=high&severity=major&sort=created_at&order=desc
```

---

## Features

### Core
- ✅ Create / Read / Update / Delete issues
- ✅ Issue fields: title, description, status, priority, severity, tags, assignee
- ✅ Status workflow: Open → In Progress → Resolved → Closed
- ✅ Confirmation prompts for Resolve, Close, Delete actions
- ✅ Issue comments with user avatars
- ✅ Status counts on dashboard (Open, In Progress, Resolved, Closed)
- ✅ Visual badges with color coding for status/priority/severity
- ✅ Debounced search (400ms) optimizing API calls during typing
- ✅ Advanced filters: status, priority, severity, sort order
- ✅ Pagination with page numbers
- ✅ Export to CSV and JSON

### Authentication
- ✅ User registration with name, email, password
- ✅ Secure password hashing with bcryptjs (12 rounds)
- ✅ JWT authentication (7 day expiry)
- ✅ Protected routes — redirects to login if unauthenticated
- ✅ Persistent login via Zustand persist middleware
- ✅ Auto logout on 401 response

### UI/UX
- ✅ Light theme with Indigo/brand color palette
- ✅ Syne + Plus Jakarta Sans typography
- ✅ Skeleton loading states
- ✅ Toast notifications (success/error)
- ✅ Smooth animations (fade-in, scale-in, slide-in)
- ✅ Responsive sidebar layout
- ✅ Keyboard shortcut: Escape closes modals, Ctrl+Enter submits comments
- ✅ Random avatar colors per user

---

## Environment Variables Reference

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Backend port |
| `DB_HOST` | `localhost` | MySQL host |
| `DB_PORT` | `3306` | MySQL port |
| `DB_USER` | `root` | MySQL user |
| `DB_PASSWORD` | — | MySQL password |
| `DB_NAME` | `issue_tracker` | Database name |
| `JWT_SECRET` | — | Secret for signing JWTs (use a long random string) |
| `JWT_EXPIRES_IN` | `7d` | JWT expiry duration |
| `CLIENT_URL` | `http://localhost:5173` | Frontend URL for CORS |

---

## Production Build

```bash
# Build frontend
cd frontend
npm run build
# Serve dist/ with nginx or any static host

# Backend — just run
cd backend
npm start
```

For deployment, set `NODE_ENV=production` and update `CLIENT_URL` in `.env` to your deployed frontend URL.
