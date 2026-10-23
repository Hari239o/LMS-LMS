export interface User {
  id?: string;
  _id?: any;
  name: string;
  email: string;
  passwordHash?: string;
  role: 'STUDENT' | 'MENTOR' | 'ADMIN' | string;
  workspaceId?: string;
  status?: 'Active' | 'Suspended' | 'Pending' | string;
  cohort?: string;
  learningHours?: number;
  enrolledCourses?: string[];
  createdAt?: number;
  updatedAt?: number;
}

export interface MentorProfile {
  id?: string;
  _id?: any;
  userId: string;
  displayName: string;
  contactEmail: string;
  professionalTitle?: string;
  expertise?: string;
  bio?: string;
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
  driveFolderUrl?: string;
  driveFolderId?: string;
  classes?: CourseClass[];
  assignedStudentEmails?: string[];
  assignedStudentIds?: string[];
  createdAt?: number;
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

export interface SystemSettings {
  id?: string;
  _id?: any;
  driveRootFolderId?: string;
  maxVideoSizeMb?: number;
  allowPublicSharing?: boolean;
  platformName?: string;
  updatedAt?: number;
}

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
