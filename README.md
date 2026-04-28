# PyLearn — Python E-Learning Platform

**Live:** https://py-learn-ten.vercel.app

---

## Why I built this

This started as a college project at **GEC Autonomous College, Bhubaneswar**. Our team needed to build something useful and full-stack, so we decided to make a platform where students can actually learn Python — not just read theory but also practice, take exams, and see how they're improving over time.

Honestly, it was not easy. There were so many bugs, merge conflicts, deployment failures, and moments where nothing worked and I had no idea why. But we pushed through it and got it live.

---

## What it does

- Students can register and login securely
- Browse Python lessons organized by topic with notes and code examples
- Solve practice problems and track how many you've solved
- Take timed exams — navigation locks until you submit so no cheating
- See your progress on the dashboard — weekly learning chart, accuracy split, topic completion
- Update your profile, change password, switch between dark and light mode

---

## What I personally built

I was the **team lead** on this project. My main contributions were:

- Entire backend API using Node.js and Express.js
- MongoDB Atlas database setup and all the data models
- JWT authentication system — register, login, token validation
- Connecting frontend to backend and fixing all the API issues
- Deployment — backend on Render, frontend on Vercel
- Fixing critical bugs like wrong model imports, missing routes, hardcoded data
- Managing Git — handling merge conflicts when both of us pushed to the same files

My teammate Shreya handled most of the frontend pages (exam, profile, signup success).

---

## Tech used

- **Frontend:** Angular, TypeScript, Chart.js
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas
- **Auth:** JWT tokens with HTTP interceptor
- **Deployed on:** Vercel + Render

---

## How to run it locally

```bash
# Clone the repo
git clone https://github.com/gyana96920/pyLearn.git
cd pyLearn

# Install frontend
npm install

# Install backend
cd backend
npm install

# Create backend/.env file with:
# MONGODB_URI=your_atlas_uri
# JWT_SECRET=your_secret
# PORT=5000
# JWT_EXPIRE=7d
# FRONTEND_URL=http://localhost:4200

# Run backend
npm run dev

# Run frontend (new terminal)
cd ..
ng serve
```

---

## Folder structure

```
pyLearn/
├── src/               # Angular frontend
│   ├── app/
│   │   ├── pages/     # dashboard, lessons, exam, practice, profile
│   │   ├── services/  # API calls
│   │   └── layout/    # sidebar and header
├── backend/
│   └── src/
│       ├── controllers/
│       ├── models/
│       ├── routes/
│       └── server.js
└── public/
```

---

## Team

- **Gyana Ranjan Senapati** — Team Lead, Backend & Deployment
- **Shreya** — Frontend Developer

GEC Autonomous College, Bhubaneswar