# Task Management Application

A responsive full-stack task manager built with Node.js, Express, MongoDB, and vanilla JavaScript.

## Features
- User registration, login, logout, and protected API routes
- Password hashing with bcrypt and signed JWT session cookies
- Create, read, update, and delete personal tasks
- Task status tracking: To do, In progress, Completed
- Priority, due dates, search, and sorting
- Responsive dashboard for desktop and mobile
- Vercel serverless deployment configuration

## Run locally
1. Install Node.js 18 or newer.
2. Open this folder in VS Code / terminal.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Add your MongoDB Atlas connection string and a long random `JWT_SECRET` to `.env`.
6. Run `npm start`.
7. Open `http://localhost:3000`.

## MongoDB Atlas setup
Create a free cluster and database user in MongoDB Atlas. In Network Access, allow access from your deployment environment (for a quick learning deployment, Atlas may require `0.0.0.0/0`; use a strong database password and never share the URI). Put the connection string in `MONGODB_URI`.

## Deploy to Vercel
1. Push this project folder to a GitHub repository.
2. Import that repository into Vercel.
3. In Vercel Project Settings → Environment Variables, add `MONGODB_URI`, `JWT_SECRET`, and `NODE_ENV=production`.
4. Redeploy after adding environment variables.
5. Open the deployed URL and test registration, login, task creation, status updates, edit and delete.

Do not commit `.env` or share secrets. This project has not been deployed to your accounts; GitHub and Vercel access must be completed by the account owner.
