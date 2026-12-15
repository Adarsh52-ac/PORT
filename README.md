# Portify — AI-Powered Automated Portfolio Website Builder

**Tagline:** *Your Profile. Your Story. Your Portfolio. In Minutes.*

Portify is a full-stack SaaS web application built with React, Vite, Tailwind CSS, Node.js, Express, and MongoDB that enables professionals, students, developers, freelancers, and executives to generate, customize, and publish responsive portfolio websites without writing code.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router DOM, Axios, React Hook Form, Framer Motion, Lucide React
- **Backend:** Node.js, Express.js, JWT, bcryptjs, Helmet, Express Rate Limit, Express Validator, Multer, PDFKit
- **Database:** MongoDB Atlas / Mongoose ODM (with `mongodb-memory-server` fallback in development if no local/Atlas MongoDB is reachable)
- **Integrations:** Cloudinary (image uploads), OpenAI API (AI content generation), Nodemailer (email verification, password reset & contact form)

## Project Structure

```
portfolio/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Auth, Portfolio, Template, AI, Analytics, Upload, Admin
│   ├── middleware/      # JWT auth, admin guard, validation, error handling
│   ├── models/          # User, Portfolio, Template, PortfolioAnalytics, Report, Notification
│   ├── routes/          # Express REST API routes
│   ├── services/        # Email (Nodemailer) & PDF (PDFKit) services
│   ├── utils/           # JWT helper & template/admin seeder
│   ├── validators/      # Express-validator schemas
│   └── server.js
└── frontend/
    └── src/
        ├── components/  # Navbar, Footer, ProtectedRoute
        ├── context/     # AuthContext, ToastContext
        ├── dashboard/   # UserDashboard, AdminDashboard
        ├── editor/      # LivePortfolioEditor
        ├── pages/       # LandingPage, TemplatesPage, AuthPages, PortfolioWizard, PublicPortfolioPage
        ├── services/    # Axios API client
        └── templates/   # 8 distinct portfolio templates + TemplateRenderer
```

## Local Setup

1. **Backend:**
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```
   The API starts on `http://localhost:5000` and automatically seeds the 8 portfolio templates and default admin (`admin@portify.app` / `Admin@1234`).

2. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   The web app starts on `http://localhost:5173`.

## Deployment

- **Frontend (Vercel):** Set root directory to `frontend`, build command `npm run build`, output directory `dist`, and environment variable `VITE_API_URL=https://your-backend.onrender.com/api`.
- **Backend (Render):** Set root directory to `backend`, build command `npm install`, start command `npm start`, and configure `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and optional `CLOUDINARY_*`, `OPENAI_API_KEY`, and `SMTP_*` variables.
