<<<<<<< HEAD
# ⬡ Airdrop Hunter Dashboard v2.0

> A production-ready Web3 airdrop tracking dashboard with portfolio analytics,
> historical calendar, and password-protected access.

![Tech Stack](https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-5-purple?style=flat-square&logo=vite)
![Recharts](https://img.shields.io/badge/Recharts-2-green?style=flat-square)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?style=flat-square&logo=vercel)

---

## 📋 Table of Contents

1. [Features](#features)
2. [Local Development Setup](#local-development-setup)
3. [GitHub Setup](#github-setup)
4. [Vercel Deployment](#vercel-deployment)
5. [Password Protection](#password-protection)
6. [Changing Your Password](#changing-your-password)
7. [Project Structure](#project-structure)
8. [Troubleshooting](#troubleshooting)

---

## ✨ Features

| Module | Features |
|--------|----------|
| 🎯 **Hunter** | Track active airdrops, priority/type filters, table + grid view |
| 💼 **Portfolio** | PnL dashboard, yearly breakdown, Recharts analytics |
| 📅 **Calendar** | 45+ historical events (2017–2025), personal reminders |
| 🔐 **Login Gate** | Password protection, session management, lockout after 5 fails |
| 🎨 **Themes** | Cyber Dark, Clean Light, Midnight OLED |
| 💾 **Storage** | 100% client-side via localStorage |
| 📤 **Export/Import** | JSON backup with schema validation |

---

## 🖥️ Local Development Setup

### Prerequisites
- **Node.js** v18 or higher → [Download](https://nodejs.org)
- **Git** → [Download](https://git-scm.com)
- A terminal (PowerShell, Terminal, or VS Code terminal)

### Step 1 — Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/airdrop-hunter-dashboard.git
cd airdrop-hunter-dashboard
```

### Step 2 — Install dependencies

```bash
npm install
```

### Step 3 — Set up environment variables

```bash
# Copy the example file
cp .env.example .env
```

Open `.env` in any text editor and set your password:

```env
VITE_DASHBOARD_PASSWORD=YourSecurePassword123!
```

> ⚠️ **Never share or commit your `.env` file.** The `.gitignore` already excludes it.

### Step 4 — Start the development server

```bash
npm run dev
```

Your app will open at **http://localhost:3000** 🎉

---

## 📦 GitHub Setup

### Step 1 — Create a new repository on GitHub

1. Go to [github.com/new](https://github.com/new)
2. Repository name: `airdrop-hunter-dashboard`
3. Set to **Private** (recommended for a personal dashboard)
4. **Do NOT** initialize with README, .gitignore, or license
5. Click **Create repository**

### Step 2 — Initialize and push your local project

Open your terminal in the project folder and run these commands **one by one**:

```bash
# Initialize git
git init

# Stage all files
git add .

# First commit
git commit -m "🚀 Initial commit: Airdrop Hunter Dashboard v2.0"

# Set main branch
git branch -M main

# Add your GitHub repo as origin (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/airdrop-hunter-dashboard.git

# Push to GitHub
git push -u origin main
```

### Step 3 — Verify

Go to `https://github.com/YOUR_USERNAME/airdrop-hunter-dashboard` — you should see all your files.

> ✅ Confirm that `.env` is **NOT** listed (it should be hidden by `.gitignore`).
> ✅ Confirm `.env.example` **IS** listed (this is safe to share).

---

## 🚀 Vercel Deployment

### Step 1 — Create a Vercel account

Go to [vercel.com](https://vercel.com) and sign up with your **GitHub account**.

### Step 2 — Import your repository

1. Click **"Add New Project"** on the Vercel dashboard
2. Click **"Import Git Repository"**
3. Find `airdrop-hunter-dashboard` in the list
4. Click **"Import"**

### Step 3 — Configure build settings

Vercel auto-detects Vite. Verify these settings:

| Setting | Value |
|---------|-------|
| Framework Preset | **Vite** |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

### Step 4 — Add the password environment variable ⚠️ CRITICAL

**This step is mandatory.** Without it, the dashboard will use the default password.

1. In the Vercel import screen, expand **"Environment Variables"**
2. Add the following:

| Name | Value |
|------|-------|
| `VITE_DASHBOARD_PASSWORD` | `YourSecurePassword123!` |

3. Make sure **Production**, **Preview**, and **Development** are all checked

### Step 5 — Deploy

Click **"Deploy"** and wait ~60 seconds.

Your dashboard will be live at:
```
https://airdrop-hunter-dashboard.vercel.app
```
(or a custom URL if you set one)

### Step 6 — Set a custom domain (optional)

1. Go to your project on Vercel
2. Click **Settings → Domains**
3. Add your domain (e.g., `dashboard.yourdomain.com`)
4. Add the DNS records shown by Vercel to your domain registrar

---

## 🔐 Password Protection

### How it works

```
User visits dashboard
       ↓
LoginGate checks sessionStorage
       ↓ (no valid session)
Password screen shown
       ↓ (correct password entered)
Password hashed (FNV-1a) and compared
       ↓ (match)
Session saved to sessionStorage (8h expiry)
       ↓
Dashboard rendered
```

### Security details

| Feature | Detail |
|---------|--------|
| Storage | `sessionStorage` (cleared when browser tab closes) |
| Session duration | 8 hours |
| Password storage | Hashed (FNV-1a), never stored in plain text |
| Failed attempts | Lockout after 5 wrong attempts |
| Lockout duration | 60 seconds |
| Brute-force delay | 600ms artificial delay per attempt |

> ⚠️ **Important note:** This is **client-side** protection — it prevents casual access but is not suitable for protecting highly sensitive data. For truly private data, use a server-side authentication solution.

---

## 🔑 Changing Your Password

### Locally

1. Open `.env`
2. Change `VITE_DASHBOARD_PASSWORD=NewPassword`
3. Restart the dev server: `npm run dev`

### On Vercel

1. Go to your project → **Settings → Environment Variables**
2. Find `VITE_DASHBOARD_PASSWORD`
3. Click the **pencil icon** → Update the value
4. Go to **Deployments** → Click the **three dots** on the latest deployment → **Redeploy**

> The change takes effect immediately after redeployment (~30 seconds).

### After changing password

All existing sessions become invalid because the hash changes. Users (including you) will be prompted to log in again on their next visit.

---

## 📁 Project Structure

```
airdrop-hunter-dashboard/
├── public/
│   └── favicon.svg           # App icon
├── src/
│   ├── main.jsx              # React entry point
│   ├── App.jsx               # Root component (wraps LoginGate + Dashboard)
│   ├── LoginGate.jsx         # Password protection component
│   └── Dashboard.jsx         # Full dashboard application
├── .env                      # Your local secrets (NOT committed)
├── .env.example              # Template — safe to commit
├── .gitignore                # Excludes node_modules, dist, .env
├── index.html                # HTML entry point
├── package.json              # Dependencies and scripts
├── vite.config.js            # Vite configuration
├── vercel.json               # Vercel deployment configuration
└── README.md                 # This file
```

---

## 🔄 Updating Your Deployment

After making changes locally:

```bash
# Stage your changes
git add .

# Commit with a descriptive message
git commit -m "✨ feat: add new airdrop entries"

# Push to GitHub
git push origin main
```

Vercel automatically detects the push and redeploys within ~60 seconds. 🚀

---

## 🛠️ Troubleshooting

### "Cannot find module" error on `npm install`

```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

### White screen after deployment on Vercel

- Check that `vercel.json` is in the root of your project
- Verify the build command is `npm run build`
- Check Vercel build logs for errors

### Password not working on Vercel

- Verify `VITE_DASHBOARD_PASSWORD` is set in **Vercel → Settings → Environment Variables**
- Make sure you redeployed after adding the variable
- The variable name must start with `VITE_` to be accessible in the browser

### localStorage data not persisting

- Data is stored per-domain — local data won't appear on Vercel and vice versa
- Use the **Export** button to download a JSON backup, then **Import** it on the new domain

### Git push asks for password

Set up a GitHub Personal Access Token:
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate a new token with `repo` scope
3. Use it as your password when Git prompts you

---

## 📜 License

MIT — Personal use only. Do not redistribute without attribution.

---

<div align="center">
  Built with ⬡ by Airdrop Hunter
</div>
=======
# airdrop-hunter-dashboard
>>>>>>> d329c3919ea236246c8e78eba17d00a738c0b450
