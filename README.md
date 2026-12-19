# TaskFlow — Task Management Application

A full-stack internship project with user registration/login, protected task CRUD APIs, task status and priority tracking, search/filter, and a responsive dashboard.

## Technology
- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Node.js and Express
- Database: MongoDB with Mongoose
- Authentication: bcrypt password hashing and JWT in an HTTP-only cookie

## Requirements
- Node.js 18 or later
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Run locally (Windows PowerShell)
1. Extract this ZIP.
2. Open PowerShell in the extracted `task-management-app` folder.
3. Install packages:
   ```powershell
   npm.cmd install
   ```
4. Create your environment file:
   ```powershell
   Copy-Item .env.example .env
   ```
5. Open `.env` and set `MONGODB_URI` and a private `JWT_SECRET`.
   - Local MongoDB: `mongodb://127.0.0.1:27017/task_management_app`
   - MongoDB Atlas: paste your own Atlas connection string.
6. Start the app:
   ```powershell
   npm.cmd start
   ```
7. Open **http://localhost:3000** in your browser.

The app starts only after it connects to MongoDB. If MongoDB is not installed/running locally, use MongoDB Atlas or install/start MongoDB Community Server.

## Features
- Register, sign in and sign out
- Passwords are hashed before storage
- Each account can only access its own tasks
- Create, read, update and delete tasks
- Status: Pending, In Progress, Completed
- Priority: Low, Medium, High
- Due dates, keyword search and status filter
- Dashboard task counts
- Responsive layout for mobile and desktop

## API routes
| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Sign out |
| GET | `/api/auth/me` | Current user |
| GET | `/api/tasks` | List/search/filter own tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update own task |
| DELETE | `/api/tasks/:id` | Delete own task |

## Before deployment
- Set `MONGODB_URI` to a hosted MongoDB database.
- Set a long, random `JWT_SECRET`.
- Set `NODE_ENV=production`.
- Deploy the Node.js app to a host that supports Express.
- Do not upload `.env` or `node_modules` to GitHub.
