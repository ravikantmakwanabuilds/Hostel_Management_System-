# Render + MongoDB Atlas Deployment Guide (Shaktikrupa Residency)

One Render "Web Service" runs everything: Express API + the built React website. One URL, no CORS problems.

## PART 1 - MongoDB Atlas (free database)
1. Go to https://www.mongodb.com/cloud/atlas -> Sign up (Google login is fine).
2. Create a project -> **Create a cluster** -> choose **M0 Free** -> provider AWS -> region **Mumbai (ap-south-1)** -> Create.
3. **Database Access** (left menu) -> Add New Database User -> username `hosteluser`, password: click *Autogenerate* and COPY it (use only letters/numbers if you type your own) -> role "Read and write to any database" -> Add User.
4. **Network Access** -> Add IP Address -> **Allow access from anywhere** (`0.0.0.0/0`) -> Confirm. (Render's IP changes, so this is needed.)
5. **Database** -> your cluster -> **Connect** -> Drivers -> copy the string:
   `mongodb+srv://hosteluser:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. Edit it: replace `<password>` with your password and add the database name before the `?`:
   `mongodb+srv://hosteluser:YourPassword@cluster0.xxxxx.mongodb.net/hostel_management?retryWrites=true&w=majority`
   If the password has symbols like `@ : / #`, URL-encode them (`@` = `%40`).

## PART 2 - Test Atlas from your own PC (and load demo data)
1. In `backend` folder create `.env` (copy `.env.example`) and set `MONGO_URI` to the Atlas string above.
2. In a terminal inside `backend`:
   ```
   npm install
   npm run seed
   npm run dev
   ```
   You should see `MongoDB connected`. `npm run seed` creates the demo users, rooms, fees and complaints **in Atlas**.
3. Login: admin@hostel.com / Admin@123, warden@hostel.com / Warden@123, student@hostel.com / Student@123.
   (Change these passwords after the first login on a real deployment.)

## PART 3 - Upload the project to GitHub
1. Create a free account at https://github.com and a **new repository** `hostel-management` (Private is fine).
2. Open a terminal in the project root folder (the one that contains `backend`, `frontend`, `package.json`, `render.yaml`):
   ```
   git init
   git add .
   git commit -m "Hostel Management System"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/hostel-management.git
   git push -u origin main
   ```
   `.gitignore` already excludes `.env` and `node_modules`, so your passwords are NOT uploaded. Never upload `.env`.

## PART 4 - Deploy on Render
1. https://render.com -> Sign up with GitHub.
2. **New +** -> **Web Service** -> connect your `hostel-management` repo.
3. Fill in:
   - Name: `shaktikrupa-hostel`
   - Region: Singapore (closest to India)
   - Branch: `main`
   - Root Directory: *(leave empty)*
   - Runtime: **Node**
   - Build Command: `npm run build`
   - Start Command: `npm start`
   - Instance type: **Free**
4. **Environment Variables** -> Add:
   | Key | Value |
   |---|---|
   | `MONGO_URI` | your full Atlas string (with database name `hostel_management`) |
   | `JWT_SECRET` | any long random text, 32+ characters |
   | `NODE_VERSION` | `20` |
5. Advanced -> Health Check Path: `/api/health`. Click **Create Web Service**.
6. Wait 3-6 minutes. Logs must end with `MongoDB connected` and `Server running on port ...`.
7. Open the URL `https://shaktikrupa-hostel.onrender.com` -> website opens; `/login` is the dashboard login.

(Alternative: with `render.yaml` in the repo, use **New + -> Blueprint** and Render fills these settings automatically; you only paste `MONGO_URI`.)

## PART 5 - After deployment
- Free Render sleeps after ~15 minutes of no visits; the first visit then takes ~30-60 seconds. Open the site once before your presentation.
- Updating: change code -> `git add . && git commit -m "update" && git push`. Render redeploys automatically.
- Seed data is already in Atlas from Part 2. Do not run `seed:force` on real data (it wipes everything).

## Troubleshooting
| Problem | Fix |
|---|---|
| Log: `MongoDB connection failed ... bad auth` | Wrong username/password in `MONGO_URI`. Re-copy the password; encode symbols. |
| Log: `ReplicaSetNoPrimary` / timeout | Atlas Network Access must include `0.0.0.0/0`. |
| Log: `Set MONGO_URI and JWT_SECRET` | Add both variables in Render -> Environment, then Manual Deploy. |
| Build fails: `vite: not found` | Build Command must be exactly `npm run build` (it installs dev tools too). |
| Page refresh shows "Route not found" | Make sure you deployed the root folder (Root Directory empty) so `frontend/dist` is built. |
| Login says invalid | You did not run `npm run seed` against Atlas (Part 2). |
| Website rooms show no live rent | Database has no rooms yet - run the seed or add rooms from the dashboard. |
