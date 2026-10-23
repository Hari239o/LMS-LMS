# Geonixa LMS App (`apps/lms-app`)

The comprehensive Learning Management System in the Geonixa Monorepo, encompassing Student, Mentor, and Administrator portals along with the Profile ID Credential Studio.

## 1. Scope & Features
- **Student Academy Portal (`/student`):**
  - Course Explorer & Learning Player (`/student/courses`, `/student/courses/[id]/learn`, `/student/courses/[id]/play`)
  - Submissions & Project Tracking (`/student/assignments`, `/student/projects`)
  - Examination Center (`/student/exams`)
  - Attendance, Certificates & Reports (`/student/attendance`, `/student/certificates`, `/student/monthly-reports`)
  - Live Classroom Sessions (`/student/live-classes`)
  - Messaging & Support Desk (`/student/messages`, `/student/help`)
- **Mentor Instruction Portal (`/mentor`):**
  - Mentor Dashboard & Class Scheduling (`/mentor`, `/mentor/live-classes`)
  - Course & Content Authoring (`/mentor/courses`, `/mentor/course-content`)
  - Assignment Grading & Evaluations (`/mentor/assignments`)
  - Student Issue Resolution (`/mentor/student-issues`, `/mentor/students`)
  - Financial Ledger & Payouts (`/mentor/earnings`)
  - Cohort Progress Reports (`/mentor/monthly-reports`, `/mentor/analytics`)
- **Administrator Command Center (`/admin`):**
  - User Directory & Role Management (`/admin/users`)
  - Curriculum & Course Assignments (`/admin/courses`, `/admin/course-assignments`)
  - Examination Administration (`/admin/exams`)
  - Institution Revenue & Financial Tracking (`/admin/finance`)
  - Platform-wide Analytics & Support Tickets (`/admin/analytics`, `/admin/support`)
  - Cloud Drive Asset Management (`/admin/drive-library`)
- **Credential & Workflow Studio (`/id-cards`):**
  - 3D Interactive Flip cards for Students, Mentors, and Administrators
  - Verified Front Badges and Back Verification Records
  - Master Platform Lifecycle Architecture Board
- **Authentication Lifecycle:**
  - Login (`/login`)
  - Signup with Instant Role Switching (`/signup`)
  - Password Recovery (`/forgot-password`)
  - Onboarding Workflows (`/welcome`, `/onboarding-interests`, `/onboarding-complete`, `/mentor-invitation-signup`)

## 2. Local Development

```bash
# Install dependencies (from monorepo root or app directory)
npm install

# Run LMS dev server on port 3002
npm run dev -- -p 3002
# Or from root:
npm run dev:lms
```

Navigate to [http://localhost:3002](http://localhost:3002).

## 3. Environment Configuration (`.env.local`)

# Next.js Serverless API Route Handlers (internal /api route handlers)
NEXT_PUBLIC_API_URL=/api

# Base URL of sibling Loom recording application (for "Record Lesson" links)
NEXT_PUBLIC_LOOM_URL=http://localhost:3001
```

## 4. Vercel Deployment Configuration

When deploying this project independently to **Vercel**:
1. **Framework Preset:** `Next.js`
2. **Root Directory:** `apps/lms-app`
3. **Build Command:** `next build`
4. **Output Directory:** `.next`
5. **Environment Variables:** Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_LOOM_URL` in the Vercel Project Settings.
