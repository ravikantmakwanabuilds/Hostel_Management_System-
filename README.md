# Shaktikrupa Residency — Hostel Management System

A full-stack **MERN** web application to manage a hostel: rooms, students, fees and complaints, with role-based access (Admin / Warden / Student).

Owner: Raviraj Makwana · Project type: MCA college project

## MERN stack compliance

| Layer | Technology | Where |
|---|---|---|
| **M** – Database | MongoDB + Mongoose 8 | `backend/models`, `backend/server.js` |
| **E** – Backend framework | Express.js 4 | `backend/routes`, `backend/controllers`, `backend/middleware` |
| **R** – Frontend | React 18 (Vite, react-router-dom, axios) | `frontend/src` |
| **N** – Runtime | Node.js (ES modules) | `backend`, `frontend` tooling |

## Features

- Secure login (JWT, bcrypt password hashing, rate-limited auth, helmet, CORS)
- Role-based dashboards and welcome screen (Admin, Warden, Student)
- **Rooms**: add, edit, delete, allocate / vacate students (atomic capacity check; occupied rooms cannot be deleted)
- **Students**: add, edit (optional password change), delete (cleans up room, fees, complaints)
- **Fees**: create, edit, delete, mark paid; overdue highlighting
- **Complaints**: students raise complaints; staff update status, reply, delete
- Overview dashboard with occupancy, fee and complaint statistics
- **Public website** (home page before login): rooms and rent, facilities, gallery, about/rules and an **enquiry form** that saves to MongoDB
- **Enquiries page** (admin/warden): see website enquiries, change status (New, Contacted, Admitted, Closed), delete

## Folder structure

```
backend/   Express API (models, controllers, routes, middleware, scripts/seed.js)
frontend/  React app (src/App.jsx, LoginPage.jsx, services/api.js, styles)
```

## Setup (Windows CMD / any OS)

Requirements: Node.js 18+, MongoDB running locally (service "MongoDB Server").

```
cd backend
npm install
copy .env.example .env      (then edit JWT_SECRET to a long random string)
npm run seed
npm run dev
```

Open a second terminal:

```
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open http://localhost:5173 (public website). Click **Resident Login** (or go to /login) to sign in. API health check: http://localhost:5000/api/health

Production build of the frontend: `npm run build` (inside `frontend`).

## Demo accounts (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@hostel.com | Admin@123 |
| Warden | warden@hostel.com | Warden@123 |
| Student | student@hostel.com | Student@123 |
| Students | kunal@, jay@, meet@, harsh@hostel.com | Student@123 |

`npm run seed` does nothing if data already exists. `npm run seed:force` **deletes all data** and re-creates the demo data.

## Environment variables

| File | Variable | Meaning |
|---|---|---|
| backend/.env | PORT | API port (5000) |
| backend/.env | MONGO_URI | MongoDB connection string |
| backend/.env | JWT_SECRET | Long random secret for signing tokens |
| backend/.env | CLIENT_URL | Allowed frontend origin(s), comma separated |
| frontend/.env | VITE_API_URL | API base URL (default http://localhost:5000/api) |

Never commit or share `.env` files. Restart Vite after changing `frontend/.env`.

## API endpoints (all except login need `Authorization: Bearer <token>`)

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/login | public |
| GET | /api/auth/me | any user |
| POST | /api/auth/register | admin, warden (only admin may create admin/warden accounts) |
| GET | /api/dashboard | any user |
| GET | /api/public/rooms | public (room-type rent and availability for the website) |
| POST | /api/inquiries | public (website form, rate-limited) |
| GET | /api/inquiries | admin, warden |
| PATCH | /api/inquiries/:id/status | admin, warden |
| DELETE | /api/inquiries/:id | admin, warden |
| GET / POST | /api/students | admin, warden |
| PUT / DELETE | /api/students/:id | admin, warden |
| GET | /api/rooms | any user |
| POST | /api/rooms | admin, warden |
| PUT / DELETE | /api/rooms/:id | admin, warden |
| POST | /api/rooms/:id/allocate, /api/rooms/:id/vacate | admin, warden |
| GET | /api/fees | any user (students see own) |
| POST | /api/fees | admin, warden |
| PUT / DELETE | /api/fees/:id | admin, warden |
| PATCH | /api/fees/:id/pay | admin, warden |
| GET | /api/complaints | any user (students see own) |
| POST | /api/complaints | student |
| PATCH | /api/complaints/:id/status | admin, warden (status + response) |
| DELETE | /api/complaints/:id | admin, warden |

## Troubleshooting

- **Cannot connect to API** – backend is not running (`npm run dev` in `backend`) or MongoDB service is stopped.
- **Incorrect email or password** – run `npm run seed` once.
- **CORS error** – add your frontend URL to `CLIENT_URL` and restart the backend.
- **Frontend still calls the wrong URL** – fix `frontend/.env` and restart `npm run dev`.

## Website content and photos

Room rent and availability on the public website are read from the database (same data as the Rooms page). All contact details and facilities text are **sample (dummy) data** for the college project. Edit them at the top of `frontend/src/Landing.jsx` (`CONTACT`, `ROOMS`, `FACILITIES`, `RULES`).

`frontend/public/rooms/` and `frontend/public/gallery/` contain AI-generated sample images (single, double, triple room, dining hall, bathroom, gym). They are not photos of the real hostel; replace them with real photos (same file names) before presenting them as real facilities. The Dormitory card still uses an illustration. Room illustrations (`single.svg`, `double.svg`, `triple.svg`, `dormitory.svg`). To use real photos, add `single.jpg`, `double.jpg`, `triple.jpg` or `dormitory.jpg` to the same folder; the website shows the `.jpg` automatically and falls back to the illustration if it is missing. The hero and gallery use `hostel.jpg` and `hostel2.jpg` from `frontend/public/`.


## Deployment
See `DEPLOY_GUIDE.md` for MongoDB Atlas + Render step-by-step. Build: `npm run build`, start: `npm start` (one service serves API + website).
