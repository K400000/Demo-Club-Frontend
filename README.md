# Club Management System (Full-Stack)

A full-stack club management web application covering backend API development, database schema design, authentication, frontend SPA, and production deployment.

## Live Demo
- **Frontend (Vercel):** https://demo-club-frontend.vercel.app
- **Backend API (Render):** https://club-api-0jf4.onrender.com
- **API Docs (Swagger):** https://club-api-0jf4.onrender.com/api-docs
- **Health Check:** https://club-api-0jf4.onrender.com/health

## Tech Stack
- **Frontend:** Vue 3 (Composition API), TypeScript, Vue Router, Axios, Tailwind CSS, Vite
- **Backend:** Node.js, Express.js, PostgreSQL, Prisma ORM
- **Auth & Security:** JWT (Access & Refresh Tokens via HttpOnly Cookies), `helmet`, CORS whitelist, `bcrypt`, Zod validation
- **Logging & Docs:** `pino-http` (Request ID & structured logging), Swagger UI
- **Deployment:** Vercel (Frontend), Render (Backend), Supabase (Database)

## Key Features
- **Authentication & Authorization:** Login, token refresh, and logout using HttpOnly cookies (`SameSite=None`, `Secure` in production) for cross-origin support between Vercel and Render.
- **Member Registration:** Create a member account and select a club before signing in.
- **Clubs CRUD & Detail View:** Create, read, update, and delete clubs with a dedicated detail page (`/clubs/:id`) and edge-case handling (invalid ID, 404 Not Found).
- **Events:** Paginated event search, event details, registration, and (for admins) event creation, editing, and deletion.
- **Club Roster:** Club details include paginated member lists and activities.
- **Search & Debounce:** Club search filtering with a 350ms debounce and automatic reset to page 1 to prevent unnecessary API calls.
- **UX Polish:** Custom global toast notifications (composable), modal dismissal via `Escape` or backdrop click, duplicate submit/delete prevention using `disabled` states, and a mobile-responsive layout.

## Architecture & Engineering Highlights
- **Layered Backend:** Clean separation of Routes, Controllers, Middleware (`errorHandler`), Config, and Utilities (`AppError`).
- **SPA Rewrite:** Configured `vercel.json` to handle refreshes on dynamic routes (`/clubs/:id`) and prevent 404 errors.
- **Production Observability:** Added a `/health` endpoint to verify PostgreSQL connectivity and structured request logging via `pino-http`.

## Getting Started (Local Development)

### Backend
```bash
git clone <your-backend-repo-url>
cd club-api
npm install
cp .env.example .env
# Set DATABASE_URL, JWT secrets, and CORS_ORIGIN=http://localhost:5173
npm run dev
```

### Frontend
```bash
git clone <your-frontend-repo-url>
cd <your-frontend-folder>
npm install
cp .env.example .env
# ตั้งค่า VITE_API_BASE_URL=http://localhost:3000
npm run dev
```

## Demo Account
- **Email:** `test@gmail.com`
- **Password:** `test1234`
*(Note: Render free tier may spin down after inactivity; the first request can take ~30–50 seconds.)*

## Screenshots
| Clubs List & Search | Club Detail & Toast |
| :---: | :---: |
| ![Clubs List](docs/images/clubs-list.png) | ![Club Detail](docs/images/club-detail.png) |

![Swagger API Docs](docs/images/swagger-docs.png)