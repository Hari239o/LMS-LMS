# GEONIXA Project Split Inventory & Architectural Audit

**Document:** Comprehensive Pre-Split Inventory & Ownership Mapping  
**Date:** October 10, 2026  
**Architect:** Senior Software Architect & Migration Engineer  
**Objective:** Cleanly decouple the unified Next.js codebase into two standalone, independently deployable Next.js applications:
1. `loom-app` — The Loom recording, video editor, and WebRTC video collaboration platform.
2. `lms-app` — The Geonixa Learning Management System (Student, Mentor, and Admin portals + Credential Studio).

---

## 1. Executive Summary & Monorepo Target Architecture

### 1.1 Target Monorepo Structure

```text
Geonixa/
├── apps/
│   ├── loom-app/                 # Independent Next.js app (Recording, playback, meetings, sharing)
│   │   ├── package.json          # "name": "geonixa-loom"
│   │   ├── next.config.ts
│   │   ├── tsconfig.json
│   │   ├── postcss.config.mjs
│   │   ├── .env.example
│   │   ├── public/
│   │   └── src/
│   │       ├── app/              # (/record, /video/[id], /library, /company-videos, /meetings, /s/[token], etc.)
│   │       ├── components/       # (VideoEditorModal, VideoPlayer, UI kit, Dashboard sidebar)
│   │       └── lib/              # (api client)
│   └── lms-app/                  # Independent Next.js app (Student, Mentor, Admin, ID Cards)
│       ├── package.json          # "name": "geonixa-lms"
│       ├── next.config.ts
│       ├── tsconfig.json
│       ├── postcss.config.mjs
│       ├── .env.example
│       ├── public/
│       └── src/
│           ├── app/              # (/student/*, /mentor/*, /admin/*, /id-cards, /login, /signup, etc.)
│           ├── components/       # (id-cards/*, admin/*, dashboard/*, ui/*, VideoPlayer)
│           └── lib/              # (api client)
├── backend/                      # Java Spring Boot backend (PRESERVED 100% UNTOUCHED)
├── docs/                         # Monorepo architecture & deployment documentation
├── package.json                  # Root monorepo workspace configuration
└── .env.example                  # Monorepo global env template
```

---

## 2. Exhaustive Route Inventory & Destination Mapping (69 Files)

Every single file currently in `frontend/src/app` has been audited and mapped to its target application:

| # | Existing Route Path | Current File Path | Destination App | Target Route | Purpose & Scope |
|---|---|---|---|---|---|
| 1 | `/` | `src/app/page.tsx` | `apps/loom-app` | `/` | Loom Hero Recorder, screen/camera/mic selector, device meters. |
| 2 | `/record` | `src/app/record/page.tsx` | `apps/loom-app` | `/record` | Loom WebRTC recording studio with HUD, countdown, pause/resume. |
| 3 | `/video/[id]` | `src/app/video/[id]/page.tsx` | `apps/loom-app` | `/video/[id]` | Video watch playback, timeline editor, trimming cuts, comments. |
| 4 | `/library` | `src/app/library/page.tsx` | `apps/loom-app` | `/library` | Personal recorded videos library, search, folder management. |
| 5 | `/company-videos` | `src/app/company-videos/page.tsx` | `apps/loom-app` | `/company-videos` | Team workspace video repository. |
| 6 | `/watch-later` | `src/app/watch-later/page.tsx` | `apps/loom-app` | `/watch-later` | Bookmarked videos queue. |
| 7 | `/meetings` | `src/app/meetings/page.tsx` | `apps/loom-app` | `/meetings` | Video conference room creator & schedule. |
| 8 | `/meetings/room/[roomId]` | `src/app/meetings/room/[roomId]/page.tsx` | `apps/loom-app` | `/meetings/room/[roomId]` | Live WebRTC video meeting room with whiteboard and notes. |
| 9 | `/s/[token]` | `src/app/s/[token]/page.tsx` | `apps/loom-app` | `/s/[token]` | Public tokenized video share link (no login required). |
| 10 | `/settings` | `src/app/settings/page.tsx` | `apps/loom-app` | `/settings` | Hardware recording device settings & shortcuts. |
| 11 | `/workspace/create` | `src/app/workspace/create/page.tsx` | `apps/loom-app` | `/workspace/create` | Workspace team creation. |
| 12 | `/workspace/join` | `src/app/workspace/join/page.tsx` | `apps/loom-app` | `/workspace/join` | Workspace invite link acceptance. |
| 13 | `/api/invite` | `src/app/api/invite/route.ts` | `apps/loom-app` | `/api/invite` | Nodemailer Gmail SMTP invite mailer for workspace members. |
| 14 | `/` (Academy Landing) | `src/app/welcome/page.tsx` | `apps/lms-app` | `/` and `/welcome` | Geonixa Academy Welcome portal, course highlights, role gates. |
| 15 | `/login` | `src/app/login/page.tsx` | `apps/lms-app` | `/login` | Academy sign-in with instant role redirection. |
| 16 | `/signup` | `src/app/signup/page.tsx` | `apps/lms-app` | `/signup` | Global registration with multi-role routing. |
| 17 | `/forgot-password` | `src/app/forgot-password/page.tsx` | `apps/lms-app` | `/forgot-password` | Password recovery workflow. |
| 18 | `/onboarding-interests` | `src/app/onboarding-interests/page.tsx` | `apps/lms-app` | `/onboarding-interests` | Student skill interest selector (Step 2). |
| 19 | `/onboarding-complete` | `src/app/onboarding-complete/page.tsx` | `apps/lms-app` | `/onboarding-complete` | Student onboarding completion confirmation (Step 3). |
| 20 | `/mentor-invitation-signup` | `src/app/mentor-invitation-signup/page.tsx` | `apps/lms-app` | `/mentor-invitation-signup` | Token-based mentor onboarding workflow. |
| 21 | `/student` | `src/app/student/page.tsx` | `apps/lms-app` | `/student` | Student portal main dashboard. |
| 22 | `/student/courses` | `src/app/student/courses/page.tsx` | `apps/lms-app` | `/student/courses` | Enrolled courses directory & progress tracker. |
| 23 | `/student/courses/explore` | `src/app/student/courses/explore/page.tsx` | `apps/lms-app` | `/student/courses/explore` | Course catalog & enrollment discovery. |
| 24 | `/student/courses/[id]` | `src/app/student/courses/[id]/page.tsx` | `apps/lms-app` | `/student/courses/[id]` | Course syllabus & mentor profile. |
| 25 | `/student/courses/[id]/learn` | `src/app/student/courses/[id]/learn/page.tsx` | `apps/lms-app` | `/student/courses/[id]/learn` | Interactive lesson video streaming & notes. |
| 26 | `/student/courses/[id]/play` | `src/app/student/courses/[id]/play/page.tsx` | `apps/lms-app` | `/student/courses/[id]/play` | Full-screen video lesson player. |
| 27 | `/student/assignments` | `src/app/student/assignments/page.tsx` | `apps/lms-app` | `/student/assignments` | Assignment submissions and grading status. |
| 28 | `/student/exams` | `src/app/student/exams/page.tsx` | `apps/lms-app` | `/student/exams` | Examination & quiz center with timers. |
| 29 | `/student/attendance` | `src/app/student/attendance/page.tsx` | `apps/lms-app` | `/student/attendance` | Class attendance tracking calendar. |
| 30 | `/student/certificates` | `src/app/student/certificates/page.tsx` | `apps/lms-app` | `/student/certificates` | Course completion certificates & downloads. |
| 31 | `/student/live-classes` | `src/app/student/live-classes/page.tsx` | `apps/lms-app` | `/student/live-classes` | Live webinars & mentoring schedule. |
| 32 | `/student/messages` | `src/app/student/messages/page.tsx` | `apps/lms-app` | `/student/messages` | Mentor direct messaging & announcements. |
| 33 | `/student/monthly-reports` | `src/app/student/monthly-reports/page.tsx` | `apps/lms-app` | `/student/monthly-reports` | Student academic progress reports. |
| 34 | `/student/popups` | `src/app/student/popups/page.tsx` | `apps/lms-app` | `/student/popups` | Course popups, study alerts, notices. |
| 35 | `/student/projects` | `src/app/student/projects/page.tsx` | `apps/lms-app` | `/student/projects` | Capstone project submissions & reviews. |
| 36 | `/student/resources` | `src/app/student/resources/page.tsx` | `apps/lms-app` | `/student/resources` | Course PDFs, slide decks, and code samples. |
| 37 | `/student/settings` | `src/app/student/settings/page.tsx` | `apps/lms-app` | `/student/settings` | Student profile, security, and notifications. |
| 38 | `/student/help` | `src/app/student/help/page.tsx` | `apps/lms-app` | `/student/help` | Student help desk & support tickets. |
| 39 | `/mentor` | `src/app/mentor/page.tsx` | `apps/lms-app` | `/mentor` | Mentor portal main dashboard. |
| 40 | `/mentor/courses` | `src/app/mentor/courses/page.tsx` | `apps/lms-app` | `/mentor/courses` | Mentor course management & publishing. |
| 41 | `/mentor/course-content` | `src/app/mentor/course-content/page.tsx` | `apps/lms-app` | `/mentor/course-content` | Course lesson editor & content uploader. |
| 42 | `/mentor/assignments` | `src/app/mentor/assignments/page.tsx` | `apps/lms-app` | `/mentor/assignments` | Assignment grading & evaluation workbench. |
| 43 | `/mentor/exams` | `src/app/mentor/exams/page.tsx` | `apps/lms-app` | `/mentor/exams` | Exam creator & question authoring. |
| 44 | `/mentor/attendance` | `src/app/mentor/attendance/page.tsx` | `apps/lms-app` | `/mentor/attendance` | Class attendance recording & roll calls. |
| 45 | `/mentor/earnings` | `src/app/mentor/earnings/page.tsx` | `apps/lms-app` | `/mentor/earnings` | Financial earnings & payout requests. |
| 46 | `/mentor/live-classes` | `src/app/mentor/live-classes/page.tsx` | `apps/lms-app` | `/mentor/live-classes` | Live class scheduling & calendar sync. |
| 47 | `/mentor/monthly-reports` | `src/app/mentor/monthly-reports/page.tsx` | `apps/lms-app` | `/mentor/monthly-reports` | Cohort progress & student evaluation reports. |
| 48 | `/mentor/popups` | `src/app/mentor/popups/page.tsx` | `apps/lms-app` | `/mentor/popups` | Mentor notification dialogs. |
| 49 | `/mentor/projects` | `src/app/mentor/projects/page.tsx` | `apps/lms-app` | `/mentor/projects` | Capstone project evaluations & feedback. |
| 50 | `/mentor/resources` | `src/app/mentor/resources/page.tsx` | `apps/lms-app` | `/mentor/resources` | Shared course assets & material library. |
| 51 | `/mentor/settings` | `src/app/mentor/settings/page.tsx` | `apps/lms-app` | `/mentor/settings` | Mentor profile, credentials, bio, rate. |
| 52 | `/mentor/student-issues` | `src/app/mentor/student-issues/page.tsx` | `apps/lms-app` | `/mentor/student-issues` | Student help ticket resolution queue. |
| 53 | `/mentor/students` | `src/app/mentor/students/page.tsx` | `apps/lms-app` | `/mentor/students` | Enrolled student roster & progress tracking. |
| 54 | `/mentor/analytics` | `src/app/mentor/analytics/page.tsx` | `apps/lms-app` | `/mentor/analytics` | Mentor performance metrics & completion stats. |
| 55 | `/admin` | `src/app/admin/page.tsx` | `apps/lms-app` | `/admin` | Admin portal main dashboard. |
| 56 | `/admin-dashboard` | `src/app/admin-dashboard/page.tsx` | `apps/lms-app` | `/admin-dashboard` | Alternate executive dashboard view. |
| 57 | `/admin/users` | `src/app/admin/users/page.tsx` | `apps/lms-app` | `/admin/users` | Global user directory, role assignments. |
| 58 | `/admin/courses` | `src/app/admin/courses/page.tsx` | `apps/lms-app` | `/admin/courses` | System-wide course directory & status toggles. |
| 59 | `/admin/courses/create` | `src/app/admin/courses/create/page.tsx` | `apps/lms-app` | `/admin/courses/create` | Administrator course creation wizard. |
| 60 | `/admin/courses/folders` | `src/app/admin/courses/folders/page.tsx` | `apps/lms-app` | `/admin/courses/folders` | Course file structure & Drive folder binder. |
| 61 | `/admin/course-assignments` | `src/app/admin/course-assignments/page.tsx` | `apps/lms-app` | `/admin/course-assignments` | Assign courses to mentors & student batches. |
| 62 | `/admin/drive-library` | `src/app/admin/drive-library/page.tsx` | `apps/lms-app` | `/admin/drive-library` | Google Drive cloud asset directory. |
| 63 | `/admin/exams` | `src/app/admin/exams/page.tsx` | `apps/lms-app` | `/admin/exams` | Institutional exam governance & schedules. |
| 64 | `/admin/finance` | `src/app/admin/finance/page.tsx` | `apps/lms-app` | `/admin/finance` | Platform financial ledger & payout approvals. |
| 65 | `/admin/analytics` | `src/app/admin/analytics/page.tsx` | `apps/lms-app` | `/admin/analytics` | Platform-wide business intelligence metrics. |
| 66 | `/admin/support` | `src/app/admin/support/page.tsx` | `apps/lms-app` | `/admin/support` | Help desk support ticket queue. |
| 67 | `/admin/settings` | `src/app/admin/settings/page.tsx` | `apps/lms-app` | `/admin/settings` | Platform settings & Drive folder root config. |
| 68 | `/id-cards` | `src/app/id-cards/page.tsx` | `apps/lms-app` | `/id-cards` | Profile ID Cards Studio & Architecture Map. |
| 69 | `/design-system` | `src/app/design-system/page.tsx` | `apps/lms-app` | `/design-system` | Living design system & UI tokens. |

---

## 3. Component Ownership & Dependency Matrix

| Component File | Destination App | Dependencies & Used By |
|---|---|---|
| `CompanyLogo.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | Brand rendering across headers, footers, ID cards, recorder. |
| `VideoPlayer.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | `loom-app`: `/video/[id]`, `/s/[token]`; `lms-app`: `/student/courses/[id]/learn`. |
| `VideoEditorModal.tsx` | `apps/loom-app` | Timeline trimming, cutting, and saving cuts (`/video/[id]`). |
| `dashboard/Sidebar.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | Left navigation drawer in Loom library and portal dashboards. |
| `admin/AdminHeader.tsx` | `apps/lms-app` | Header for all `/admin/*` views. |
| `admin/AdminModals.tsx` | `apps/lms-app` | Course creation, user provisioning modals for admin. |
| `admin/AdminSidebar.tsx` | `apps/lms-app` | Sidebar navigation for all `/admin/*` views. |
| `id-cards/StudentIdFront.tsx` | `apps/lms-app` | Student front credential badge. |
| `id-cards/StudentIdBack.tsx` | `apps/lms-app` | Student back legal & emergency record. |
| `id-cards/MentorIdFront.tsx` | `apps/lms-app` | Mentor front faculty credential badge. |
| `id-cards/MentorIdBack.tsx` | `apps/lms-app` | Mentor back office & laboratory clearances. |
| `id-cards/AdminIdFront.tsx` | `apps/lms-app` | Admin front Root Clearance badge. |
| `id-cards/AdminIdBack.tsx` | `apps/lms-app` | Admin back Root Security Protocol card. |
| `ui/Badge.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | Status and role tags. |
| `ui/Button.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | Primary, secondary, outline, ghost buttons. |
| `ui/Card.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | Surface cards, metric cards. |
| `ui/CourseCard.tsx` | `apps/lms-app` | Course grid display. |
| `ui/EmptyState.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | Empty list illustrations and call-to-actions. |
| `ui/Input.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | Form text, email, password inputs. |
| `ui/Modal.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | Dialog overlays. |
| `ui/ProgressBar.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | Course progress, storage meters. |
| `ui/Select.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | Dropdown selectors. |
| `ui/StatCard.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | KPI cards. |
| `ui/Table.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | Data tables. |
| `ui/Tabs.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | Tab switchers. |
| `ui/TopHeader.tsx` | **Both** (`apps/loom-app`, `apps/lms-app`) | Top navigation bar with notifications and profile avatar. |

---

## 4. Backend API Endpoints & Application Ownership

Both frontend applications communicate with the **Java Spring Boot backend** on port 8080 (`http://localhost:8080/api`), maintaining all existing contracts:

```mermaid
graph TD
    subgraph Frontend Tier
        LoomApp["apps/loom-app (Port 3001)<br/>Recording & Video Collaboration"]
        LMSApp["apps/lms-app (Port 3002)<br/>Student, Mentor, Admin LMS"]
    end

    subgraph Backend Tier [Spring Boot 3.x - Port 8080]
        AuthCtrl["AuthController & GoogleAuth<br/>/api/auth/*"]
        VideoCtrl["VideoController<br/>/api/videos/*"]
        CourseCtrl["CourseController<br/>/api/courses/*"]
        MentorCtrl["MentorController<br/>/api/mentor/*"]
        AdminCtrl["AdminController<br/>/api/admin/*"]
        SettingsCtrl["Settings & Workspace<br/>/api/settings, /api/workspaces"]
    end

    subgraph Data Tier
        MongoAtlas[("MongoDB Atlas Database<br/>'loom' (19 Collections)")]
        GoogleDrive["Google Drive API v3<br/>Service Account Storage"]
    end

    LoomApp --> AuthCtrl
    LoomApp --> VideoCtrl
    LoomApp --> SettingsCtrl

    LMSApp --> AuthCtrl
    LMSApp --> CourseCtrl
    LMSApp --> MentorCtrl
    LMSApp --> AdminCtrl
    LMSApp --> VideoCtrl

    AuthCtrl --> MongoAtlas
    CourseCtrl --> MongoAtlas
    MentorCtrl --> MongoAtlas
    AdminCtrl --> MongoAtlas
    VideoCtrl --> MongoAtlas
    VideoCtrl --> GoogleDrive
```

### 4.1 Loom App API Endpoints
- **Videos:** `POST /api/videos/upload`, `GET /api/videos`, `GET /api/videos/{id}`, `PUT /api/videos/{id}`, `DELETE /api/videos/{id}`, `GET /api/videos/{id}/stream`, `POST /api/videos/{id}/editor-data`, `POST /api/videos/{id}/comments`, `PUT /api/videos/{id}/share`, `GET /api/videos/share/{token}`, `GET /api/videos/company-shared`
- **Workspaces:** `POST /api/workspaces`, `GET /api/workspaces/my`, `POST /api/workspaces/invite`, `GET /api/workspaces/{id}/members`
- **Settings:** `GET /api/settings`, `PUT /api/settings`
- **Auth & Identity:** `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`

### 4.2 LMS App API Endpoints
- **Authentication & User Management:** `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/mentor/accept-invitation`, `POST /api/auth/change-password`, `GET /api/users/profile`
- **Courses:** `GET /api/courses`, `POST /api/courses`, `PUT /api/courses/{id}`, `DELETE /api/courses/{id}`, `POST /api/courses/{id}/enroll`
- **Mentor Operations (43 endpoints):** `GET /api/mentor/profile`, `GET /api/mentor/stats`, `GET /api/mentor/courses`, `GET /api/mentor/assignments`, `POST /api/mentor/assignments/{id}/grade`, `GET /api/mentor/exams`, `GET /api/mentor/earnings`, `GET /api/mentor/students`, `GET /api/mentor/classes`, `GET /api/mentor/attendance`, `GET /api/mentor/analytics`
- **Admin Governance (34 endpoints):** `GET /api/admin/metrics`, `GET /api/admin/users`, `POST /api/admin/users`, `PUT /api/admin/users/{id}/role`, `DELETE /api/admin/users/{id}`, `GET /api/admin/mentors`, `POST /api/admin/mentors/invite`, `GET /api/admin/courses`, `GET /api/admin/finance`, `GET /api/admin/analytics`, `GET /api/admin/support/tickets`
- **Lesson Playback:** `GET /api/videos/{id}/stream` (used in student lesson viewer)

---

## 5. Database Collections & Ownership Matrix

MongoDB Atlas database `loom` hosts 19 collections. Ownership is distributed logically without altering schemas or collection names:

| MongoDB Collection | Primary App Owner | Access Permissions | Description |
|---|---|---|---|
| `users` | **LMS App** | LMS: Read/Write; Loom: Read/Auth | User accounts, hashed passwords, roles (`ROLE_STUDENT`, `ROLE_MENTOR`, `ROLE_ADMIN`). |
| `mentor_profiles` | **LMS App** | LMS: Read/Write | Mentor bios, hourly rates, skills, approval status. |
| `mentor_invitations` | **LMS App** | LMS: Read/Write | Invitation tokens, email bindings, expiration timestamps. |
| `courses` | **LMS App** | LMS: Read/Write | Course codes, titles, instructors, module lessons, Drive folder IDs. |
| `videos` | **Loom App** | Loom: Read/Write; LMS: Read (lessons) | Video metadata, Drive file IDs, duration, trimming edits, share tokens. |
| `video_comments` | **Loom App** | Loom: Read/Write | Comments and timestamps on recorded videos. |
| `workspaces` | **Loom App** | Loom: Read/Write | Loom team workspaces, member lists, branding. |
| `system_settings` | **LMS App** | LMS: Read/Write; Loom: Read | Global Drive folder IDs, storage quotas, platform settings. |
| `live_classes` | **LMS App** | LMS: Read/Write | Scheduled live webinar sessions, meetings links, dates. |
| `assignment_submissions` | **LMS App** | LMS: Read/Write | Student assignment submissions, mentor rubric grades, feedback. |
| `exams` | **LMS App** | LMS: Read/Write | Scheduled quizzes, question banks, time limits. |
| `exam_submissions` | **LMS App** | LMS: Read/Write | Student answer sheets and automated scores. |
| `project_briefs` | **LMS App** | LMS: Read/Write | Capstone project requirements and criteria. |
| `project_submissions` | **LMS App** | LMS: Read/Write | Student capstone project repositories and evaluations. |
| `course_resources` | **LMS App** | LMS: Read/Write | Attached lecture PDFs, reference materials. |
| `attendance_records` | **LMS App** | LMS: Read/Write | Roll calls and student attendance logs. |
| `monthly_reports` | **LMS App** | LMS: Read/Write | Student and mentor monthly progress assessments. |
| `student_issues` | **LMS App** | LMS: Read/Write | Support desk tickets and resolutions. |
| `mentor_transactions` | **LMS App** | LMS: Read/Write | Payout requests, platform fee ledger, withdrawal history. |

---

## 6. Google Drive & Video Recording Dependencies

1. **Storage Mechanism:**
   - Videos recorded in `loom-app` upload directly to Google Drive via the Spring Boot backend or Google Service Account.
   - Credentials file: `geonixa-loom-1acdad37ffd0.json` and `client_secret_*.json` remain in the project root / backend directory and are **NEVER** exposed to frontend client bundles.
2. **Streaming & Playback:**
   - Streamed via `/api/videos/{id}/stream` and `/api/videos/share/{token}/stream` supporting HTTP Range requests (`bytes=0-`).
   - Browser `MediaRecorder` in `apps/loom-app/src/app/record/page.tsx` outputs standard `video/webm;codecs=vp9,opus` and `video/mp4`.

---

## 7. Environment Variables Specification

### For `apps/loom-app/.env.example`:
```env
# Backend API Base (Spring Boot)
NEXT_PUBLIC_API_URL=http://localhost:8080/api

# Cross-Application Deep-Link to LMS
NEXT_PUBLIC_LMS_URL=http://localhost:3002

# Node.js Serverless SMTP (Workspace Invites)
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-app-password
```

### For `apps/lms-app/.env.example`:
```env
# Backend API Base (Spring Boot)
NEXT_PUBLIC_API_URL=http://localhost:8080/api

# Cross-Application Deep-Link to Loom Recorder
NEXT_PUBLIC_LOOM_URL=http://localhost:3001
```

---

## 8. Cross-Application Integration Points

| Origin | Destination | Trigger | Cross-App URL Contract |
|---|---|---|---|
| LMS Mentor Portal | Loom App | Mentor clicks "Record New Video Lesson" in Course Content | `${NEXT_PUBLIC_LOOM_URL}/record?courseId=${courseId}` |
| LMS Student Portal | Loom App | Student clicks "Open Video in Loom Studio" | `${NEXT_PUBLIC_LOOM_URL}/video/${videoId}` |
| Loom App Header | LMS App | User clicks "Academy / Courses" | `${NEXT_PUBLIC_LMS_URL}/student/courses` |
| Loom App Auth | LMS App | User clicks "Sign In / Register" | `${NEXT_PUBLIC_LMS_URL}/login` |
| Shared Video Link | Loom App | Public user views shared video token | `${NEXT_PUBLIC_LOOM_URL}/s/${token}` |

---

## 9. Monorepo Configuration Strategy

- Root `package.json` with npm workspaces:
  ```json
  {
    "name": "geonixa-monorepo",
    "private": true,
    "workspaces": [
      "apps/loom-app",
      "apps/lms-app"
    ]
  }
  ```
- Both `apps/loom-app` and `apps/lms-app` will be configured as fully independent applications ready for Vercel deployment with their own `package.json`, `next.config.ts`, and `tsconfig.json`.

---

*Inventory Phase 1 complete. Proceeding to safe phased implementation.*
