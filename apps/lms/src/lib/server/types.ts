export interface BoundDeviceInfo {
  deviceId: string;
  deviceType: 'DESKTOP' | 'MOBILE';
  deviceName: string;
  userAgent?: string;
  boundAt: number;
  lastSeenAt: number;
}

export interface User {
  id?: string;
  _id?: any;
  name: string;
  email: string;
  passwordHash?: string;
  role: 'STUDENT' | 'MENTOR' | 'ADMIN' | string;
  workspaceId?: string;
  status?: 'Active' | 'Revoked' | 'Suspended' | 'Pending' | string;
  isRevoked?: boolean;
  revokedAt?: number;
  sessionVersion?: number;
  boundDevices?: {
    desktop?: BoundDeviceInfo | null;
    mobile?: BoundDeviceInfo | null;
  };
  phone?: string;
  mobile?: string;
  cohort?: string;
  batch?: string;
  batches?: string[];
  mainCourses?: string[];
  referenceCourses?: string[];
  referenceCourse?: string;
  studentIdNumber?: string;
  studentId?: string;
  mentorIdNumber?: string;
  learningHours?: number;
  watchedHours?: number;
  watchTimeHours?: number;
  studyStreak?: number;
  daysUsingLms?: number;
  enrolledCourses?: string[];
  assignedCourses?: string[];
  createdAt?: number;
  updatedAt?: number;
  [key: string]: unknown;
}

export interface MentorProfile {
  id?: string;
  _id?: any;
  userId: string;
  displayName: string;
  contactEmail: string;
  mentorIdNumber?: string;
  professionalTitle?: string;
  expertise?: string;
  bio?: string;
  avatarUrl?: string;
  photoUrl?: string;
  hourlyRate?: number;
  kycStatus?: 'PENDING' | 'VERIFIED' | 'REJECTED' | string;
  totalEarnings?: number;
  pendingBalance?: number;
  rating?: number;
  reviewCount?: number;
  createdAt?: number;
  updatedAt?: number;
}

export interface MentorInvitation {
  id?: string;
  _id?: any;
  invitationCode: string;
  email?: string;
  createdBy: string;
  status: 'PENDING' | 'ACCEPTED' | 'EXPIRED' | string;
  expiresAt?: number;
  acceptedByEmail?: string;
  acceptedAt?: number;
  createdAt?: number;
}

export interface CourseClass {
  id: string;
  classNumber?: number;
  title: string;
  duration?: string;
  description?: string;
  videoUrl?: string;
  driveUrl?: string;
  driveFileId?: string;
  streamUrl?: string;
  previewUrl?: string;
  streamToken?: string;
  isLocked?: boolean;
  notes?: string;
  notesPdfUrl?: string;
  notesPdfName?: string;
  resourceUrl?: string;
  order?: number;
  status?: 'Completed' | 'Upcoming' | 'Live' | string;
  date?: string;
  createdAt?: number;
}

export interface MentorFolder {
  id: string;
  name: string;
  mentorName?: string;
  mentorEmail?: string;
  month?: string;
  price?: number;
  category?: string;
  description?: string;
  thumbnail?: string;
  level?: string;
  driveFolderUrl?: string;
  driveFolderId?: string;
  classes?: CourseClass[];
  assignedStudentEmails?: string[];
  assignedStudentIds?: string[];
  enrolledStudents?: string[];
  isUnlocked?: boolean;
  createdAt?: number;
  [key: string]: unknown;
}

export interface Course {
  id?: string;
  _id?: any;
  title: string;
  name?: string;
  code?: string;
  instructor?: string;
  assignedMentorName?: string;
  description?: string;
  folderId?: string;
  workspaceId?: string;
  thumbnail?: string;
  mentorId?: string;
  category?: string;
  level?: string;
  price?: number;
  enrolledCount?: number;
  enrolledStudents?: string[];
  rating?: number;
  curriculum?: Array<{ id?: string; title?: string; duration?: string; videoUrl?: string; type?: string }>;
  status?: string;
  mentorFolders?: MentorFolder[];
  createdAt?: number;
  updatedAt?: number;
}

export interface VideoComment {
  id: string;
  text: string;
  author: string;
  authorEmail?: string;
  timestamp?: number;
  createdAt?: number;
}

export interface Video {
  id?: string;
  _id?: any;
  title: string;
  courseId?: string;
  ownerId?: string;
  workspaceId?: string;
  driveFileId?: string;
  webViewLink?: string;
  thumbnailLink?: string;
  duration?: number;
  size?: number;
  status?: 'READY' | 'UPLOADING' | 'PROCESSING' | 'ERROR' | string;
  mimeType?: string;
  isPublic?: boolean;
  shareToken?: string;
  isCompanyShared?: boolean;
  editorData?: any;
  comments?: VideoComment[];
  createdAt?: number;
  updatedAt?: number;
}

export interface Workspace {
  id?: string;
  _id?: any;
  name: string;
  ownerId?: string;
  members?: string[];
  createdAt?: number;
}

// SystemSettings is defined below with RBAC and adminPortalAccessList

export interface LiveClass {
  id?: string;
  _id?: any;
  title: string;
  courseId?: string;
  mentorId?: string;
  scheduledDate: string;
  scheduledTime: string;
  durationMinutes?: number;
  meetingLink?: string;
  status?: 'SCHEDULED' | 'LIVE' | 'COMPLETED' | 'CANCELLED' | string;
  createdAt?: number;
}

export interface AssignmentSubmission {
  id?: string;
  _id?: any;
  courseId: string;
  studentId: string;
  studentName?: string;
  assignmentTitle: string;
  submissionUrl?: string;
  grade?: number | string;
  feedback?: string;
  status?: 'SUBMITTED' | 'GRADED' | 'PENDING' | string;
  submittedAt?: number;
  gradedAt?: number;
}

export interface Exam {
  id?: string;
  _id?: any;
  courseId: string;
  mentorId: string;
  title: string;
  description?: string;
  scheduledDate?: string;
  durationMinutes?: number;
  totalMarks?: number;
  status?: 'DRAFT' | 'PUBLISHED' | 'COMPLETED' | string;
  createdAt?: number;
}

export interface ExamSubmission {
  id?: string;
  _id?: any;
  examId: string;
  studentId: string;
  studentName?: string;
  submissionContent?: string;
  score?: number;
  status?: 'SUBMITTED' | 'EVALUATED' | string;
  submittedAt?: number;
}

export interface ProjectBrief {
  id?: string;
  _id?: any;
  courseId: string;
  mentorId: string;
  title: string;
  description: string;
  deadline?: string;
  createdAt?: number;
}

export interface ProjectSubmission {
  id?: string;
  _id?: any;
  projectBriefId: string;
  studentId: string;
  repoUrl?: string;
  liveDemoUrl?: string;
  feedback?: string;
  status?: 'SUBMITTED' | 'REVIEWED' | string;
  submittedAt?: number;
}

export interface CourseResource {
  id?: string;
  _id?: any;
  courseId: string;
  mentorId: string;
  title: string;
  resourceType: 'PDF' | 'VIDEO' | 'LINK' | 'ZIP' | string;
  fileUrl?: string;
  externalLink?: string;
  createdAt?: number;
}

export interface AttendanceRecord {
  id?: string;
  _id?: any;
  courseId: string;
  classId?: string;
  date: string;
  attendees: Array<{ studentId: string; status: 'PRESENT' | 'ABSENT' | 'EXCUSED' }>;
  createdAt?: number;
}

export interface MonthlyReport {
  id?: string;
  _id?: any;
  mentorId: string;
  month: string;
  year: number;
  totalClasses?: number;
  studentCount?: number;
  rating?: number;
  comments?: string;
  createdAt?: number;
}

export interface StudentIssue {
  id?: string;
  _id?: any;
  studentId: string;
  studentName?: string;
  mentorId?: string;
  subject: string;
  description: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' | string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | string;
  response?: string;
  createdAt?: number;
  resolvedAt?: number;
}

export interface MentorTransaction {
  id?: string;
  _id?: any;
  mentorId: string;
  amount: number;
  type: 'PAYOUT' | 'EARNING' | 'WITHDRAWAL' | string;
  status: 'PENDING' | 'PROCESSED' | 'FAILED' | string;
  referenceId?: string;
  createdAt?: number;
}

export interface RbacPermissionRule {
  id: string;
  perm: string;
  category?: string;
  admin: boolean;
  mentor: boolean;
  student: boolean;
}

export interface AdminAuthorizedUser {
  email: string;
  name?: string;
  role: 'SUPER_ADMIN' | 'ADMIN';
  addedAt: number;
  addedBy?: string;
  isPrimary?: boolean;
}

export interface SystemSettings {
  id?: string;
  _id?: any;
  platformName?: string;
  supportEmail?: string;
  supportPhone?: string;
  defaultCurrency?: string;
  maintenanceMode?: boolean;
  maintenanceNotice?: string;
  rbacMatrix?: RbacPermissionRule[];
  adminPortalAccessList?: AdminAuthorizedUser[];
  [key: string]: any;
}

