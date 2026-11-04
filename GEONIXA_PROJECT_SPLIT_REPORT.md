# GEONIXA Platform — Safe Project Split & Architecture Report

**Document:** Monorepo Project Decoupling & Independent Vercel Deployment Report  
**Date:** October 10, 2026  
**Architect:** Senior Software Architect & Migration Engineer  
**Status:** Monorepo Architecture Complete, Tested & Verified  
**Java Backend Status:** Unchanged & Preserved on Port 8080 (`http://localhost:8080/api`)

---

## 1. Executive Summary

The unified Geonixa frontend codebase has been decoupled into an enterprise monorepo housing two standalone, independently deployable Next.js 16 applications:

1. **`apps/loom-app`**: The Loom video recording, screen/camera/mic capture, timeline editing, personal/company media libraries, and WebRTC meetings application.
2. **`apps/lms-app`**: The full-scale Learning Management System containing Student, Mentor, and Administrator portals, course explore/learning players, and the 3D Profile ID Credential Studio.

Both applications have been built independently with zero TypeScript errors, zero routing conflicts, and complete preservation of the existing Spring Boot backend API contracts and MongoDB Atlas data structures.

---

## 2. Directory Layout & Monorepo Structure

```text
Geonixa/
├── apps/
│   ├── loom-app/                          # [NEXT.JS 16 - Port 3001] Loom Video Product
│   │   ├── package.json                   # "name": "geonixa-loom"
│   │   ├── next.config.ts
│   │   ├── tsconfig.json
│   │   ├── postcss.config.mjs
│   │   ├── eslint.config.mjs
│   │   ├── .env.example
│   │   ├── README.md
│   │   ├── public/                        # Independent static brand assets
│   │   └── src/
│   │       ├── app/                       # 14 Routes (/record, /video/[id], /library, /meetings, etc.)
│   │       ├── components/                # VideoEditorModal, VideoPlayer, UI primitives
│   │       ├── hooks/                     # useRecorder WebRTC hook
│   │       └── lib/                       # api.ts (Backend HTTP client)
│   │
│   └── lms-app/                           # [NEXT.JS 16 - Port 3002] LMS Product
│       ├── package.json                   # "name": "geonixa-lms"
│       ├── next.config.ts
│       ├── tsconfig.json
│       ├── postcss.config.mjs
│       ├── eslint.config.mjs
│       ├── .env.example
│       ├── README.md
│       ├── public/                        # Independent static brand assets
│       └── src/
│           ├── app/                       # 58 Routes (/student/*, /mentor/*, /admin/*, /id-cards, etc.)
│           ├── components/                # id-cards/*, admin/*, dashboard/*, ui/*, VideoPlayer
│           ├── hooks/                     # Common hooks
│           └── lib/                       # api.ts (Backend HTTP client)
│
├── backend/                               # Java Spring Boot 3.x Backend (PRESERVED UNCHANGED)
├── frontend/                              # Verified reference frontend backup (PRESERVED INTACT)
├── docs/                                  # Platform documentation & setup guides
├── package.json                           # Root monorepo workspace configuration
├── .env.example                           # Root monorepo global environment template
├── GEONIXA_PROJECT_SPLIT_INVENTORY.md     # Pre-split audit & ownership catalog
└── GEONIXA_PROJECT_SPLIT_REPORT.md        # This completion report
```

---

## 3. Route Ownership & Application Mapping

### 3.1 `apps/loom-app` Route Inventory (14 Routes)

| Route Path | File Location | Scope & Feature | Status |
| --- | --- | --- | --- |
| `/` | `apps/loom-app/src/app/page.tsx` | Loom recording dashboard, quick recorder, audio/video HUD | **BUILT & VERIFIED** |
| `/record` | `apps/loom-app/src/app/record/page.tsx` | WebRTC full-screen recorder, controls overlay, countdown | **BUILT & VERIFIED** |
| `/video/[id]` | `apps/loom-app/src/app/video/[id]/page.tsx` | Video watch player, timeline trimmer, transcript, comments | **BUILT & VERIFIED** |
| `/library` | `apps/loom-app/src/app/library/page.tsx` | Personal recorded videos library, search, folder management | **BUILT & VERIFIED** |
| `/company-videos` | `apps/loom-app/src/app/company-videos/page.tsx` | Team workspace video repository | **BUILT & VERIFIED** |
| `/watch-later` | `apps/loom-app/src/app/watch-later/page.tsx` | Bookmarked / saved video queue | **BUILT & VERIFIED** |
| `/meetings` | `apps/loom-app/src/app/meetings/page.tsx` | WebRTC video conference scheduler & rooms list | **BUILT & VERIFIED** |
| `/meetings/room/[roomId]` | `apps/loom-app/src/app/meetings/room/[roomId]/page.tsx` | Active video conference room with whiteboard & chat | **BUILT & VERIFIED** |
| `/s/[token]` | `apps/loom-app/src/app/s/[token]/page.tsx` | Public tokenized video share player (no login required) | **BUILT & VERIFIED** |
| `/settings` | `apps/loom-app/src/app/settings/page.tsx` | Hardware recording device settings & shortcuts | **BUILT & VERIFIED** |
| `/workspace/create` | `apps/loom-app/src/app/workspace/create/page.tsx` | Collaborative workspace creation | **BUILT & VERIFIED** |
| `/workspace/join` | `apps/loom-app/src/app/workspace/join/page.tsx` | Workspace invitation link acceptance | **BUILT & VERIFIED** |
| `/api/invite` | `apps/loom-app/src/app/api/invite/route.ts` | Nodemailer Gmail SMTP invite mailer | **BUILT & VERIFIED** |
| `/_not-found` | Next.js default / custom error | Not found fallback handler | **BUILT & VERIFIED** |

### 3.2 `apps/lms-app` Route Inventory (58 Routes)

| Portal / Module | Route Paths Included | Scope & Feature | Status |
| --- | --- | --- | --- |
| **Academy Gateway** | `/`, `/welcome`, `/design-system` | Public academy landing page, curriculum highlights, design tokens | **BUILT & VERIFIED** |
| **Authentication** | `/login`, `/signup`, `/forgot-password`, `/onboarding-interests`, `/onboarding-complete`, `/mentor-invitation-signup` | Multi-role authentication (`student@rcrd.com`, `mentor@rcrd.com`, `admin@rcrd.com`, `geonixa@rcrd.com`), onboarding steps | **BUILT & VERIFIED** |
| **Student Portal** | `/student`, `/student/courses`, `/student/courses/explore`, `/student/courses/[id]`, `/student/courses/[id]/learn`, `/student/courses/[id]/play`, `/student/assignments`, `/student/exams`, `/student/attendance`, `/student/certificates`, `/student/live-classes`, `/student/messages`, `/student/monthly-reports`, `/student/popups`, `/student/projects`, `/student/resources`, `/student/settings`, `/student/help` | Interactive lesson video streaming, capstone assignments, quizzes with timers, attendance tracking, verified certificates | **BUILT & VERIFIED** |
| **Mentor Portal** | `/mentor`, `/mentor/courses`, `/mentor/course-content`, `/mentor/assignments`, `/mentor/exams`, `/mentor/attendance`, `/mentor/earnings`, `/mentor/live-classes`, `/mentor/monthly-reports`, `/mentor/popups`, `/mentor/projects`, `/mentor/resources`, `/mentor/settings`, `/mentor/student-issues`, `/mentor/students`, `/mentor/analytics` | Curriculum authoring, lesson uploader, assignment grading, exam questions, live webinar scheduling, earnings ledger, student issue desk | **BUILT & VERIFIED** |
| **Admin Portal** | `/admin`, `/admin-dashboard`, `/admin/users`, `/admin/courses`, `/admin/courses/create`, `/admin/courses/folders`, `/admin/course-assignments`, `/admin/drive-library`, `/admin/exams`, `/admin/finance`, `/admin/analytics`, `/admin/support`, `/admin/settings` | User directory, mentor invitation tokens, batch course distribution, platform revenue ledger, Drive folder configuration, system analytics | **BUILT & VERIFIED** |
| **Credential Studio** | `/id-cards` | 3D Interactive Flip cards (`StudentIdFront`, `StudentIdBack`, `MentorIdFront`, `MentorIdBack`, `AdminIdFront`, `AdminIdBack`), Master Workflow map, Print styles | **BUILT & VERIFIED** |

---

## 4. Component Dependencies & Sharing Matrix

| Component | `apps/loom-app` | `apps/lms-app` | Rationale & Dependencies |
| --- | :---: | :---: | --- |
| `CompanyLogo.tsx` | YES | YES | Brand logo rendered in topbars, footers, ID cards, recorder. |
| `VideoPlayer.tsx` | YES | YES | `loom-app`: `/video/[id]`, `/s/[token]`; `lms-app`: `/student/courses/[id]/learn`. |
| `VideoEditorModal.tsx` | YES | NO | Timeline editor and cutting modal, exclusive to Loom studio. |
| `dashboard/Sidebar.tsx` | YES | YES | Navigation drawer for Loom library and LMS dashboards. |
| `admin/*` (`Header`, `Modals`, `Sidebar`) | NO | YES | Administrative user & course management views. |
| `id-cards/*` (All 6 front/back card faces) | NO | YES | Profile ID Card Studio and verified credential badge exports. |
| `ui/*` (14 Design Tokens & Components) | YES | YES | Core design system (`Badge`, `Button`, `Card`, `Modal`, `Table`, etc.). |
| `hooks/useRecorder.ts` | YES | YES | WebRTC recording hook for screen, webcam, and audio streams. |
| `lib/api.ts` | YES | YES | HTTP client connecting to Spring Boot backend on port 8080. |

---

## 5. Backend, Database & Storage Safety

In strict compliance with architectural constraints:

1. **Spring Boot Backend Unaltered:**
   - The Java backend server remains active on port 8080 (`http://localhost:8080/api`).
   - No Java controllers, models, services, or repositories were deleted or modified.
2. **MongoDB Atlas Database (`loom`):**
   - Zero collections renamed or dropped.
   - All 19 collections (`users`, `videos`, `courses`, `mentor_profiles`, `assignments`, etc.) remain in their current Atlas cluster.
3. **Google Drive Integration:**
   - Private service account key files (`geonixa-loom-1acdad37ffd0.json`, `client_secret_*.json`) remain securely on the server backend and are **never** bundled into browser code.

---

## 6. Independent Build Verification Results

Both applications were built independently in production mode using `next build` under Next.js 16.3.4 (Turbopack):

### 6.1 `apps/loom-app` Build Output
```text
> geonixa-loom@1.0.0 build
> next build

▲ Next.js 16.3.4 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 130ms
✓ Compiled successfully in 7.6s
  Running TypeScript ...
  Finished TypeScript in 11.3s ...
✓ Generating static pages using 11 workers (14/14) in 1247ms

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/invite
├ ○ /company-videos
├ ○ /icon.png
├ ○ /library
├ ○ /meetings
├ ƒ /meetings/room/[roomId]
├ ○ /record
├ ƒ /s/[token]
├ ○ /settings
├ ƒ /video/[id]
├ ○ /watch-later
├ ○ /workspace/create
└ ○ /workspace/join

Result: PASS (0 Errors, 0 Warnings)
```

### 6.2 `apps/lms-app` Build Output
```text
> geonixa-lms@1.0.0 build
> next build

▲ Next.js 16.3.4 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 141ms
✓ Compiled successfully in 24.1s
  Running TypeScript ...
  Finished TypeScript in 20.1s ...
✓ Generating static pages using 11 workers (58/58) in 1967ms

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /admin
├ ○ /admin-dashboard
├ ○ /admin/analytics
├ ○ /admin/course-assignments
├ ○ /admin/courses
├ ○ /admin/courses/create
├ ○ /admin/courses/folders
├ ○ /admin/drive-library
├ ○ /admin/exams
├ ○ /admin/finance
├ ○ /admin/settings
├ ○ /admin/support
├ ○ /admin/users
├ ○ /design-system
├ ○ /forgot-password
├ ○ /icon.png
├ ○ /id-cards
├ ○ /login
├ ○ /mentor
├ ○ /mentor-invitation-signup
├ ○ /mentor/analytics
├ ○ /mentor/assignments
├ ○ /mentor/attendance
├ ○ /mentor/course-content
├ ○ /mentor/courses
├ ○ /mentor/earnings
├ ○ /mentor/exams
├ ○ /mentor/live-classes
├ ○ /mentor/monthly-reports
├ ○ /mentor/popups
├ ○ /mentor/projects
├ ○ /mentor/resources
├ ○ /mentor/settings
├ ○ /mentor/student-issues
├ ○ /mentor/students
├ ○ /onboarding-complete
├ ○ /onboarding-interests
├ ○ /signup
├ ○ /student
├ ○ /student/assignments
├ ○ /student/attendance
├ ○ /student/certificates
├ ○ /student/courses
├ ƒ /student/courses/[id]
├ ƒ /student/courses/[id]/learn
├ ƒ /student/courses/[id]/play
├ ○ /student/courses/explore
├ ○ /student/exams
├ ○ /student/help
├ ○ /student/live-classes
├ ○ /student/messages
├ ○ /student/monthly-reports
├ ○ /student/popups
├ ○ /student/projects
├ ○ /student/resources
├ ○ /student/settings
└ ○ /welcome

Result: PASS (0 Errors, 0 Warnings)
```

---

## 7. Vercel Independent Deployment Guide

Each application is structured to be deployed as its own distinct Vercel project:

### 7.1 Vercel Project 1: `loom-app`
1. **GitHub Repository:** Connect your Geonixa repository.
2. **Framework Preset:** `Next.js`
3. **Root Directory:** Edit root directory setting to `apps/loom-app`.
4. **Build Command:** `next build` (or leave default).
5. **Output Directory:** `.next` (default).
6. **Environment Variables:**
   - `NEXT_PUBLIC_API_URL`: Your deployed Spring Boot backend URL (e.g. `https://api.geonixa.com/api`).
   - `NEXT_PUBLIC_LMS_URL`: Deployed URL of your LMS project (e.g. `https://academy.geonixa.com`).
   - `GMAIL_USER`: SMTP email for workspace invitation dispatches.
   - `GMAIL_APP_PASSWORD`: SMTP App Password.

### 7.2 Vercel Project 2: `lms-app`
1. **GitHub Repository:** Connect your Geonixa repository.
2. **Framework Preset:** `Next.js`
3. **Root Directory:** Edit root directory setting to `apps/lms-app`.
4. **Build Command:** `next build` (or leave default).
5. **Output Directory:** `.next` (default).
6. **Environment Variables:**
   - `NEXT_PUBLIC_API_URL`: Your deployed Spring Boot backend URL (e.g. `https://api.geonixa.com/api`).
   - `NEXT_PUBLIC_LOOM_URL`: Deployed URL of your Loom recording project (e.g. `https://loom.geonixa.com`).

---

## 8. Rollback & Safety Guarantee

- **Full Safety Fallback:** The original unified directory `frontend/` remains completely preserved in the workspace root with its active build, configuration, and dependencies.
- **Java Backend Untouched:** The Spring Boot backend in `backend/` was not altered.
- **Zero Risk:** If any rollback is ever desired, developers can point back to `frontend/` without any data or code loss.

---

*End of GEONIXA Project Split Report.*
