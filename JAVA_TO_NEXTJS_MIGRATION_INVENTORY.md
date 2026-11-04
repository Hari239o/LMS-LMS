# Java Spring Boot to Next.js API Route Handlers Migration Inventory & Strategy

> **Status:** AUDIT & ARCHITECTURAL PLAN COMPLETE (PRE-MIGRATION)  
> **Java Retention Status:** Java backend preserved 100% intact — NO code deleted, NO credentials rotated, NO schemas modified.  
> **Target Framework:** Next.js 16.3.4 (App Router) with Route Handlers, MongoDB Atlas driver, and Vercel serverless deployment.

---

## 1. Executive Summary & Inventory Counts

This comprehensive audit catalogs every Spring Boot component, MongoDB model, security filter, and frontend API dependency in the Geonixa LOOM project.

### Discovered Inventory Metrics

| Metric | Count | Details |
| :--- | :---: | :--- |
| **Total Spring Boot Endpoints Discovered** | **111** | Across 9 REST Controllers |
| **Directly Migratable to Next.js Route Handlers** | **108** | Pure JSON CRUD, aggregation, and query endpoints |
| **Endpoints Requiring Architectural Redesign** | **3** | Direct video streaming & multi-part file uploads |
| **Spring Boot Controllers Audited** | **9** | Auth, GoogleAuth, Health, Workspace, Settings, Course, Video, Mentor, Admin |
| **MongoDB Collections / Models Audited** | **19** | User, MentorProfile, MentorInvitation, Course, Video, VideoComment, SystemSettings, Workspace, LiveClass, AssignmentSubmission, Exam, ExamSubmission, ProjectBrief, ProjectSubmission, CourseResource, AttendanceRecord, MonthlyReport, StudentIssue, MentorTransaction |
| **Spring Data Repositories Audited** | **18** | All database access abstractions |
| **Java Scheduled Jobs (`@Scheduled`)** | **0** | No Spring cron tasks active (background threads used for video transcoding) |
| **Frontend Screens Dependent on Java Backend** | **18+** | All `/admin/*`, `/mentor/*`, `/workspace/*`, `/record`, `/library`, `/video/[id]`, `/settings` |

---

## 2. Environment, Versions & Configuration Audit

### 2.1 Next.js Frontend Environment

- **Project Root:** `d:\PROJECTS\Geonixa LOOM\frontend`
- **Next.js Version:** `16.3.4` (React `19.2.8`, React-DOM `19.2.8`)
- **Package Scripts:**
  - `dev`: `next dev` (Port 3000)
  - `build`: `next build`
  - `start`: `next start`
  - `lint`: `eslint`
- **Current App Router Handlers:** `frontend/src/app/api/invite/route.ts` (Nodemailer Gmail SMTP)
- **Required New Node.js Dependencies for Serverless Backend:**
  - `mongodb` (v6.x) or `mongoose`: Native official MongoDB connection pooling for serverless
  - `jose` or `jsonwebtoken`: JWT verification and signing (HS256)
  - `bcryptjs`: Password hashing matching Spring's `BCryptPasswordEncoder`
  - `googleapis`: Google Drive API v3 client for Drive file/folder metadata and resumable session URLs

### 2.2 Database Configuration (MongoDB Atlas)

- **Atlas URI Setting:** `spring.data.mongodb.uri` in `backend/src/main/resources/application.properties`
- **Cluster:** MongoDB Atlas Cluster (`Cluster0`)
- **Target Database:** `loom`
- **Compatibility:** Native BSON/JSON mapping in Node.js matches Spring Data MongoDB models directly. `_id` fields are strings or ObjectIds, and field names match 1:1.

---

## 3. Complete Endpoint Catalog & Migration Mapping (111 Endpoints)

### 3.1 Authentication & Profile (`AuthController` & `GoogleAuthController` — 7 Endpoints)

| # | Method | Spring Boot URI | Proposed Next.js Route Handler | Role / Auth | Data Persistence | Validation & Security Rules |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | POST | `/api/auth/register` | `/api/auth/register/route.ts` | Public | `users` | Validate email regex, password length >= 6, duplicate email check, hash with bcrypt (10 rounds) |
| 2 | POST | `/api/auth/login` | `/api/auth/login/route.ts` | Public | `users` | Verify email exists, bcrypt verify, issue HS256 JWT (subject=email, role, 5h expiry) |
| 3 | GET | `/api/auth/me` | `/api/auth/me/route.ts` | Authenticated | `users` | Verify Bearer JWT, extract subject, return user sanitizing password hash |
| 4 | POST | `/api/auth/mentor/accept-invitation` | `/api/auth/mentor/accept-invitation/route.ts` | Public | `mentor_invitations`, `users`, `mentor_profiles` | Validate token, check expiry/status='PENDING', create user with ROLE_MENTOR, init profile, mark ACCEPTED |
| 5 | POST | `/api/auth/change-password` | `/api/auth/change-password/route.ts` | Authenticated | `users` | Verify old password with bcrypt, hash new password, update user |
| 6 | GET | `/api/auth/google/url` | `/api/auth/google/url/route.ts` | Public / Auth | N/A | Generate OAuth2 authorization URL with Google Drive scopes & offline access |
| 7 | GET | `/api/auth/google/callback` | `/api/auth/google/callback/route.ts` | Public | N/A / tokens | Exchange code for tokens, persist user credentials |

### 3.2 System Health & Workspaces (`HealthController` & `WorkspaceController` — 5 Endpoints)

| # | Method | Spring Boot URI | Proposed Next.js Route Handler | Role / Auth | Data Persistence | Validation & Security Rules |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 8 | GET | `/api/health` | `/api/health/route.ts` | Public | N/A | Return status UP, timestamp, ping MongoDB |
| 9 | POST | `/api/workspaces` | `/api/workspaces/route.ts` | Authenticated | `workspaces`, `users` | Validate name, create workspace with ownerId = currentUser.id, update user workspaceId |
| 10 | GET | `/api/workspaces/my` | `/api/workspaces/my/route.ts` | Authenticated | `workspaces`, `users` | Lookup workspace by user.workspaceId or ownerId |
| 11 | POST | `/api/workspaces/invite` | `/api/workspaces/invite/route.ts` | Authenticated | `users` | Validate workspace ownership/role, send invitation email via Nodemailer |
| 12 | GET | `/api/workspaces/{id}/members` | `/api/workspaces/[id]/members/route.ts` | Authenticated | `users` | Verify caller is member of workspace {id}, return member list |

### 3.3 System Settings (`SettingsController` — 2 Endpoints)

| # | Method | Spring Boot URI | Proposed Next.js Route Handler | Role / Auth | Data Persistence | Validation & Security Rules |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 13 | GET | `/api/settings` | `/api/settings/route.ts` | Authenticated | `system_settings` | Return active system configuration (Drive folders, limits) |
| 14 | PUT | `/api/settings` | `/api/settings/route.ts` | ADMIN | `system_settings` | Restrict to ROLE_ADMIN, update global system settings |

### 3.4 Courses (`CourseController` — 4 Endpoints)

| # | Method | Spring Boot URI | Proposed Next.js Route Handler | Role / Auth | Data Persistence | Validation & Security Rules |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 15 | GET | `/api/courses` | `/api/courses/route.ts` | Authenticated | `courses` | Filter by user workspace, return list of courses |
| 16 | POST | `/api/courses` | `/api/courses/route.ts` | ADMIN / MENTOR | `courses` | Validate course name, code, instructor; auto-create Google Drive course folder |
| 17 | PUT | `/api/courses/{id}` | `/api/courses/[id]/route.ts` | ADMIN / MENTOR | `courses` | Check ownership or admin role, update course details |
| 18 | DELETE | `/api/courses/{id}` | `/api/courses/[id]/route.ts` | ADMIN / MENTOR | `courses` | Check ownership or admin role, delete course |

### 3.5 Videos, Recording & Sharing (`VideoController` — 16 Endpoints)

| # | Method | Spring Boot URI | Proposed Next.js Route Handler | Role / Auth | Data Persistence | Validation & Security Rules |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 19 | POST | `/api/videos/upload` | `/api/videos/upload-session/route.ts` & `/api/videos/complete/route.ts` | Authenticated | `videos` | **Redesign required:** Create resumable Drive session; client uploads direct to Google; complete route saves metadata |
| 20 | GET | `/api/videos/sync` | `/api/videos/sync/route.ts` | Authenticated | `videos` | Query Google Drive files, upsert missing records, clean orphan entries |
| 21 | GET | `/api/videos` | `/api/videos/route.ts` | Authenticated | `videos` | Paginated query filtered by ownerId, workspaceId, or courseId |
| 22 | GET | `/api/videos/{id}` | `/api/videos/[id]/route.ts` | Authenticated | `videos` | Check video owner, workspace share, or public share token |
| 23 | PUT | `/api/videos/{id}` | `/api/videos/[id]/route.ts` | Authenticated | `videos` | Verify video.ownerId === currentUser.id, update title/metadata |
| 24 | DELETE | `/api/videos/{id}` | `/api/videos/[id]/route.ts` | Authenticated | `videos` | Verify ownership or ADMIN; delete Google Drive file + MongoDB record |
| 25 | POST | `/api/videos/{id}/editor-data` | `/api/videos/[id]/editor-data/route.ts` | Authenticated | `videos` | Verify ownership; update editor JSON timeline/cuts |
| 26 | POST | `/api/videos/{id}/comments` | `/api/videos/[id]/comments/route.ts` | Authenticated | `videos` | Push comment into video.comments array with timestamp, author |
| 27 | DELETE | `/api/videos/{id}/comments/{commentId}` | `/api/videos/[id]/comments/[commentId]/route.ts` | Authenticated | `videos` | Pull comment if author === currentUser or video owner |
| 28 | PUT | `/api/videos/{id}/comments/{commentId}` | `/api/videos/[id]/comments/[commentId]/route.ts` | Authenticated | `videos` | Update comment text if author === currentUser |
| 29 | GET | `/api/videos/{id}/stream` | `/api/videos/[id]/stream/route.ts` | Authenticated | `videos` | **Redesign required:** Stream proxy or redirect to Google Drive stream with range headers |
| 30 | PUT | `/api/videos/{id}/share` | `/api/videos/[id]/share/route.ts` | Authenticated | `videos` | Verify ownership; toggle isPublic flag, generate or clear shareToken |
| 31 | GET | `/api/videos/share/{token}` | `/api/videos/share/[token]/route.ts` | Public | `videos` | Find video by shareToken where isPublic=true; return safe projection |
| 32 | GET | `/api/videos/share/{token}/stream` | `/api/videos/share/[token]/stream/route.ts` | Public | `videos` | **Redesign required:** Stream proxy or redirect to Google Drive stream with range headers |
| 33 | PUT | `/api/videos/{id}/company-share` | `/api/videos/[id]/company-share/route.ts` | Authenticated | `videos` | Verify ownership; toggle isCompanyShared flag |
| 34 | GET | `/api/videos/company-shared` | `/api/videos/company-shared/route.ts` | Authenticated | `videos` | Find videos where workspaceId === user.workspaceId AND isCompanyShared=true |

### 3.6 Mentor Management & Operations (`MentorController` — 43 Endpoints)

| # | Method | Spring Boot URI | Proposed Next.js Route Handler | Role / Auth | Data Persistence | Validation & Security Rules |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 35 | GET | `/api/mentor/profile` | `/api/mentor/profile/route.ts` | MENTOR / ADMIN | `mentor_profiles` | Fetch profile by user ID |
| 36 | PUT | `/api/mentor/profile` | `/api/mentor/profile/route.ts` | MENTOR / ADMIN | `mentor_profiles` | Validate bio, hourlyRate, skills, update profile |
| 37 | GET | `/api/mentor/stats` | `/api/mentor/stats/route.ts` | MENTOR / ADMIN | Multiple | Aggregate total courses, live classes, students, earnings |
| 38 | GET | `/api/mentor/courses` | `/api/mentor/courses/route.ts` | MENTOR / ADMIN | `courses` | List courses where mentorId === currentUser.id |
| 39 | GET | `/api/mentor/courses/{id}` | `/api/mentor/courses/[id]/route.ts` | MENTOR / ADMIN | `courses` | Verify ownership or ADMIN; return course details |
| 40 | POST | `/api/mentor/courses` | `/api/mentor/courses/route.ts` | MENTOR / ADMIN | `courses` | Create new course under mentor |
| 41 | PUT | `/api/mentor/courses/{id}` | `/api/mentor/courses/[id]/route.ts` | MENTOR / ADMIN | `courses` | Update course details |
| 42 | DELETE | `/api/mentor/courses/{id}` | `/api/mentor/courses/[id]/route.ts` | MENTOR / ADMIN | `courses` | Delete course |
| 43 | GET | `/api/mentor/classes` | `/api/mentor/classes/route.ts` | MENTOR / ADMIN | `live_classes` | List live classes for mentor |
| 44 | POST | `/api/mentor/classes` | `/api/mentor/classes/route.ts` | MENTOR / ADMIN | `live_classes` | Schedule live class (date, time, duration, meeting link) |
| 45 | PUT | `/api/mentor/classes/{id}` | `/api/mentor/classes/[id]/route.ts` | MENTOR / ADMIN | `live_classes` | Update live class schedule/status |
| 46 | DELETE | `/api/mentor/classes/{id}` | `/api/mentor/classes/[id]/route.ts` | MENTOR / ADMIN | `live_classes` | Cancel live class |
| 47 | GET | `/api/mentor/assignments` | `/api/mentor/assignments/route.ts` | MENTOR / ADMIN | `assignment_submissions` | List submitted assignments for mentor's courses |
| 48 | POST | `/api/mentor/assignments/{id}/grade` | `/api/mentor/assignments/[id]/grade/route.ts` | MENTOR / ADMIN | `assignment_submissions` | Grade assignment, provide feedback, update status |
| 49 | GET | `/api/mentor/exams` | `/api/mentor/exams/route.ts` | MENTOR / ADMIN | `exams` | List exams created by mentor |
| 50 | POST | `/api/mentor/exams` | `/api/mentor/exams/route.ts` | MENTOR / ADMIN | `exams` | Create exam draft / publish exam |
| 51 | GET | `/api/mentor/projects` | `/api/mentor/projects/route.ts` | MENTOR / ADMIN | `project_briefs`, `project_submissions` | List capstone project submissions |
| 52 | POST | `/api/mentor/projects` | `/api/mentor/projects/route.ts` | MENTOR / ADMIN | `project_briefs` | Create project brief |
| 53 | POST | `/api/mentor/projects/{id}/feedback` | `/api/mentor/projects/[id]/feedback/route.ts` | MENTOR / ADMIN | `project_submissions` | Post review & evaluation for project |
| 54 | GET | `/api/mentor/resources` | `/api/mentor/resources/route.ts` | MENTOR / ADMIN | `course_resources` | List learning resources |
| 55 | POST | `/api/mentor/resources` | `/api/mentor/resources/route.ts` | MENTOR / ADMIN | `course_resources` | Create learning resource |
| 56 | DELETE | `/api/mentor/resources/{id}` | `/api/mentor/resources/[id]/route.ts` | MENTOR / ADMIN | `course_resources` | Delete resource |
| 57 | GET | `/api/mentor/students` | `/api/mentor/students/route.ts` | MENTOR / ADMIN | `users` | Query students enrolled in mentor's courses |
| 58 | GET | `/api/mentor/attendance` | `/api/mentor/attendance/route.ts` | MENTOR / ADMIN | `attendance_records` | Query attendance records |
| 59 | POST | `/api/mentor/attendance` | `/api/mentor/attendance/route.ts` | MENTOR / ADMIN | `attendance_records` | Record student attendance |
| 60 | GET | `/api/mentor/reports` | `/api/mentor/reports/route.ts` | MENTOR / ADMIN | `monthly_reports` | Monthly performance reports |
| 61 | GET | `/api/mentor/analytics` | `/api/mentor/analytics/route.ts` | MENTOR / ADMIN | Multiple | Overall analytics overview |
| 62 | GET | `/api/mentor/analytics/engagement` | `/api/mentor/analytics/engagement/route.ts` | MENTOR / ADMIN | Multiple | Student engagement breakdown |
| 63 | GET | `/api/mentor/analytics/completion` | `/api/mentor/analytics/completion/route.ts` | MENTOR / ADMIN | Multiple | Course completion percentages |
| 64 | GET | `/api/mentor/analytics/feedback` | `/api/mentor/analytics/feedback/route.ts` | MENTOR / ADMIN | Multiple | Ratings and reviews breakdown |
| 65 | GET | `/api/mentor/settings` | `/api/mentor/settings/route.ts` | MENTOR / ADMIN | `mentor_profiles` | Mentor personal preferences |
| 66 | PUT | `/api/mentor/settings` | `/api/mentor/settings/route.ts` | MENTOR / ADMIN | `mentor_profiles` | Update preferences |
| 67 | GET | `/api/mentor/support/issues` | `/api/mentor/support/issues/route.ts` | MENTOR / ADMIN | `student_issues` | List student support tickets |
| 68 | POST | `/api/mentor/support/issues` | `/api/mentor/support/issues/route.ts` | MENTOR / ADMIN | `student_issues` | Submit support ticket |
| 69 | PUT | `/api/mentor/support/issues/{id}` | `/api/mentor/support/issues/[id]/route.ts` | MENTOR / ADMIN | `student_issues` | Respond to / resolve ticket |
| 70 | GET | `/api/mentor/support/faq` | `/api/mentor/support/faq/route.ts` | MENTOR / ADMIN | Static / DB | Return mentor FAQs |
| 71 | POST | `/api/mentor/schedule/sync-calendar` | `/api/mentor/schedule/sync-calendar/route.ts` | MENTOR / ADMIN | `live_classes` | Sync classes with external calendar |
| 72 | GET | `/api/mentor/schedule/upcoming` | `/api/mentor/schedule/upcoming/route.ts` | MENTOR / ADMIN | `live_classes` | Upcoming live classes list |
| 73 | POST | `/api/mentor/schedule/book-session` | `/api/mentor/schedule/book-session/route.ts` | MENTOR / ADMIN | `live_classes` | Book 1-on-1 mentoring session |
| 74 | GET | `/api/mentor/reviews` | `/api/mentor/reviews/route.ts` | MENTOR / ADMIN | Multiple | List student reviews |
| 75 | POST | `/api/mentor/reviews/{id}/reply` | `/api/mentor/reviews/[id]/reply/route.ts` | MENTOR / ADMIN | Multiple | Post reply to review |
| 76 | GET | `/api/mentor/earnings` | `/api/mentor/earnings/route.ts` | MENTOR / ADMIN | `mentor_transactions` | Payout history and pending balances |
| 77 | POST | `/api/mentor/earnings/withdraw` | `/api/mentor/earnings/withdraw/route.ts` | MENTOR / ADMIN | `mentor_transactions` | Request withdrawal |

### 3.7 Administrator Management & Dashboard (`AdminController` — 34 Endpoints)

| # | Method | Spring Boot URI | Proposed Next.js Route Handler | Role / Auth | Data Persistence | Validation & Security Rules |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 78 | GET | `/api/admin/metrics` | `/api/admin/metrics/route.ts` | ADMIN | Multiple | Aggregated dashboard KPI counters |
| 79 | GET | `/api/admin/users` | `/api/admin/users/route.ts` | ADMIN | `users` | Paginated search, role filters, status filters |
| 80 | POST | `/api/admin/users` | `/api/admin/users/route.ts` | ADMIN | `users` | Provision user, validate email uniqueness, bcrypt pass |
| 81 | PUT | `/api/admin/users/{id}/role` | `/api/admin/users/[id]/role/route.ts` | ADMIN | `users` | Update user role (ROLE_STUDENT, ROLE_MENTOR, ROLE_ADMIN) |
| 82 | DELETE | `/api/admin/users/{id}` | `/api/admin/users/[id]/route.ts` | ADMIN | `users` | Prevent self-deletion, delete user record |
| 83 | GET | `/api/admin/mentors` | `/api/admin/mentors/route.ts` | ADMIN | `users`, `mentor_profiles` | List all mentors with profile data |
| 84 | POST | `/api/admin/mentors/invite` | `/api/admin/mentors/invite/route.ts` | ADMIN | `mentor_invitations` | Generate secure token, bound to email, dispatch email |
| 85 | GET | `/api/admin/mentors/invitations` | `/api/admin/mentors/invitations/route.ts` | ADMIN | `mentor_invitations` | List pending, accepted, expired invitations |
| 86 | PUT | `/api/admin/mentors/{id}/status` | `/api/admin/mentors/[id]/status/route.ts` | ADMIN | `mentor_profiles` | Approve, suspend, or activate mentor |
| 87 | DELETE | `/api/admin/mentors/{id}` | `/api/admin/mentors/[id]/route.ts` | ADMIN | `users`, `mentor_profiles` | Remove mentor and associated profile |
| 88 | GET | `/api/admin/courses` | `/api/admin/courses/route.ts` | ADMIN | `courses` | List all system courses with stats |
| 89 | POST | `/api/admin/courses` | `/api/admin/courses/route.ts` | ADMIN | `courses` | Admin course creation with Drive folder binding |
| 90 | PUT | `/api/admin/courses/{id}` | `/api/admin/courses/[id]/route.ts` | ADMIN | `courses` | Update course metadata |
| 91 | DELETE | `/api/admin/courses/{id}` | `/api/admin/courses/[id]/route.ts` | ADMIN | `courses` | Delete course |
| 92 | GET | `/api/admin/recordings` | `/api/admin/recordings/route.ts` | ADMIN | `videos` | Audit all system recordings |
| 93 | DELETE | `/api/admin/recordings/{id}` | `/api/admin/recordings/[id]/route.ts` | ADMIN | `videos` | Delete recording from Drive and database |
| 94 | GET | `/api/admin/assignments` | `/api/admin/assignments/route.ts` | ADMIN | `assignment_submissions` | Global assignment review |
| 95 | GET | `/api/admin/exams` | `/api/admin/exams/route.ts` | ADMIN | `exams` | Global exam management |
| 96 | POST | `/api/admin/exams` | `/api/admin/exams/route.ts` | ADMIN | `exams` | Schedule/publish examination |
| 97 | DELETE | `/api/admin/exams/{id}` | `/api/admin/exams/[id]/route.ts` | ADMIN | `exams` | Cancel examination |
| 98 | GET | `/api/admin/transactions` | `/api/admin/transactions/route.ts` | ADMIN | `mentor_transactions` | System ledger and payout history |
| 99 | POST | `/api/admin/transactions/payout` | `/api/admin/transactions/payout/route.ts` | ADMIN | `mentor_transactions` | Process payout transaction |
| 100 | GET | `/api/admin/analytics` | `/api/admin/analytics/route.ts` | ADMIN | Multiple | Deep revenue and platform analytics |
| 101 | GET | `/api/admin/settings` | `/api/admin/settings/route.ts` | ADMIN | `system_settings` | System configuration |
| 102 | PUT | `/api/admin/settings` | `/api/admin/settings/route.ts` | ADMIN | `system_settings` | Update system configuration |
| 103 | GET | `/api/admin/support/tickets` | `/api/admin/support/tickets/route.ts` | ADMIN | `student_issues` | Helpdesk ticket queue |
| 104 | PUT | `/api/admin/support/tickets/{id}` | `/api/admin/support/tickets/[id]/route.ts` | ADMIN | `student_issues` | Update ticket status / reply |
| 105 | GET | `/api/admin/notifications` | `/api/admin/notifications/route.ts` | ADMIN | Notifications | List broadcast announcements |
| 106 | POST | `/api/admin/notifications` | `/api/admin/notifications/route.ts` | ADMIN | Notifications | Broadcast system announcement |
| 107 | GET | `/api/admin/security/audit-logs` | `/api/admin/security/audit-logs/route.ts` | ADMIN | Security logs | Query administrative action logs |
| 108 | POST | `/api/admin/security/backup` | `/api/admin/security/backup/route.ts` | ADMIN | N/A | Trigger MongoDB snapshot / archive |
| 109 | GET | `/api/admin/drive/status` | `/api/admin/drive/status/route.ts` | ADMIN | Google Drive | Verify Service Account quota & status |
| 110 | POST | `/api/admin/drive/sync` | `/api/admin/drive/sync/route.ts` | ADMIN | Google Drive, `videos` | Run manual Drive reconciler |
| 111 | POST | `/api/admin/drive/configure` | `/api/admin/drive/configure/route.ts` | ADMIN | `system_settings` | Configure root Google Drive folder ID |

---

## 4. Architectural Redesign for Vercel Serverless

### 4.1 The Serverless Constraints on Vercel

Vercel Route Handlers run on AWS Lambda / microVMs with strict technical guardrails:

1. **Request Body Size Limit:** 4.5 MB maximum payload. Standard video recordings (50 MB – 500 MB) trigger `413 Payload Too Large`.
2. **Function Execution Timeouts:** 10 seconds (Hobby), 15–60 seconds (Pro), up to 300s with special config. Encoding video or buffering large uploads easily exceeds this.
3. **Stateless & Ephemeral Filesystem:** Only `/tmp` (512 MB) is writable, and files vanish when the lambda container freezes or terminates.
4. **No Background Threads:** In Spring Boot, `new Thread(() -> { ... }).start()` allowed returning HTTP 200 while transcoding ran in the background. On Vercel, any un-awaited background promise is instantly killed when the HTTP response finishes.

### 4.2 Redesign 1: Large Video Resumable Uploads via Google Drive API

Instead of proxying multi-megabyte video streams through a Vercel Function to Tomcat:

```mermaid
sequenceDiagram
    autonumber
    actor User as Browser / Recorder
    participant API as Next.js Route Handler (/api/videos/upload-session)
    participant Drive as Google Drive API
    participant DB as MongoDB Atlas

    User->>API: POST /api/videos/upload-session {title, courseId, mimeType, size}
    Note over API: Authenticate user & role.<br/>Use Google Service Account<br/>to initiate resumable session.
    API->>Drive: POST https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable
    Drive-->>API: 200 OK + Resumable Upload URL
    API->>DB: Insert video record (status: "UPLOADING")
    API-->>User: Return {uploadUrl, videoId}
    
    Note over User,Drive: Browser streams raw video chunks (5MB slices)<br/>DIRECTLY to Google Drive. ZERO Vercel bandwidth used.
    User->>Drive: PUT [uploadUrl] (Content-Range chunked bytes)
    Drive-->>User: 200 OK (Upload Complete, fileId created)

    User->>API: POST /api/videos/complete {videoId, fileId}
    API->>DB: Update video record (status: "READY", driveFileId: fileId)
    API-->>User: Return {success: true, video}
```

**Benefits:**

- **Zero Vercel Body Limit Issues:** Video files of any size (up to Google Drive's 5 TB limit) stream directly from client to Drive.
- **Fast Response:** Resumable session initiation takes < 300ms.
- **Reliable Resumption:** If network drops mid-recording, standard Google Resumable protocol resumes from the last byte.

### 4.3 Redesign 2: Video Streaming & Playback

Spring Boot currently reads input streams from Google Drive through Tomcat with `Accept-Ranges: bytes` buffer pipes.  
**Serverless Redesign:**

- When a user requests `/api/videos/[id]/stream`, the Route Handler checks authentication and permissions (ownership, company sharing, public share token).
- Instead of piping entire multi-gigabyte files through the Vercel Function:
  1. For public or shared videos, return an HTTP 307 Temporary Redirect to Google Drive's direct content URL (`webContentLink` or signed proxy token).
  2. Or, for private videos requiring authentication masking, stream byte ranges using standard web `ReadableStream` with `Accept-Ranges` and `Content-Range` headers, bounded to small chunk windows.

### 4.4 Redesign 3: Video Transcoding (ffmpeg / JAVE2)

In Spring Boot, `VideoCompressionService` used native ffmpeg binaries to transcode videos to H.264/AAC.  
**Serverless Strategy:**

- **Client-Side Compression (Recommended):** The frontend Loom recorder (`/record`) already uses MediaRecorder API with WebM/VP8/VP9. Enabling WebCodecs or lightweight WebAssembly transcoding produces optimized MP4/WebM directly on the user's hardware before upload.
- **Async Cloud Transcoder (Optional):** If server-side transcoding is required, trigger an event to Google Cloud Run or AWS Lambda with ffmpeg layer, updating the MongoDB document status via webhook.

---

## 5. Security, Secrets & Environment Variables Audit

### 5.1 Environment Variables Matrix

> **Security Rule:** Secret values are NEVER printed or logged.

| Environment Variable | Source / Location | Purpose | Required in Vercel |
| :--- | :--- | :--- | :--- |
| `MONGODB_URI` | `backend/.../application.properties` | MongoDB Atlas cluster connection string | Yes |
| `JWT_SECRET` | `backend/.../application.properties` | 256-bit HMAC key for HS256 tokens | Yes (Must match Spring Boot) |
| `JWT_EXPIRATION` | `backend/.../application.properties` | Token expiration in ms (86400000 or 18000000) | Yes |
| `GMAIL_USER` | `frontend/.env.local` | Nodemailer Gmail account for invitations | Yes |
| `GMAIL_PASS` | `frontend/.env.local` | Gmail App Password for SMTP | Yes |
| `GOOGLE_CLIENT_ID` | `client_secret_*.json` | OAuth 2.0 Web Client ID | Yes |
| `GOOGLE_CLIENT_SECRET` | `client_secret_*.json` | OAuth 2.0 Web Client Secret | Yes |
| `GOOGLE_REDIRECT_URI` | `GoogleDriveService.java` | OAuth callback URI | Yes |
| `GOOGLE_SERVICE_ACCOUNT_KEY` | `geonixa-loom-*.json` | GCP Service Account credentials JSON | Yes (JSON string or base64) |
| `DRIVE_DEFAULT_FOLDER_ID` | `VideoController.java` | Fallback Drive upload folder ID | Yes |

### 5.2 Git Repository & Secret Leak Prevention

- **Current Git Status:** Git repository is not currently initialized in this workspace (`fatal: not a git repository`).
- **Loose Secret Files Present:**
  - `client_secret_558540289716-o35vj7kac9l2opqso4seahco6v76tn93.apps.googleusercontent.com.json`
  - `geonixa-loom-1acdad37ffd0.json`
  - `backend/src/main/resources/credentials.json`
  - `frontend/.env.local`
- **Mandatory Action Before Git Init / Push:**  
  A root `.gitignore` must be created containing:

```gitignore
# Secrets and Service Accounts
*.json
!package.json
!tsconfig.json
!components.json
.env*
!.env.example
credentials.json
tokens/
tmp/
```

---

## 6. Data, Record & Auth Continuity Guarantee

| Area | Current Spring Boot Implementation | Next.js Equivalent Implementation | Continuity Guarantee |
| :--- | :--- | :--- | :--- |
| **Password Hashing** | `BCryptPasswordEncoder` (10 rounds, `$2a$`) | `bcryptjs.compare()` | **100% Compatible.** Existing users can log in immediately without password reset. |
| **JWT Verification** | `io.jsonwebtoken` (HS256 with `jwt.secret`) | `jose.jwtVerify()` or `jsonwebtoken` | **100% Compatible.** Active user sessions remain valid; claims match 1:1. |
| **MongoDB Records** | Spring Data MongoDB `@Document` classes | Native MongoDB Collection queries | **100% Compatible.** Schemas are preserved exactly as stored in Atlas. |
| **Drive File IDs** | Stored in `videos.driveFileId` | Queried by `driveFileId` | **100% Compatible.** All existing recordings remain accessible. |
| **Public Video Share Tokens** | UUID strings in `videos.shareToken` | Queried by `shareToken` | **100% Compatible.** Existing share links (`/video/share/[token]`) continue working. |

---

## 7. Staged Migration Roadmap

```mermaid
graph TD
    P1[Phase 1: DB & Auth Engine] --> P2[Phase 2: Workspaces, Settings & Courses]
    P2 --> P3[Phase 3: Mentor Operations API]
    P3 --> P4[Phase 4: Admin Dashboard API]
    P4 --> P5[Phase 5: Direct Drive Resumable Uploads & Streaming]
    P5 --> P6[Phase 6: End-to-End Validation & Cutover]
```

### Phase 1: Shared Database, Auth & Security Foundations

- Install `mongodb`, `jose`, `bcryptjs`, and `googleapis` in `frontend/`.
- Create `src/lib/db.ts`: Connection-cached MongoDB client using `MONGODB_URI`.
- Create `src/lib/auth.ts`: Middleware/utility for JWT extraction, role enforcement (`ROLE_ADMIN`, `ROLE_MENTOR`, `ROLE_STUDENT`), and password hashing.
- Implement `/api/auth/*` handlers: `register`, `login`, `me`, `mentor/accept-invitation`, `change-password`.
- Verify with existing seeded credentials without modifying database records.

### Phase 2: Workspaces, Settings & Core Courses

- Implement `/api/workspaces/*` (creation, current workspace, member listing).
- Implement `/api/settings/*` (global configuration).
- Implement `/api/courses/*` (course CRUD, student listing).

### Phase 3: Mentor Portal API Handlers

- Implement all 43 mentor endpoints in `frontend/src/app/api/mentor/**`.
- Cover profile, statistics, live classes, assignments grading, exams, capstone projects, course resources, attendance, earnings, and support issues.

### Phase 4: Admin Dashboard API Handlers

- Implement all 34 admin endpoints in `frontend/src/app/api/admin/**`.
- Cover metrics, user management, mentor approvals, course audit, ledger/payouts, support queue, and Drive status.

### Phase 5: Resumable Video Uploads & Google Drive Integration

- Create Google Drive serverless helper using Service Account.
- Implement `/api/videos/upload-session` and `/api/videos/complete`.
- Implement video metadata CRUD, comments, and sharing endpoints.
- Update frontend `api.uploadVideo()` to use Google Drive Resumable protocol directly.

### Phase 6: Cutover, Validation & Rollback Architecture

- **Dual-Run Mode:** `frontend/src/lib/api.ts` can switch `NEXT_PUBLIC_API_URL` between Spring Boot (port 8080) and local Next.js Route Handlers (`/api`) using an environment toggle.
- **Rollback Guarantee:** Since Java code is completely preserved and database schemas are untouched, switching back to Spring Boot requires only reverting `NEXT_PUBLIC_API_URL=http://localhost:8080`.

---

## 8. External Services & Non-Eliminable Deployment Costs

Migrating away from the Java Spring Boot backend removes the need for a dedicated Java hosting server (e.g., AWS EC2, DigitalOcean Droplet, Render Web Service, or Heroku Dyno, saving approx. $15–$50/month in compute).

However, the following external services and operational costs **cannot be eliminated**:

1. **MongoDB Atlas Hosting:**
   - **Cost:** Free tier (M0) for development/testing; $57+/month for production (M10) with automatic backups, high availability, and dedicated RAM.
   - **Necessity:** Required for all persistent state.
2. **Google Drive / Google Workspace Storage:**
   - **Cost:** Google Workspace Business Standard ($12/user/month for 2 TB pooled storage) or Google Cloud Storage pricing ($0.020/GB/month).
   - **Necessity:** Video recordings and course media storage.
3. **Vercel Hosting:**
   - **Cost:** Free (Hobby) for personal non-commercial projects; $20/month per member (Pro) for commercial use, higher execution limits, and team collaboration.
   - **Necessity:** Next.js Route Handlers and web application hosting.
4. **Email Dispatch (SMTP / API):**
   - **Cost:** Free (Gmail SMTP for low volume) or $15–$20/month (Resend / SendGrid / Postmark for production delivery guarantees).
   - **Necessity:** Mentor invitations, workspace invites, and password notifications.
5. **Domain & DNS:**
   - **Cost:** $10–$20/year for custom domain registration and DNS management.
