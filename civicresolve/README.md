# CivicResolve – Frontend-Only Grievance Management System

A simple, modern, frontend-only civic grievance management web application built with **React + Vite + Tailwind CSS** and browser **`localStorage`**.

No Java, Spring Boot, Maven, MySQL, or external AI API key is required to run this frontend. (The original `backend/` folder has been kept intact as a reference and is not used by the frontend.)

---

## Features

- **Demo Login, Registration & Password Reset** (stored in `localStorage`)
- **Citizen Dashboard** with live totals (Total, Pending, In Progress, Resolved), department breakdown bars, and recent complaints
- **Complaint Registration** with citizen details, location, department, category, optional image attachment (up to 1 MB), and **rule-based keyword department classification** (supports English & Tamil; clearly labeled as a rule-based demo, not a real AI model)
- **Complaint Tracking** with unique auto-generated IDs (`CR-YYYY-XXXX`), 3-step visual timeline (`Pending` → `In Progress` → `Resolved`), and status update history
- **Admin Dashboard & Grievance Management** with search (ID/title), department filter, status filter, detail modal, department assignment, remarks, and instant status updates
- **Department Management** (add, edit, activate/deactivate departments)
- **English & Tamil Language Switcher**
- **Rule-Based Help Assistant** reading live complaints from `localStorage`

---

## Demo Accounts

- **Citizen:** `citizen@civicresolve.demo` / `Password123`
- **Admin:** `admin@civicresolve.demo` / `Admin123`

*(One-click "Fill Demo Credentials" buttons are available on both login pages.)*

---

## How to Run Locally

Requires **Node.js 18+** and **npm**.

```powershell
cd civicresolve/frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

To create a production build:

```powershell
cd civicresolve/frontend
npm run build
npm run preview
```

---

## Deploy on Vercel

1. Push the repository to GitHub.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo.
3. Set **Root Directory** to `civicresolve/frontend`.
4. Vercel auto-detects **Vite**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Click **Deploy**. (`vercel.json` is already included to handle React Router SPA refreshes.)

---

## Resetting Demo Data

All accounts, complaints, departments, and notifications are stored in browser `localStorage` under keys prefixed with `civicresolve_*`. Clear your browser's site data for `localhost:5173` (or your Vercel domain) to restore the initial seed data.
