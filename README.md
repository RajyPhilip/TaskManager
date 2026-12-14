# TaskFlow — Full-Stack Task Management App

A clean, responsive, full-stack MERN (MongoDB, Express, React, Node.js) task management application with JWT authentication, Gmail SMTP OTP verification & password reset, Context API state management, CSS Modules styling, and `localStorage` persistence.

**Live App:** [https://task-manager-rosy-nine-96.vercel.app/](https://task-manager-rosy-nine-96.vercel.app/)  
**API Health Check:** [https://task-manager-rosy-nine-96.vercel.app/api/health](https://task-manager-rosy-nine-96.vercel.app/api/health)

---

## Assessment Requirements Checklist

### Core Features
- [x] **Add Task**: Create tasks with title validation (`1–200` chars), priority, category, due date, and tags ([TaskForm.jsx](client/src/components/TaskForm/TaskForm.jsx))
- [x] **Display Tasks**: Responsive task list with status badges, progress summary card, and 10-item pagination ([TaskList.jsx](client/src/components/TaskList/TaskList.jsx))
- [x] **Mark Complete**: Toggle completion status with optimistic UI updates and accessible controls ([TaskItem.jsx](client/src/components/TaskItem/TaskItem.jsx))
- [x] **Delete Task**: Remove individual tasks or bulk-clear all completed tasks ([TaskContext.jsx](client/src/context/TaskContext.jsx), [TaskControls.jsx](client/src/components/TaskControls/TaskControls.jsx))
- [x] **Filter Tasks**: Filter by **All**, **Active**, or **Completed** with live counters ([TaskControls.jsx](client/src/components/TaskControls/TaskControls.jsx))
- [x] **Persist Data**: Tasks and theme persist in `localStorage` ([storage.js](client/src/utils/storage.js)), and sync to MongoDB when signed in

### Technical Requirements
- [x] **Functional Components & Hooks**: Built with React functional components, `useState`, `useEffect`, `useMemo`, `useCallback`, `useContext`, and custom hooks (`useAuth`, `useTasks`, `useTheme`, `useDebounce`)
- [x] **State Management (Context API)**: Separated into `AuthContext`, `TaskContext`, and `ThemeContext` ([client/src/context/](client/src/context/))
- [x] **CSS Modules Styling**: Component-scoped `*.module.css` files paired with Light/Dark CSS custom properties in [global.css](client/src/styles/global.css)
- [x] **Edge Cases & Validation**:
  - Empty task list & empty search/filter result states
  - Client & server validation for task titles, emails, passwords, and 6-digit OTPs
  - Optimistic UI rollback + dismissible error banner on failed API calls
  - Safe `localStorage` wrapper (`try/catch`) for restricted/private browsing contexts

### Bonus Features
- [x] **Edit Existing Tasks**: Inline task editor (`Esc` to cancel) for title, priority, category, due date, and tags ([TaskItem.jsx](client/src/components/TaskItem/TaskItem.jsx))
- [x] **Due Dates**: Date picker with **Overdue**, **Due Today**, and **Upcoming** status badges ([taskHelpers.js](client/src/utils/taskHelpers.js))
- [x] **Sort Tasks**: Sort by **Newest**, **Due Date**, or **Priority** (`High → Medium → Low`)
- [x] **Categories & Tags**: Category selector (`General`, `Work`, `Personal`, `Study`, `Urgent`), up to 5 comma-separated tags per task, category filter, and `300ms` debounced search across title, category, and tags ([useDebounce.js](client/src/hooks/useDebounce.js))
- [x] **Dark Mode Toggle**: Persistent Light/Dark theme toggle in the header ([ThemeContext.jsx](client/src/context/ThemeContext.jsx))

### Additional Production Features
- **Authentication & Security**: Sign In, Sign Up with 6-digit **Gmail SMTP OTP** email verification, **Forgot Password** reset via 6-digit email OTP, `bcryptjs` password hashing, and JWT sessions
- **Guest Mode**: Instant browser-only (`localStorage`) mode so evaluators can test every feature without registering
- **Pagination**: `10` tasks per page with automatic page reset on filter/search changes and safe clamping on deletion
- **Overview Progress Card**: Live `Total`, `Active`, and `Done` counters with a completion progress bar

---

## Project Structure

```text
TaskManager/
├── vercel.json                        # Vercel build & /api/* -> /api/index rewrites
├── package.json                       # Root scripts & backend runtime deps for Vercel
├── api/
│   └── index.js                       # Vercel serverless entry point exporting Express app
├── client/                            # React + Vite + CSS Modules frontend
│   ├── index.html                     # Title "TaskFlow" & SVG favicon link
│   ├── package.json
│   ├── vite.config.js                 # Dev proxy (/api -> http://localhost:5000)
│   ├── public/
│   │   └── favicon.svg                # Custom TaskFlow checklist SVG icon
│   └── src/
│       ├── main.jsx
│       ├── App.jsx / App.module.css   # Responsive 2-column workspace & summary card
│       ├── styles/global.css          # Theme tokens (Light/Dark) & base styles
│       ├── hooks/useDebounce.js       # Reusable debounce hook (300ms search)
│       ├── context/                   # AuthContext, TaskContext, ThemeContext
│       ├── services/api.js            # Fetch wrapper with JWT auth & error handling
│       ├── utils/                     # storage.js, taskHelpers.js
│       └── components/
│           ├── Header/                # Glass header, sync status, theme & logout controls
│           ├── Auth/                  # Split-screen Sign In, OTP Register, Forgot Password, Guest
│           ├── TaskForm/              # Task creation with validation & metadata
│           ├── TaskControls/          # Status tabs, debounced search, category & sort
│           ├── TaskList/              # Empty states, list & 10-item pagination bar
│           └── TaskItem/              # Memoized task row with inline editing
└── server/                            # Express + MongoDB (Mongoose) backend
    ├── .env.example
    └── src/
        ├── app.js                     # Express app, CORS, JSON, routes, error handler
        ├── index.js                   # Local server startup
        ├── config/db.js               # Cached MongoDB connection (defaults to taskmanager DB)
        ├── middleware/                # JWT protect & centralized errorHandler
        ├── models/                    # User, Task, OtpVerification, PasswordReset
        ├── services/mailer.js         # Nodemailer Gmail SMTP OTP email service
        ├── controllers/               # authController, taskController
        ├── routes/                    # /api/auth, /api/tasks
        └── utils/asyncHandler.js
```

---

## API Reference

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & MongoDB connection health check |
| `POST` | `/api/auth/register/request-otp` | Public | Send 6-digit verification OTP to email |
| `POST` | `/api/auth/register/verify-otp` | Public | Verify OTP, create user, return JWT |
| `POST` | `/api/auth/forgot-password/request-otp` | Public | Send 6-digit password reset OTP |
| `POST` | `/api/auth/forgot-password/reset` | Public | Verify OTP and set new password |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Fetch current authenticated user |
| `GET` | `/api/tasks` | Bearer JWT | Get all tasks for current user |
| `POST` | `/api/tasks` | Bearer JWT | Create a new task |
| `PATCH` | `/api/tasks/:id` | Bearer JWT | Update task fields or completion status |
| `DELETE` | `/api/tasks/:id` | Bearer JWT | Delete a task |
| `DELETE` | `/api/tasks/completed` | Bearer JWT | Delete all completed tasks |

---

## Local Development Setup

### 1. Environment Variables (`server/.env`)
Create `server/.env` from `server/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/taskmanager?retryWrites=true&w=majority
MONGODB_DB=taskmanager
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Google Gmail SMTP (use a 16-character Gmail App Password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your_gmail@gmail.com
SMTP_PASSWORD=your_16_char_gmail_app_password
SMTP_FROM_NAME=TaskFlow
SMTP_FROM_EMAIL=your_gmail@gmail.com
SMTP_USE_TLS=true
SMTP_TIMEOUT_SECONDS=15
```

> **Gmail App Password Setup:** Enable **2-Step Verification** on your Google Account, then generate a 16-character App Password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).

### 2. Install & Run
```powershell
npm run install:all

# Terminal 1 — Express API (http://localhost:5000)
npm run dev:server

# Terminal 2 — React + Vite client (http://localhost:5173)
npm run dev:client
```

---

## Deployment on Vercel

1. Import the GitHub repository in [vercel.com/new](https://vercel.com/new) with **Root Directory** kept empty (`.`) and **Framework Preset** as **Other**.
2. Add the same environment variables (`MONGODB_URI`, `MONGODB_DB`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV=production`, and `SMTP_*`) in **Vercel → Settings → Environment Variables**.
3. Ensure `0.0.0.0/0` is active in MongoDB Atlas **Network Access**.
4. Push to `main` — Vercel automatically builds `client/dist` and deploys [api/index.js](api/index.js) as a serverless function.
