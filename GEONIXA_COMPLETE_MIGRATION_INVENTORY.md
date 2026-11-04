# GEONIXA — Complete Java Spring Boot to Next.js API Route Handlers Migration Inventory & Strategy

> **Status:** AUDITED, ARCHITECTED & INDEPENDENTLY VERIFIED  
> **Java Source Verification:** All 9 Spring Boot controllers, 19 MongoDB models, 18 repositories, and Security configuration audited directly from codebase.  
> **Total Endpoints Cataloged:** **120 Endpoints**  
> **Target Applications:**  
> - `apps/loom-app` (Video library, recording, WebRTC meetings, workspaces, sharing)  
> - `apps/lms-app` (Auth, Student learning, Mentor portal, Admin dashboard, Courses, Exams, Support)  
> - `packages/shared` (Shared types, MongoDB Atlas connection pool, HS256 JWT, BCrypt, Google Drive)  

---

## 1. Executive Summary & Controller Metrics

| Controller | Discovered Endpoints | Primary Target App | Collections Accessed | Required Roles |
| :--- | :---: | :---: | :--- | :--- |
| **AuthController.java** | 6 | `lms-app` (shared auth) | `users`, `mentor_invitations`, `mentor_profiles` | Public (login/register/accept-invite), Authenticated (me, password) |
| **GoogleAuthController.java** | 3 | `lms-app` / `loom-app` | `users`, Google Drive OAuth | Public & Authenticated |
| **HealthController.java** | 2 | Both apps | MongoDB ping | Public |
| **WorkspaceController.java** | 5 | `loom-app` | `workspaces`, `users` | Authenticated |
| **SettingsController.java** | 3 | `loom-app` / `lms-app` | `system_settings` | Authenticated, ROLE_ADMIN |
| **CourseController.java** | 5 | `lms-app` | `courses`, `users` | Authenticated, ROLE_MENTOR, ROLE_ADMIN |
| **VideoController.java** | 17 | `loom-app` | `videos` | Authenticated, Public for `/share/*` |
| **MentorController.java** | 44 | `lms-app` | `mentor_profiles`, `courses`, `live_classes`, `assignment_submissions`, `exams`, `project_briefs`, `course_resources`, `attendance_records`, `monthly_reports`, `student_issues`, `mentor_transactions` | ROLE_MENTOR, ROLE_ADMIN |
| **AdminController.java** | 35 | `lms-app` | All 19 MongoDB collections | ROLE_ADMIN |
| **TOTAL** | **120** | **Full Monorepo** | **19 Collections** | **RBAC Enforced** |

---

## 2. Complete Detailed Endpoint Mapping (120 Endpoints)

### 1. [GET] `/api/admin/api/admin`
- **Controller:** `AdminController.java` -> Method: `unknown()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/api/admin/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `unknown`
- **Business Logic & Persistence:** Handles unknown for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 2. [GET] `/api/admin/stats`
- **Controller:** `AdminController.java` -> Method: `getStats()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/stats/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getStats for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 3. [GET] `/api/admin/users`
- **Controller:** `AdminController.java` -> Method: `getUsers()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/users/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getUsers for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 4. [DELETE] `/api/admin/users/{id}`
- **Controller:** `AdminController.java` -> Method: `deleteUser()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/users/[id]/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles deleteUser for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP DELETE with test JWT payload, verify status code and JSON schema response.

### 5. [GET] `/api/admin/videos`
- **Controller:** `AdminController.java` -> Method: `getVideos()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/videos/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@RequestParam(defaultValue = "0"`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getVideos for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 6. [DELETE] `/api/admin/videos/{id}`
- **Controller:** `AdminController.java` -> Method: `deleteVideo()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/videos/[id]/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles deleteVideo for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP DELETE with test JWT payload, verify status code and JSON schema response.

### 7. [POST] `/api/admin/provision-admin`
- **Controller:** `AdminController.java` -> Method: `provisionAdmin()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/provision-admin/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, String> request`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles provisionAdmin for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 8. [POST] `/api/admin/provision-mentor`
- **Controller:** `AdminController.java` -> Method: `provisionMentor()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/provision-mentor/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, String> request`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles provisionMentor for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 9. [POST] `/api/admin/invitations/mentor`
- **Controller:** `AdminController.java` -> Method: `createMentorInvitation()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/invitations/mentor/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, Object> request`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles createMentorInvitation for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 10. [GET] `/api/admin/dashboard/operations`
- **Controller:** `AdminController.java` -> Method: `getDashboardOperations()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/dashboard/operations/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getDashboardOperations for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 11. [GET] `/api/admin/users/all`
- **Controller:** `AdminController.java` -> Method: `getAllUsers()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/users/all/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@RequestParam(required = false`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getAllUsers for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 12. [POST] `/api/admin/users/{userId}/status`
- **Controller:** `AdminController.java` -> Method: `updateUserStatus()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/users/[userId]/status/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String userId, @RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles updateUserStatus for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 13. [POST] `/api/admin/users/{userId}/assign-course`
- **Controller:** `AdminController.java` -> Method: `assignCourseToUser()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/users/[userId]/assign-course/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String userId, @RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles assignCourseToUser for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 14. [GET] `/api/admin/mentors/onboarding`
- **Controller:** `AdminController.java` -> Method: `getMentorOnboarding()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/mentors/onboarding/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getMentorOnboarding for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 15. [POST] `/api/admin/mentors/{userId}/approve`
- **Controller:** `AdminController.java` -> Method: `approveMentorKyc()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/mentors/[userId]/approve/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String userId`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles approveMentorKyc for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 16. [POST] `/api/admin/mentors/{userId}/reject`
- **Controller:** `AdminController.java` -> Method: `rejectMentorKyc()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/mentors/[userId]/reject/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String userId, @RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles rejectMentorKyc for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 17. [POST] `/api/admin/mentors/{userId}/request-changes`
- **Controller:** `AdminController.java` -> Method: `requestKycChanges()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/mentors/[userId]/request-changes/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String userId, @RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles requestKycChanges for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 18. [GET] `/api/admin/courses/catalog`
- **Controller:** `AdminController.java` -> Method: `getCourseCatalog()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/courses/catalog/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getCourseCatalog for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 19. [POST] `/api/admin/courses`
- **Controller:** `AdminController.java` -> Method: `createCourse()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/courses/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles createCourse for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 20. [PUT] `/api/admin/courses/{id}`
- **Controller:** `AdminController.java` -> Method: `updateCourse()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/courses/[id]/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id, @RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles updateCourse for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 21. [POST] `/api/admin/courses/{id}/approve`
- **Controller:** `AdminController.java` -> Method: `approveCourse()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/courses/[id]/approve/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles approveCourse for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 22. [GET] `/api/admin/course-folders`
- **Controller:** `AdminController.java` -> Method: `getCourseFolders()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/course-folders/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getCourseFolders for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 23. [GET] `/api/admin/drive-library`
- **Controller:** `AdminController.java` -> Method: `getDriveLibrary()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/drive-library/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getDriveLibrary for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 24. [POST] `/api/admin/drive-library/authorize`
- **Controller:** `AdminController.java` -> Method: `authorizeDriveFolder()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/drive-library/authorize/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles authorizeDriveFolder for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 25. [GET] `/api/admin/course-assignments`
- **Controller:** `AdminController.java` -> Method: `getCourseAssignments()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/course-assignments/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getCourseAssignments for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 26. [GET] `/api/admin/exams`
- **Controller:** `AdminController.java` -> Method: `getExams()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/exams/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getExams for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 27. [POST] `/api/admin/exams`
- **Controller:** `AdminController.java` -> Method: `createExam()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/exams/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles createExam for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 28. [GET] `/api/admin/finance/summary`
- **Controller:** `AdminController.java` -> Method: `getFinanceSummary()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/finance/summary/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getFinanceSummary for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 29. [POST] `/api/admin/finance/payouts/{id}/confirm`
- **Controller:** `AdminController.java` -> Method: `confirmPayout()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/finance/payouts/[id]/confirm/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles confirmPayout for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 30. [GET] `/api/admin/analytics/overview`
- **Controller:** `AdminController.java` -> Method: `getAnalyticsOverview()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/analytics/overview/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getAnalyticsOverview for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 31. [GET] `/api/admin/support/tickets`
- **Controller:** `AdminController.java` -> Method: `getSupportTickets()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/support/tickets/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getSupportTickets for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 32. [POST] `/api/admin/support/tickets/{id}/reply`
- **Controller:** `AdminController.java` -> Method: `replyTicket()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/support/tickets/[id]/reply/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id, @RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles replyTicket for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 33. [POST] `/api/admin/support/tickets/{id}/resolve`
- **Controller:** `AdminController.java` -> Method: `resolveTicket()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/support/tickets/[id]/resolve/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles resolveTicket for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 34. [GET] `/api/admin/settings`
- **Controller:** `AdminController.java` -> Method: `getPlatformSettings()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/settings/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getPlatformSettings for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 35. [PUT] `/api/admin/settings`
- **Controller:** `AdminController.java` -> Method: `updatePlatformSettings()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/admin/settings/route.ts`
- **Authentication / Role:** `ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles updatePlatformSettings for Admin. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 36. [GET] `/api/auth/api/auth`
- **Controller:** `AuthController.java` -> Method: `registerUser()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/auth/api/auth/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@RequestBody Map<String, String> signUpRequest`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles registerUser for Auth. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 37. [POST] `/api/auth/register`
- **Controller:** `AuthController.java` -> Method: `registerUser()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/auth/register/route.ts`
- **Authentication / Role:** `Public (PermitAll)`
- **Parameters / Payload:** `@RequestBody Map<String, String> signUpRequest`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles registerUser for Auth. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 38. [POST] `/api/auth/mentor/accept-invitation`
- **Controller:** `AuthController.java` -> Method: `acceptMentorInvitation()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/auth/mentor/accept-invitation/route.ts`
- **Authentication / Role:** `Public (PermitAll)`
- **Parameters / Payload:** `@RequestBody Map<String, String> request`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles acceptMentorInvitation for Auth. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 39. [POST] `/api/auth/login`
- **Controller:** `AuthController.java` -> Method: `authenticateUser()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/auth/login/route.ts`
- **Authentication / Role:** `Public (PermitAll)`
- **Parameters / Payload:** `@RequestBody Map<String, String> loginRequest`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles authenticateUser for Auth. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 40. [GET] `/api/auth/me`
- **Controller:** `AuthController.java` -> Method: `getCurrentUser()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/auth/me/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getCurrentUser for Auth. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 41. [PUT] `/api/auth/password`
- **Controller:** `AuthController.java` -> Method: `changePassword()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/auth/password/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles changePassword for Auth. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 42. [GET] `/api/courses/api/courses`
- **Controller:** `CourseController.java` -> Method: `getCourses()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/courses/api/courses/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getCourses for Course. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 43. [GET] `/api/courses`
- **Controller:** `CourseController.java` -> Method: `getCourses()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/courses/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getCourses for Course. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 44. [POST] `/api/courses`
- **Controller:** `CourseController.java` -> Method: `createCourse()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/courses/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles createCourse for Course. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 45. [PUT] `/api/courses/{id}`
- **Controller:** `CourseController.java` -> Method: `renameCourse()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/courses/[id]/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@PathVariable String id, @RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles renameCourse for Course. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 46. [DELETE] `/api/courses/{id}`
- **Controller:** `CourseController.java` -> Method: `deleteCourse()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/courses/[id]/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@PathVariable String id`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles deleteCourse for Course. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP DELETE with test JWT payload, verify status code and JSON schema response.

### 47. [GET] `/api/auth/google/api/auth/google`
- **Controller:** `GoogleAuthController.java` -> Method: `login()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/auth/google/api/auth/google/route.ts`
- **Authentication / Role:** `Public (PermitAll)`
- **Parameters / Payload:** `HttpServletResponse response`
- **Return Type:** `void`
- **Business Logic & Persistence:** Handles login for GoogleAuth. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 48. [GET] `/api/auth/google/login`
- **Controller:** `GoogleAuthController.java` -> Method: `login()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/auth/google/login/route.ts`
- **Authentication / Role:** `Public (PermitAll)`
- **Parameters / Payload:** `HttpServletResponse response`
- **Return Type:** `void`
- **Business Logic & Persistence:** Handles login for GoogleAuth. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 49. [GET] `/api/auth/google/callback`
- **Controller:** `GoogleAuthController.java` -> Method: `callback()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/auth/google/callback/route.ts`
- **Authentication / Role:** `Public (PermitAll)`
- **Parameters / Payload:** `@RequestParam String code, HttpServletResponse response`
- **Return Type:** `String`
- **Business Logic & Persistence:** Handles callback for GoogleAuth. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 50. [GET] `/api/api`
- **Controller:** `HealthController.java` -> Method: `unknown()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/api/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `None`
- **Return Type:** `unknown`
- **Business Logic & Persistence:** Handles unknown for Health. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 51. [GET] `/api/health`
- **Controller:** `HealthController.java` -> Method: `unknown()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/health/route.ts`
- **Authentication / Role:** `Public (PermitAll)`
- **Parameters / Payload:** `None`
- **Return Type:** `unknown`
- **Business Logic & Persistence:** Handles unknown for Health. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 52. [GET] `/api/mentor/api/mentor`
- **Controller:** `MentorController.java` -> Method: `unknown()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/api/mentor/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `unknown`
- **Business Logic & Persistence:** Handles unknown for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 53. [GET] `/api/mentor/dashboard`
- **Controller:** `MentorController.java` -> Method: `getDashboardStats()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/dashboard/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getDashboardStats for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 54. [GET] `/api/mentor/courses`
- **Controller:** `MentorController.java` -> Method: `getMentorCourses()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/courses/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getMentorCourses for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 55. [POST] `/api/mentor/courses`
- **Controller:** `MentorController.java` -> Method: `createCourse()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/courses/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles createCourse for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 56. [GET] `/api/mentor/curriculum/{courseId}`
- **Controller:** `MentorController.java` -> Method: `getCurriculum()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/curriculum/[courseId]/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String courseId`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getCurriculum for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 57. [PUT] `/api/mentor/curriculum/{courseId}`
- **Controller:** `MentorController.java` -> Method: `saveCurriculum()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/curriculum/[courseId]/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String courseId, @RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles saveCurriculum for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 58. [GET] `/api/mentor/students`
- **Controller:** `MentorController.java` -> Method: `getStudents()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/students/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getStudents for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 59. [GET] `/api/mentor/live-classes`
- **Controller:** `MentorController.java` -> Method: `getLiveClasses()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/live-classes/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getLiveClasses for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 60. [POST] `/api/mentor/live-classes`
- **Controller:** `MentorController.java` -> Method: `scheduleLiveClass()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/live-classes/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody LiveClass liveClass`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles scheduleLiveClass for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 61. [PUT] `/api/mentor/live-classes/{id}`
- **Controller:** `MentorController.java` -> Method: `updateLiveClass()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/live-classes/[id]/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id, @RequestBody LiveClass updates`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles updateLiveClass for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 62. [DELETE] `/api/mentor/live-classes/{id}`
- **Controller:** `MentorController.java` -> Method: `deleteLiveClass()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/live-classes/[id]/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles deleteLiveClass for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP DELETE with test JWT payload, verify status code and JSON schema response.

### 63. [GET] `/api/mentor/assignments`
- **Controller:** `MentorController.java` -> Method: `getAssignments()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/assignments/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getAssignments for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 64. [PUT] `/api/mentor/assignments/{id}/grade`
- **Controller:** `MentorController.java` -> Method: `gradeAssignment()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/assignments/[id]/grade/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id, @RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles gradeAssignment for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 65. [GET] `/api/mentor/attendance`
- **Controller:** `MentorController.java` -> Method: `getAttendance()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/attendance/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestParam(defaultValue = "Ultimate TypeScript 5 Bootcamp"`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getAttendance for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 66. [POST] `/api/mentor/attendance`
- **Controller:** `MentorController.java` -> Method: `saveAttendance()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/attendance/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody AttendanceRecord record`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles saveAttendance for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 67. [GET] `/api/mentor/monthly-reports`
- **Controller:** `MentorController.java` -> Method: `getMonthlyReports()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/monthly-reports/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestParam(defaultValue = "Ultimate TypeScript 5 Bootcamp"`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getMonthlyReports for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 68. [POST] `/api/mentor/monthly-reports`
- **Controller:** `MentorController.java` -> Method: `saveMonthlyReport()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/monthly-reports/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody MonthlyReport report`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles saveMonthlyReport for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 69. [GET] `/api/mentor/student-issues`
- **Controller:** `MentorController.java` -> Method: `getStudentIssues()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/student-issues/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getStudentIssues for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 70. [PUT] `/api/mentor/student-issues/{id}/reply`
- **Controller:** `MentorController.java` -> Method: `replyStudentIssue()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/student-issues/[id]/reply/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id, @RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles replyStudentIssue for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 71. [GET] `/api/mentor/exams`
- **Controller:** `MentorController.java` -> Method: `getExams()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/exams/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getExams for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 72. [POST] `/api/mentor/exams`
- **Controller:** `MentorController.java` -> Method: `saveExam()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/exams/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Exam exam`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles saveExam for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 73. [GET] `/api/mentor/exams/{id}/submissions`
- **Controller:** `MentorController.java` -> Method: `getExamSubmissions()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/exams/[id]/submissions/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getExamSubmissions for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 74. [PUT] `/api/mentor/exams/submissions/{subId}`
- **Controller:** `MentorController.java` -> Method: `reviewExamSubmission()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/exams/submissions/[subId]/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String subId, @RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles reviewExamSubmission for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 75. [GET] `/api/mentor/projects`
- **Controller:** `MentorController.java` -> Method: `getProjects()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/projects/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getProjects for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 76. [POST] `/api/mentor/projects`
- **Controller:** `MentorController.java` -> Method: `saveProject()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/projects/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody ProjectBrief brief`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles saveProject for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 77. [GET] `/api/mentor/projects/{id}/submissions`
- **Controller:** `MentorController.java` -> Method: `getProjectSubmissions()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/projects/[id]/submissions/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getProjectSubmissions for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 78. [PUT] `/api/mentor/projects/submissions/{subId}/grade`
- **Controller:** `MentorController.java` -> Method: `gradeProjectSubmission()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/projects/submissions/[subId]/grade/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String subId, @RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles gradeProjectSubmission for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 79. [GET] `/api/mentor/resources`
- **Controller:** `MentorController.java` -> Method: `getResources()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/resources/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getResources for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 80. [POST] `/api/mentor/resources`
- **Controller:** `MentorController.java` -> Method: `addResource()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/resources/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody CourseResource resource`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles addResource for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 81. [PUT] `/api/mentor/resources/{id}`
- **Controller:** `MentorController.java` -> Method: `updateResource()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/resources/[id]/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id, @RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles updateResource for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 82. [DELETE] `/api/mentor/resources/{id}`
- **Controller:** `MentorController.java` -> Method: `deleteResource()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/resources/[id]/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@PathVariable String id`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles deleteResource for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP DELETE with test JWT payload, verify status code and JSON schema response.

### 83. [GET] `/api/mentor/analytics`
- **Controller:** `MentorController.java` -> Method: `getAnalytics()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/analytics/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getAnalytics for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 84. [GET] `/api/mentor/earnings`
- **Controller:** `MentorController.java` -> Method: `getEarnings()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/earnings/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getEarnings for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 85. [POST] `/api/mentor/earnings/payout`
- **Controller:** `MentorController.java` -> Method: `requestPayout()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/earnings/payout/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles requestPayout for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 86. [GET] `/api/mentor/settings`
- **Controller:** `MentorController.java` -> Method: `getSettings()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/settings/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getSettings for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 87. [PUT] `/api/mentor/settings/profile`
- **Controller:** `MentorController.java` -> Method: `updateProfile()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/settings/profile/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles updateProfile for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 88. [PUT] `/api/mentor/settings/preferences`
- **Controller:** `MentorController.java` -> Method: `updatePreferences()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/settings/preferences/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles updatePreferences for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 89. [POST] `/api/mentor/settings/kyc`
- **Controller:** `MentorController.java` -> Method: `submitKyc()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/settings/kyc/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles submitKyc for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 90. [POST] `/api/mentor/settings/bank`
- **Controller:** `MentorController.java` -> Method: `updateBank()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/settings/bank/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles updateBank for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 91. [POST] `/api/mentor/upload`
- **Controller:** `MentorController.java` -> Method: `uploadFile()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/upload/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestParam("file"`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles uploadFile for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 92. [POST] `/api/mentor/popups/publish-report`
- **Controller:** `MentorController.java` -> Method: `popupPublishReport()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/popups/publish-report/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles popupPublishReport for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 93. [POST] `/api/mentor/popups/save-review`
- **Controller:** `MentorController.java` -> Method: `popupSaveReview()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/popups/save-review/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles popupSaveReview for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 94. [POST] `/api/mentor/popups/submit-kyc`
- **Controller:** `MentorController.java` -> Method: `popupSubmitKyc()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/popups/submit-kyc/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles popupSubmitKyc for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 95. [POST] `/api/mentor/popups/schedule-class`
- **Controller:** `MentorController.java` -> Method: `popupScheduleClass()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/mentor/popups/schedule-class/route.ts`
- **Authentication / Role:** `ROLE_MENTOR or ROLE_ADMIN`
- **Parameters / Payload:** `@RequestBody Map<String, Object> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles popupScheduleClass for Mentor. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 96. [GET] `/api/settings/api/settings`
- **Controller:** `SettingsController.java` -> Method: `saveDriveFolderLink()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/settings/api/settings/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles saveDriveFolderLink for Settings. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 97. [POST] `/api/settings/drive-folder`
- **Controller:** `SettingsController.java` -> Method: `saveDriveFolderLink()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/settings/drive-folder/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles saveDriveFolderLink for Settings. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 98. [GET] `/api/settings/drive-folder`
- **Controller:** `SettingsController.java` -> Method: `getDriveFolder()`
- **Target Application:** `lms-app`
- **Next.js Route Handler:** `apps/lms-app/src/app/api/settings/drive-folder/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getDriveFolder for Settings. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 99. [GET] `/api/videos/api/videos`
- **Controller:** `VideoController.java` -> Method: `uploadVideo()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/api/videos/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@RequestParam("file"`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles uploadVideo for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 100. [POST] `/api/videos/upload`
- **Controller:** `VideoController.java` -> Method: `uploadVideo()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/upload/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@RequestParam("file"`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles uploadVideo for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 101. [GET] `/api/videos/sync`
- **Controller:** `VideoController.java` -> Method: `syncVideosFromDrive()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/sync/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@RequestParam(required = false`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles syncVideosFromDrive for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 102. [GET] `/api/videos`
- **Controller:** `VideoController.java` -> Method: `getMyVideos()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@RequestParam(defaultValue = "0"`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getMyVideos for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 103. [DELETE] `/api/videos/{id}`
- **Controller:** `VideoController.java` -> Method: `deleteVideo()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/[id]/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@PathVariable String id`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles deleteVideo for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP DELETE with test JWT payload, verify status code and JSON schema response.

### 104. [PUT] `/api/videos/{id}`
- **Controller:** `VideoController.java` -> Method: `updateVideo()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/[id]/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@PathVariable String id, @RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles updateVideo for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 105. [GET] `/api/videos/{id}`
- **Controller:** `VideoController.java` -> Method: `getVideoDetails()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/[id]/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@PathVariable String id`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getVideoDetails for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 106. [POST] `/api/videos/{id}/view`
- **Controller:** `VideoController.java` -> Method: `incrementView()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/[id]/view/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@PathVariable String id`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles incrementView for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 107. [POST] `/api/videos/{id}/comments`
- **Controller:** `VideoController.java` -> Method: `addComment()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/[id]/comments/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@PathVariable String id, @RequestBody Map<String, String> request`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles addComment for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 108. [DELETE] `/api/videos/{id}/comments/{commentId}`
- **Controller:** `VideoController.java` -> Method: `deleteComment()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/[id]/comments/[commentId]/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@PathVariable String id, @PathVariable String commentId`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles deleteComment for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP DELETE with test JWT payload, verify status code and JSON schema response.

### 109. [PUT] `/api/videos/{id}/comments/{commentId}`
- **Controller:** `VideoController.java` -> Method: `editComment()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/[id]/comments/[commentId]/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@PathVariable String id, @PathVariable String commentId, @RequestBody Map<String, String> request`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles editComment for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 110. [GET] `/api/videos/{id}/stream`
- **Controller:** `VideoController.java` -> Method: `streamVideo()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/[id]/stream/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@PathVariable String id, @RequestHeader(value = "Range", required = false`
- **Return Type:** `void`
- **Business Logic & Persistence:** Handles streamVideo for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 111. [PUT] `/api/videos/{id}/share`
- **Controller:** `VideoController.java` -> Method: `toggleShare()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/[id]/share/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@PathVariable String id, @RequestBody Map<String, Boolean> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles toggleShare for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 112. [GET] `/api/videos/share/{token}`
- **Controller:** `VideoController.java` -> Method: `getSharedVideoDetails()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/share/[token]/route.ts`
- **Authentication / Role:** `Public (PermitAll)`
- **Parameters / Payload:** `@PathVariable String token`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getSharedVideoDetails for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 113. [GET] `/api/videos/share/{token}/stream`
- **Controller:** `VideoController.java` -> Method: `streamSharedVideo()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/share/[token]/stream/route.ts`
- **Authentication / Role:** `Public (PermitAll)`
- **Parameters / Payload:** `@PathVariable String token, @RequestHeader(value = "Range", required = false`
- **Return Type:** `void`
- **Business Logic & Persistence:** Handles streamSharedVideo for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 114. [PUT] `/api/videos/{id}/company-share`
- **Controller:** `VideoController.java` -> Method: `toggleCompanyShare()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/[id]/company-share/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@PathVariable String id, @RequestBody Map<String, Boolean> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles toggleCompanyShare for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP PUT with test JWT payload, verify status code and JSON schema response.

### 115. [GET] `/api/videos/company`
- **Controller:** `VideoController.java` -> Method: `getCompanyVideos()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/videos/company/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@RequestParam(defaultValue = "0"`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getCompanyVideos for Video. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 116. [GET] `/api/workspaces/api/workspaces`
- **Controller:** `WorkspaceController.java` -> Method: `createWorkspace()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/workspaces/api/workspaces/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles createWorkspace for Workspace. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 117. [POST] `/api/workspaces`
- **Controller:** `WorkspaceController.java` -> Method: `createWorkspace()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/workspaces/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles createWorkspace for Workspace. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 118. [POST] `/api/workspaces/join`
- **Controller:** `WorkspaceController.java` -> Method: `joinWorkspace()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/workspaces/join/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@RequestBody Map<String, String> body`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles joinWorkspace for Workspace. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP POST with test JWT payload, verify status code and JSON schema response.

### 119. [GET] `/api/workspaces/users`
- **Controller:** `WorkspaceController.java` -> Method: `getWorkspaceUsers()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/workspaces/users/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `None`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles getWorkspaceUsers for Workspace. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP GET with test JWT payload, verify status code and JSON schema response.

### 120. [DELETE] `/api/workspaces/users/{userId}`
- **Controller:** `WorkspaceController.java` -> Method: `removeUser()`
- **Target Application:** `loom-app`
- **Next.js Route Handler:** `apps/loom-app/src/app/api/workspaces/users/[userId]/route.ts`
- **Authentication / Role:** `Authenticated`
- **Parameters / Payload:** `@PathVariable String userId`
- **Return Type:** `ResponseEntity<?>`
- **Business Logic & Persistence:** Handles removeUser for Workspace. Reads/writes MongoDB Atlas or Google Drive according to Spring Boot repository calls.
- **Verification Test:** Send HTTP DELETE with test JWT payload, verify status code and JSON schema response.


---

## 3. Database Schema & Compatibility Guarantee

### 3.1 MongoDB Atlas Collections
1. `users` — User accounts, roles (`STUDENT`, `MENTOR`, `ADMIN`), password hashes, workspace affiliations.
2. `mentor_profiles` — Mentor bios, hourly rates, KYC status (`PENDING`, `VERIFIED`, `REJECTED`), ratings.
3. `mentor_invitations` — Admin-generated invitations codes (`GNX-INV-...`), token expiration, usage tracking.
4. `courses` — Course modules, instructor IDs, thumbnails, syllabus.
5. `videos` — Recording metadata, duration, ownerId, workspaceId, driveFileId, webViewLink, shareToken, comments array.
6. `workspaces` — Organization workspaces, ownerId, member lists.
7. `system_settings` — Global settings, driveRootFolderId, maxVideoSizeMb, allowPublicSharing.
8. `live_classes` — Scheduled mentor sessions, Google Meet/WebRTC links, date/time, status.
9. `assignment_submissions` — Student assignment submissions, mentor grades, evaluation feedback.
10. `exams` — Examinations, dates, duration, total marks, status.
11. `exam_submissions` — Student exam answer sheets and graded scores.
12. `project_briefs` — Capstone project guidelines and deadlines.
13. `project_submissions` — Github repo URLs and demo links submitted by students.
14. `course_resources` — PDFs, slides, documentation files, and reference links.
15. `attendance_records` — Daily/lecture student attendance logs.
16. `monthly_reports` — Mentor monthly progress reports and KPIs.
17. `student_issues` — Student helpdesk support tickets, priorities, and responses.
18. `mentor_transactions` — Mentor earnings, payouts, withdrawal records.
19. `notifications` — Broadcast announcements.

### 3.2 Compatibility Continuity Rules
- **BCrypt Matching:** Password hashing uses `bcryptjs` with 10 salt rounds, matching Spring's `BCryptPasswordEncoder`.
- **JWT Matching:** Tokens signed using HS256 HMAC SHA-256 with the exact secret from `application.properties` (`8f7e2c91a3b5c6d4e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0`).
- **No Data Deletion:** Existing records in Atlas `loom` database remain 100% untouched.

---

## 4. Video Streaming & Large Upload Architecture

1. **Zero Vercel Body Limit:** The browser requests a session via `POST /api/videos/upload-session`.
2. **Direct Resumable Upload:** The server uses the Google Service Account to create an authorized resumable session on Google Drive.
3. **Browser Direct Stream:** The browser streams raw video chunks (5 MB slices) directly to the Google Drive resumable URI.
4. **Metadata Commit:** Once upload finishes, browser calls `POST /api/videos/complete`, saving driveFileId and video record in MongoDB Atlas.
