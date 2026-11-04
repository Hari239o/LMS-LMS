# LMS-GEONIXA — Enterprise Learning Management & Video Learning System

[![Next.js](https://img.shields.io/badge/Next.js-16.1.1-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=flat&logo=react)](https://react.js.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Vercel Deployment](https://img.shields.io/badge/Deploy-Vercel-black?style=flat&logo=vercel)](https://vercel.com/)

**LMS-GEONIXA** is a production-grade, full-stack enterprise Learning Management System and interactive video training platform built on Next.js 16 (App Router), React 19, MongoDB, and Tailwind CSS. It features dedicated portals for **Students**, **Mentors**, and **Administrators**, comprehensive live class scheduling, course progression tracking, interactive examinations, automated grading, assignment submissions, biometric/time-locked attendance, and verifiable digital certificate generation.

---

## 🌟 Key Features

### 🎓 1. Student Portal
- **Dashboard & Analytics:** Real-time course progress, upcoming milestones, recent grades, and attendance metrics.
- **Interactive Class Player:** Secure video stream playback with anti-popout security, session notes, and downloadable course resources.
- **Exam Engine:** Real-time countdown timer, strict auto-submit on expiry, anti-cheat detection, instant results, and feedback.
- **Assignment Hub:** Multi-file submission with drag-and-drop, automated deadlines, result inspection, and resubmission controls.
- **Profile & Credentialing:** Mandatory profile completion alerts, ID card generator with QR codes, and digital certificates.

### 👨‍🏫 2. Mentor Portal
- **Scoped Course Access:** Role-gated course access ensuring mentors only view and grade students enrolled in their assigned classes.
- **Attendance Management:** Time-locked attendance marking linked precisely to live class schedules.
- **Batch Evaluation:** Grade assignment submissions, provide qualitative feedback, and manage assignment retake permissions.
- **Live Class Scheduling:** Modern class scheduler with automatic Google Meet/Zoom stream link distribution.

### 🛡️ 3. Admin & Enterprise Control
- **User & Role Governance:** Unified RBAC for Administrators, Mentors, and Students.
- **Spreadsheet & Kanban Course Management:** Intuitive table and board views for batch creation, course pricing, and syllabus curation.
- **Platform Analytics & Health:** Real-time system diagnostics endpoint (`/api/health`), audit logging, and revenue metrics.
- **Global Responsive Architecture:** Fully adaptive UI tested across all breakpoints (320px mobile to 2560px ultra-wide 4K).

---

## 🚀 Tech Stack

- **Framework:** Next.js 16.1.1 (App Router + Turbopack)
- **UI & Styling:** React 19, Tailwind CSS v4, Lucide Icons, Framer Motion
- **Database:** MongoDB Atlas via Mongoose
- **Authentication:** JWT with HTTP-only cookies, role-based middleware routing
- **Deployment:** Vercel (Edge-optimized serverless functions) & Docker support

---

## 🛠️ Getting Started

### Prerequisites
- **Node.js:** v18.18+ or v20+ recommended
- **npm:** v9+
- **MongoDB:** Local instance or MongoDB Atlas connection URI

### 1. Installation

```bash
# Clone the repository
git clone https://github.com/kishorre239-hub/LMS-GEONIXA.git
cd LMS-GEONIXA

# Install monorepo dependencies
npm install
```

### 2. Environment Configuration

Copy the sample environment file to `.env.local` in `apps/lms`:

```bash
cp .env.example apps/lms/.env.local
```

Configure your environment variables:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/geonixa-lms?retryWrites=true&w=majority

# Authentication
JWT_SECRET=your_super_secret_jwt_key_min_32_characters
NEXTAUTH_SECRET=your_nextauth_secret_key
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Cloud Storage & Integrations (Optional)
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
```

### 3. Run Development Server

```bash
# Run the Next.js LMS application with Turbopack
npm run dev --workspace=@geonixa/lms

# Or run from apps/lms directly:
cd apps/lms
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Production Build & Test

```bash
# Execute Turbopack production build
npm run build --workspace=@geonixa/lms

# Start production server
npm run start --workspace=@geonixa/lms
```

---

## 🚢 Vercel Deployment Guide

1. Push your code to GitHub:
   ```bash
   git push -u origin main
   ```
2. Open your [Vercel Dashboard](https://vercel.com/new).
3. Import the repository: `kishorre239-hub/LMS-GEONIXA`.
4. In **Project Settings**:
   - **Root Directory:** Edit and select `apps/lms`.
   - **Framework Preset:** Next.js.
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next`
5. Under **Environment Variables**, add:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `NEXT_PUBLIC_APP_URL` (Set to your Vercel deployment URL, e.g. `https://lms-geonixa.vercel.app`)
6. Click **Deploy**.

---

## 📄 License

Proprietary — All rights reserved by **Geonixa LOOM**.
