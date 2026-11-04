# GEONIXA — Independent Vercel Deployment & Operations Guide

**Platform:** Geonixa Loom & LMS Monorepo  
**Target Environment:** Vercel (Independent Serverless Deployments)  
**Applications:** `apps/loom-app` and `apps/lms-app`  
**Database:** MongoDB Atlas (Persistent Cluster)  
**Media Storage:** Google Drive API (Resumable Uploads)  

---

## 1. Architectural Deployment Model

Geonixa is structured as an npm workspaces monorepo containing two independently deployable applications. Each application is deployed to its own dedicated Vercel project with independent deployment lifecycles, environment variables, and domains:

```mermaid
graph LR
    User["User Browser"] --> LoomVercel["apps/loom-app<br/>(e.g., loom.geonixa.com)"]
    User --> LMSVercel["apps/lms-app<br/>(e.g., lms.geonixa.com)"]
    
    LoomVercel --> Atlas["MongoDB Atlas (Shared 'loom' Database)"]
    LMSVercel --> Atlas
    
    LoomVercel --> GDrive["Google Drive API (Resumable Uploads & Media)"]
    LMSVercel --> GDrive
    
    User -- "Direct Video Chunks (5MB slices)" --> GDrive
```

---

## 2. Vercel Project 1: `loom-app` Configuration

Deploy the video recording, meetings, and personal/workspace video management studio.

### 2.1 Vercel Project Settings

- **Project Name:** `geonixa-loom`
- **Framework Preset:** `Next.js`
- **Root Directory:** `apps/loom-app`
- **Build Command:** `next build`
- **Output Directory:** `.next`
- **Install Command:** `npm install`

### 2.2 Environment Variables for `loom-app`

| Variable Name | Required | Description | Example / Value |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Yes | Local API route handler base path | `/api` |
| `NEXT_PUBLIC_LMS_URL` | Yes | Production URL of sibling LMS app | `https://lms.geonixa.com` |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string | `mongodb+srv://<user>:<pwd>@cluster0.lsj9dut.mongodb.net/loom?appName=Cluster0` |
| `JWT_SECRET` | Yes | Shared HS256 secret (must match LMS) | `8f7e2c91a3b5c6d4e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0` |
| `JWT_EXPIRATION` | Yes | Token validity in seconds | `86400` |
| `GOOGLE_SERVICE_ACCOUNT_KEY` | Yes | JSON string or base64 of Google Service Account | `{"type":"service_account","project_id":...}` |
| `GOOGLE_DRIVE_FOLDER_ID` | Optional | Target Google Drive folder ID for uploads | `1a2b3c4d5e...` |
| `GMAIL_USER` | Optional | SMTP username for workspace invite emails | `notifications@geonixa.com` |
| `GMAIL_APP_PASSWORD` | Optional | Google Workspace / Gmail App Password | `xxxx xxxx xxxx xxxx` |

---

## 3. Vercel Project 2: `lms-app` Configuration

Deploy the student, mentor, and administrator Learning Management System.

### 3.1 Vercel Project Settings

- **Project Name:** `geonixa-lms`
- **Framework Preset:** `Next.js`
- **Root Directory:** `apps/lms-app`
- **Build Command:** `next build`
- **Output Directory:** `.next`
- **Install Command:** `npm install`

### 3.2 Environment Variables for `lms-app`

| Variable Name | Required | Description | Example / Value |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Yes | Local API route handler base path | `/api` |
| `NEXT_PUBLIC_LOOM_URL` | Yes | Production URL of sibling Loom app | `https://loom.geonixa.com` |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string | `mongodb+srv://<user>:<pwd>@cluster0.lsj9dut.mongodb.net/loom?appName=Cluster0` |
| `JWT_SECRET` | Yes | Shared HS256 secret (must match Loom) | `8f7e2c91a3b5c6d4e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0` |
| `JWT_EXPIRATION` | Yes | Token validity in seconds | `86400` |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth 2.0 Web Client ID | `558540289716-o35vj7...apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth 2.0 Client Secret | `GOCSPX-...` |
| `GOOGLE_REDIRECT_URI` | Optional | Google OAuth callback URL | `https://lms.geonixa.com/api/auth/google/callback` |
| `GOOGLE_SERVICE_ACCOUNT_KEY` | Yes | JSON string or base64 of Google Service Account | `{"type":"service_account","project_id":...}` |
| `GMAIL_USER` | Optional | SMTP username for mentor invitations | `admissions@geonixa.com` |
| `GMAIL_APP_PASSWORD` | Optional | Google Workspace / Gmail App Password | `xxxx xxxx xxxx xxxx` |

---

## 4. Google Drive & OAuth Configuration

### 4.1 Service Account Setup (For Video & Asset Storage)

1. In [Google Cloud Console](https://console.cloud.google.com/), enable the **Google Drive API**.
2. Navigate to **IAM & Admin > Service Accounts** and create a service account (e.g. `geonixa-loom-storage@geonixa-loom.iam.gserviceaccount.com`).
3. Generate a new **JSON key** and save it securely.
4. In your target Google Drive folder (e.g., "Geonixa Loom Videos"):
   - Click **Share**.
   - Add the service account email with **Editor** permissions.
5. In Vercel, set `GOOGLE_SERVICE_ACCOUNT_KEY` to the JSON string or base64 of the downloaded key file.

### 4.2 OAuth 2.0 Client Setup (For Google Login)

1. Under **APIs & Services > Credentials**, create an **OAuth 2.0 Client ID (Web Application)**.
2. In **Authorized JavaScript Origins**, add:
   - `http://localhost:3002` (local development)
   - `https://lms.geonixa.com` (production)
3. In **Authorized Redirect URIs**, add:
   - `http://localhost:3002/api/auth/google/callback`
   - `https://lms.geonixa.com/api/auth/google/callback`
4. Copy the Client ID and Secret to `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

---

## 5. Cross-App Authentication & Domain Architecture

### 5.1 Same-Parent Domain Strategy (Recommended)

When deploying under a common apex domain (e.g., `loom.geonixa.com` and `lms.geonixa.com`):

- Both apps set httpOnly cookies with domain `.geonixa.com`.
- Any authentication token issued by `lms-app` is automatically sent and validated by `loom-app`.

### 5.2 Independent Domain Strategy (Cross-Origin Token Passing)

When deploying across distinct apex domains (e.g., `geonixa-loom.vercel.app` and `geonixa-lms.vercel.app`):

- Cross-app links include a secure temporary token parameter (`?token=...`) or the client stores the JWT in `localStorage`.
- The receiving app verifies the HS256 token against `JWT_SECRET` and establishes the session.

---

## 6. Rollback Procedures

If an emergency rollback is required:

### 6.1 Vercel Instant Rollback (Zero Downtime)

1. Go to the Vercel Dashboard for `geonixa-loom` or `geonixa-lms`.
2. Select **Deployments**.
3. Locate the previous stable deployment and click **Promote to Production**.
4. Traffic shifts instantly (under 5 seconds) without rebuilds.

### 6.2 Java Backend Fallback (Disaster Recovery)

If Java Spring Boot needs to be restored:

1. The full Java source and Maven configuration is preserved at `docs/rollback/backend-java-source/`.
2. Copy `docs/rollback/backend-java-source/src` and `docs/rollback/backend-java-source/pom.xml` back to `backend/`.
3. In `apps/loom-app/.env.local` and `apps/lms-app/.env.local`, point `NEXT_PUBLIC_API_URL` to `http://localhost:8080/api` or the external Spring Boot host.

---

## 7. Commercial Infrastructure Costs & Limitations

Migrating off a dedicated Java server eliminates continuous Render / VPS compute costs. However, commercial production scaling requires budgeting for the following managed services:

| Component | Provider | Free Tier Allowance | Scaling / Commercial Cost |
| :--- | :--- | :--- | :--- |
| **Application Hosting** | Vercel | 100 GB bandwidth / month, 1M edge requests | **$20/seat/month (Pro)** for custom domains, higher limits & team members |
| **Database** | MongoDB Atlas | M0 Free Sandbox (512 MB storage) | **$9 to $60/month (M10/M20)** for dedicated RAM, automated backups, and autoscaling |
| **Video Storage** | Google Drive (Workspace) | 15 GB shared per Google account | **$6 to $18/user/month (Google Workspace)** or Google Cloud Storage ($0.020/GB/month) |
| **Email Delivery** | Gmail SMTP (Nodemailer) | 500 emails/day (standard Gmail account) | Free for low volume; **Resend / SendGrid ($15-$20/mo)** recommended for production transactional scale |
| **Live WebRTC** | Peer-to-Peer WebRTC | Free (uses STUN for connection negotiation) | Free for 1-on-1; **LiveKit Cloud or Twilio TURN** recommended for NAT traversal ($0.004/min) |

---

## 8. Verification Checklist Before Going Live

- [x] Both applications compile successfully (`npm run build`).
- [x] All 120 endpoints tested and operating with Next.js Route Handlers.
- [x] MongoDB Atlas connection verified with public DNS fallback.
- [x] Google Drive resumable upload session tested.
- [x] Password verification tested with BCrypt 10 rounds.
- [x] JWT HS256 authentication verified with Spring Security claims.
- [x] Role escalation blocked on public registration.
- [x] Git repository excludes all `.env*` secrets and service account JSON keys.
- [x] Production rollback archive stored in `docs/rollback/backend-java-source/`.
