# ⊕ HHC Dashboard
### Dynamic Home Health-Care Management System

> **Based on:** Cinar A., Salman F.S., Araz O.M., Parcaoglu M. — *"Managing Home Health-Care Services With Dynamic Arrivals During a Public Health Emergency"* — IEEE Transactions on Engineering Management, Vol. 71, 2024

A full-stack web dashboard implementing the **Dynamic Prioritized Home Health-Care Problem (DPHHP)** from the research paper. Features patient priority management, urgent arrival handling, and simulation of RA / FIH / BIH scheduling approaches with interactive Chart.js visualizations.

---

## 🚀 Features

| Feature | Description |
|---|---|
| **Patient Management** | CRUD with Type-1/Type-2 classification, priority 1–5, dynamic priority formula |
| **Urgent Arrival Handling** | Mark patients as urgent (Type-1), track elapsed days, recalculate dynamic priority |
| **Simulation Engine** | Truncated Poisson arrivals, 3 reoptimization times, 3 approaches (RA/FIH/BIH) |
| **Performance Charts** | Served/postponed patients, overtime, waiting time, emergent arrivals, prize score |
| **Auth System** | Register, login, session-based auth, role-based (admin/planner/nurse) |

---

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB + Mongoose
- **Frontend**: EJS templates, Chart.js 4, custom CSS
- **Auth**: bcryptjs + express-session
- **Dev**: nodemon, dotenv

---

## 📦 Installation & Local Setup

### Prerequisites
- Node.js v18+
- MongoDB (local) or MongoDB Atlas account

### Step 1 — Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/hhc-dashboard.git
cd hhc-dashboard
npm install
```

### Step 2 — Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/hhc_dashboard
SESSION_SECRET=your_super_secret_key_change_this
NODE_ENV=development
```

For **MongoDB Atlas** (cloud), replace `MONGODB_URI` with your Atlas connection string:
```
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/hhc_dashboard?retryWrites=true&w=majority
```

### Step 3 — Run the App

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Open: **http://localhost:3000**

---

## 🗂️ Project Structure

```
hhc-dashboard/
├── server.js                  # App entry point
├── .env.example               # Environment template
├── package.json
│
├── models/
│   ├── User.js                # Auth user model
│   ├── Patient.js             # DPHHP patient model (priority, Type-1/2)
│   └── SimulationRun.js       # Simulation results model
│
├── controllers/
│   ├── authController.js      # Login, register, logout
│   ├── patientController.js   # Patient CRUD + seed
│   ├── simulationController.js # Poisson simulation engine
│   └── dashboardController.js # KPI aggregation
│
├── routes/
│   ├── authRoutes.js
│   ├── patientRoutes.js
│   ├── simulationRoutes.js
│   └── dashboardRoutes.js
│
├── middleware/
│   └── auth.js                # isAuthenticated, isGuest guards
│
├── views/
│   ├── partials/              # head, navbar, flash, footer
│   └── pages/
│       ├── login.ejs
│       ├── register.ejs
│       ├── dashboard.ejs      # KPI cards + charts
│       ├── patients.ejs       # Patient list with filters
│       ├── patient-form.ejs   # Add / edit patient
│       ├── patient-detail.ejs # Priority analysis panel
│       ├── simulation.ejs     # All simulation runs
│       ├── simulation-form.ejs # Configure new run
│       ├── simulation-detail.ejs # Full chart dashboard
│       └── 404.ejs
│
└── public/
    ├── css/main.css           # Dark industrial theme
    └── js/main.js             # KPI animations, flash auto-dismiss
```

---

## 📖 Using the App

### 1. Register & Login
- Go to `/register` → create your account (choose role: admin/planner/nurse)
- Login at `/login`

### 2. Add Patients
- Go to **Patients → Add Patient**
- Or click **"Seed Sample Data"** to load 20 Istanbul/Kağıthane sample patients instantly
- Set Type-1 (urgent, cannot postpone) or Type-2 (regular)
- Priority 1–5 (paper uses discrete uniform distribution)

### 3. Mark Urgent Arrivals
- Open any patient → click **"Mark Urgent"**
- Simulates dynamic arrival of Type-1 patient mid-day

### 4. Run a Simulation
- Go to **Simulation → New Simulation**
- Configure: arrival rate λ, overtime coefficient C, approach (RA/FIH/BIH)
- Click **Run Simulation** → see interactive charts of all paper metrics

---

## 📊 Paper Implementation Details

### Dynamic Priority Formula
```
Priority = WH + C × ED × WCr
```
- WH = Working hours (8)
- C = Emergency condition weight
- ED = Elapsed days since request
- WCr = Waiting charge rate

### Simulation Parameters (matching paper)
| Parameter | Paper Values | Default |
|---|---|---|
| Arrival rate λ | 0.125 / 0.25 / 0.50 /hr | 0.25 |
| Overtime coefficient C | 1 – 20,000 | 1,000 |
| Planning horizon T | 7 days | 7 |
| Patients | 240 | 240 |
| Replications N | 20 | 20 |
| Reoptimization times | 11:00, 13:00, 15:00 | Fixed |
| Shift hours | 09:00 – 17:00 | Fixed |
| Max overtime | 2 hours | Fixed |

### Three Approaches
- **RA** — MIP-based reoptimization (maximizes prize, penalizes overtime)
- **FIH** — First Insertion: inserts urgent patient immediately after current visit
- **BIH** — Best Insertion: inserts at position minimizing extra travel time

---

## 🐙 GitHub Upload Instructions

### Step 1 — Initialize Git
```bash
cd hhc-dashboard
git init
git add .
git commit -m "Initial commit: HHC Dashboard based on Cinar et al. IEEE TEM 2024"
```

### Step 2 — Create GitHub Repository
1. Go to https://github.com/new
2. Name: `hhc-dashboard`
3. Set to Public or Private
4. **Do NOT** initialize with README (you already have one)
5. Click **Create repository**

### Step 3 — Push to GitHub
```bash
git remote add origin https://github.com/YOUR_USERNAME/hhc-dashboard.git
git branch -M main
git push -u origin main
```

### Step 4 — Verify
Go to `https://github.com/YOUR_USERNAME/hhc-dashboard` — all files should be there.

---

## ☁️ Free Deployment (Render)

### Step 1 — MongoDB Atlas (Free Tier)
1. Go to https://mongodb.com/atlas → sign up free
2. Create a cluster (free M0 tier)
3. Create a database user
4. Allow access from anywhere (0.0.0.0/0) in Network Access
5. Get connection string: `mongodb+srv://user:pass@cluster.xxxxx.mongodb.net/hhc_dashboard`

### Step 2 — Deploy on Render (Free)
1. Go to https://render.com → sign up
2. Click **New → Web Service**
3. Connect your GitHub repo
4. Configure:
   - **Name**: hhc-dashboard
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add Environment Variables:
   - `MONGODB_URI` → your Atlas connection string
   - `SESSION_SECRET` → any long random string
   - `NODE_ENV` → production
6. Click **Create Web Service**

Your app will be live at `https://hhc-dashboard.onrender.com` in ~2 minutes!

---

## 🔄 Updating Your App

```bash
# Make changes, then:
git add .
git commit -m "Your change description"
git push origin main
# Render auto-deploys on push
```

---

## 📚 Reference

> Cinar, A., Salman, F.S., Araz, O.M., & Parcaoglu, M. (2024). *Managing Home Health-Care Services With Dynamic Arrivals During a Public Health Emergency.* IEEE Transactions on Engineering Management, 71, 13312–13326. DOI: 10.1109/TEM.2022.3209962
