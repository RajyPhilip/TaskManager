# TaskFlow — MERN Stack Task Management App

A full-stack MERN (MongoDB, Express, React, Node.js) task management application with JWT authentication, Context API state management, CSS Modules styling, `localStorage` persistence/caching, and single-project Vercel deployment.

---

## Features

### Core Features
- **Authentication**: Register, Sign In (JWT + bcrypt), and Guest Mode (`localStorage` only)
- **Add Task**: Title input with validation, priority, category, due date, and tags
- **Display Tasks**: Clean responsive list with live status counts
- **Mark Complete**: Toggle completion status with instant optimistic UI updates
- **Delete Task**: Remove individual tasks or bulk clear completed tasks
- **Filter Tasks**: Filter by `All`, `Active`, or `Completed`
- **Persist Data**: Synced to MongoDB when signed in + cached/persisted in `localStorage`

### Bonus Features
- **Edit Existing Tasks**: Inline editor (`Esc` to cancel) for title, priority, category, due date, and tags
- **Due Dates**: Visual indicators for Overdue, Due Today, and Upcoming
- **Sorting**: Sort by Newest, Due Date, or Priority
- **Categories & Tags**: Filter by category, search by title/category/tag
- **Dark Mode**: Light/Dark theme toggle persisted in `localStorage`

---

## Project Structure

```text
TaskManager/
├── vercel.json              # Routes /api/* to Express serverless fn & /* to Vite build
├── package.json             # Root helper scripts
├── client/                  # React + Vite + CSS Modules frontend
│   ├── vite.config.js       # Proxies /api to http://localhost:5000 in dev
│   └── src/
│       ├── context/         # ThemeContext, AuthContext, TaskContext
│       ├── services/        # Fetch API wrapper with JWT auth
│       ├── utils/           # Safe localStorage & task filtering/sorting helpers
│       └── components/      # Modular components with *.module.css
└── server/                  # Express + Mongoose backend
    ├── .env.example
    └── src/
        ├── config/db.js     # Serverless-cached MongoDB connection
        ├── middleware/      # JWT protect & centralized error handler
        ├── models/          # User & Task Mongoose schemas
        ├── controllers/     # Auth & Task CRUD controllers
        └── routes/          # /api/auth & /api/tasks routes
```

---

## 1. Local Setup

### Backend (`server/.env`)
Create `server/.env` from `server/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/taskmanager?retryWrites=true&w=majority
JWT_SECRET=your_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Google Gmail SMTP (required for email OTP registration)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_16_char_gmail_app_password
SMTP_FROM=TaskFlow <your_gmail@gmail.com>
```

> **How to get a Gmail App Password (`SMTP_PASS`):**
> 1. Enable **2-Step Verification** on your Google Account.
> 2. Visit [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), create an app password (e.g. "TaskFlow"), and paste the 16-character password (no spaces) into `SMTP_PASS`.

### Install & Run
```bash
npm run install:all

# Terminal 1 — start Express API (http://localhost:5000)
npm run dev:server

# Terminal 2 — start Vite React app (http://localhost:5173)
npm run dev:client
```

---

## 2. Git & GitHub Setup

```bash
git add .
git commit -m "feat: initial MERN TaskManager with auth, Context API, and CSS Modules"
```

Create a new repository on GitHub (without README/license), then link and push:
```bash
git remote add origin https://github.com/<your-username>/task-manager-mern.git
git push -u origin main
```

---

## 3. Deploy Live on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import your `task-manager-mern` GitHub repository.
2. Keep the **Root Directory** as `.` (the repository root — `vercel.json` handles both `client` and `server`).
3. Add **Environment Variables** in Vercel Project Settings:
   - `MONGODB_URI` — Your MongoDB Atlas connection string (ensure Network Access in MongoDB Atlas allows `0.0.0.0/0` for Vercel serverless IPs).
   - `JWT_SECRET` — A strong random secret string.
   - `JWT_EXPIRES_IN` — `7d`
   - `NODE_ENV` — `production`
   - `SMTP_HOST` — `smtp.gmail.com`
   - `SMTP_PORT` — `465`
   - `SMTP_USER` — Your Gmail address
   - `SMTP_PASS` — Your 16-character Gmail App Password
   - `SMTP_FROM` — `TaskFlow <your_gmail@gmail.com>`
4. Click **Deploy**.
   - Frontend is served at `https://<your-app>.vercel.app`
   - Backend API is served at `https://<your-app>.vercel.app/api/*` (test with `/api/health`)
