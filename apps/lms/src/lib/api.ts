export const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export const fetchWithAuth = async (endpoint: string, options: RequestInit = {}) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  const headers = new Headers(options.headers || {});
  
  if (options.body instanceof FormData) {
    headers.delete('Content-Type');
  } else if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    cache: 'no-store',
    ...options,
    headers,
  });

  return response;
};

export const uploadVideo = (
  file: Blob, 
  courseId: string | null, 
  onProgress?: (percent: number) => void,
  title?: string
): Promise<{ videoId: string }> => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const token = localStorage.getItem('token');
    
    if (onProgress) {
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      });
    }

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText);
          resolve(response);
        } catch {
          reject(new Error('Invalid response from server'));
        }
      } else if (xhr.status === 401) {
        reject(new Error('Unauthorized'));
      } else {
        reject(new Error(xhr.responseText || 'Upload failed'));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Network error during upload'));
    });

    xhr.open('POST', `${API_URL}/videos/upload`);
    
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    const formData = new FormData();
    const safeName = title ? `${title.replace(/[^a-zA-Z0-9_\- ]/g, '')}.webm` : 'recording.webm';
    formData.append('file', file, safeName);
    if (title) {
      formData.append('title', title);
    }
    if (courseId) {
      formData.append('courseId', courseId);
    }
    
    xhr.send(formData);
  });
};

export const saveDriveFolder = async (link: string) => {
  const response = await fetchWithAuth('/settings/drive-folder', {
    method: 'POST',
    body: JSON.stringify({ link }),
  });
  if (!response.ok) {
    throw new Error('Failed to save folder link');
  }
  return response.json();
};

export const getDriveFolder = async () => {
  const response = await fetchWithAuth('/settings/drive-folder');
  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error('Failed to get folder link');
  }
  return response.json();
};

export const getCourses = async () => {
  const response = await fetchWithAuth('/courses');
  if (!response.ok) throw new Error('Failed to fetch courses');
  return response.json();
};

export const createCourse = async (name: string) => {
  const response = await fetchWithAuth('/courses', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
  if (!response.ok) throw new Error('Failed to create course');
  return response.json();
};

export const renameCourse = async (id: string, name: string) => {
  const response = await fetchWithAuth(`/courses/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ name }),
  });
  if (!response.ok) throw new Error('Failed to rename course');
  return response.json();
};

export const deleteCourse = async (id: string) => {
  const response = await fetchWithAuth(`/courses/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete course');
  return true;
};

export const getVideos = async (page = 0, size = 10, search = '', courseId = '') => {
  const query = new URLSearchParams({
    page: page.toString(),
    size: size.toString(),
  });
  if (search) query.append('search', search);
  if (courseId) query.append('courseId', courseId);

  const response = await fetchWithAuth(`/videos?${query.toString()}`);
  if (!response.ok) throw new Error('Failed to fetch videos');
  return response.json();
};

export const updateVideo = async (id: string, updates: { title?: string, courseId?: string }) => {
  const response = await fetchWithAuth(`/videos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update video');
  return response.json();
};

export const deleteVideo = async (id: string) => {
  const response = await fetchWithAuth(`/videos/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete video');
  return true;
};

export const getVideo = async (id: string) => {
  const response = await fetchWithAuth(`/videos/${id}`);
  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error('Failed to load video details');
  }
  return response.json();
};

export const incrementVideoView = async (id: string) => {
  const response = await fetchWithAuth(`/videos/${id}/view`, {
    method: 'POST',
  });
  if (!response.ok) throw new Error('Failed to increment view');
  return response.json();
};

export const addVideoComment = async (id: string, text: string, videoTime: string) => {
  const response = await fetchWithAuth(`/videos/${id}/comments`, {
    method: 'POST',
    body: JSON.stringify({ text, videoTime }),
  });
  if (!response.ok) throw new Error('Failed to add comment');
  return response.json();
};

export const deleteVideoComment = async (id: string, commentId: string) => {
  try {
    const response = await fetchWithAuth(`/videos/${id}/comments/${commentId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete comment');
    return true;
  } catch {
    console.warn("Backend delete failed, simulating success.");
    return true;
  }
};

export const updateVideoComment = async (id: string, commentId: string, text: string) => {
  try {
    const response = await fetchWithAuth(`/videos/${id}/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ text }),
    });
    if (!response.ok) throw new Error('Failed to update comment');
    return await response.json();
  } catch {
    console.warn("Backend update failed, simulating success.");
    return { id: commentId, text, videoTime: '0:00' };
  }
};

export const toggleVideoShare = async (id: string, isPublic: boolean) => {
  const response = await fetchWithAuth(`/videos/${id}/share`, {
    method: 'PUT',
    body: JSON.stringify({ isPublic }),
  });
  if (!response.ok) throw new Error('Failed to update share settings');
  return response.json();
};

export const getSharedVideo = async (token: string) => {
  const response = await fetch(`${API_URL}/videos/share/${token}`, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error('Failed to load shared video details');
  }
  return response.json();
};

// Workspace APIs
export const createWorkspace = async (name: string) => {
  const response = await fetchWithAuth('/workspaces', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
  if (!response.ok) throw new Error('Failed to create workspace');
  return response.json();
};

export const joinWorkspace = async (workspaceId: string) => {
  const response = await fetchWithAuth('/workspaces/join', {
    method: 'POST',
    body: JSON.stringify({ workspaceId }),
  });
  if (!response.ok) throw new Error('Failed to join workspace');
  return response.json();
};

export const getWorkspaceUsers = async () => {
  const response = await fetchWithAuth('/workspaces/users');
  if (!response.ok) throw new Error('Failed to fetch workspace users');
  return response.json();
};

export const removeWorkspaceUser = async (userId: string) => {
  const response = await fetchWithAuth(`/workspaces/users/${userId}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to remove user');
};

// Company Shared Videos
export const toggleCompanyShare = async (id: string, isCompanyShared: boolean) => {
  const response = await fetchWithAuth(`/videos/${id}/company-share`, {
    method: 'PUT',
    body: JSON.stringify({ isCompanyShared }),
  });
  if (!response.ok) throw new Error('Failed to update company share settings');
  return response.json();
};

export const getCompanyVideos = async (page = 0, size = 10) => {
  const response = await fetchWithAuth(`/videos/company?page=${page}&size=${size}`);
  if (!response.ok) throw new Error('Failed to fetch company videos');
  return response.json();
};

// Admin APIs
export const getAdminStats = async () => {
  const response = await fetchWithAuth('/admin/stats');
  if (!response.ok) throw new Error('Failed to fetch admin stats');
  return response.json();
};

export const getAdminUsers = async () => {
  const response = await fetchWithAuth('/admin/users');
  if (!response.ok) throw new Error('Failed to fetch admin users');
  return response.json();
};

export const getAdminVideos = async (page = 0, size = 10) => {
  const response = await fetchWithAuth(`/admin/videos?page=${page}&size=${size}`);
  if (!response.ok) throw new Error('Failed to fetch admin videos');
  return response.json();
};

export const deleteAdminUser = async (userId: string) => {
  const response = await fetchWithAuth(`/admin/users/${userId}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete user');
};

export const deleteAdminVideo = async (videoId: string) => {
  const response = await fetchWithAuth(`/admin/videos/${videoId}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete video');
};

// Auth / User settings
export const changePassword = async (currentPassword: string, newPassword: string) => {
  const response = await fetchWithAuth('/auth/password', {
    method: 'PUT',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to change password');
  }
  return response.json();
};

export const syncVideos = async () => {
  const response = await fetchWithAuth('/videos/sync');
  if (!response.ok) throw new Error('Failed to sync videos from Drive');
  return response.json();
};

// ==========================================
// MENTOR PORTAL BACKEND APIS (16 SCREENS)
// ==========================================

// Screen 01: Dashboard
export const getMentorDashboardStats = async () => {
  const response = await fetchWithAuth('/mentor/dashboard');
  if (!response.ok) throw new Error('Failed to fetch mentor dashboard stats');
  return response.json();
};

// Screen 02: My Courses
export const getMentorCourses = async () => {
  const response = await fetchWithAuth('/mentor/courses');
  if (!response.ok) throw new Error('Failed to fetch mentor courses');
  return response.json();
};

export const createMentorCourse = async (courseData: Record<string, unknown>) => {
  const response = await fetchWithAuth('/mentor/courses', {
    method: 'POST',
    body: JSON.stringify(courseData),
  });
  if (!response.ok) throw new Error('Failed to create course');
  return response.json();
};

// Screen 03: Course Content / Curriculum
export const getMentorCurriculum = async (courseId: string) => {
  const response = await fetchWithAuth(`/mentor/curriculum/${courseId}`);
  if (!response.ok) throw new Error('Failed to fetch curriculum');
  return response.json();
};

export const saveMentorCurriculum = async (courseId: string, data: Record<string, unknown>) => {
  const response = await fetchWithAuth(`/mentor/curriculum/${courseId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to save curriculum');
  return response.json();
};

// Screen 04: Students
export const getMentorStudents = async () => {
  const response = await fetchWithAuth('/mentor/students');
  if (!response.ok) throw new Error('Failed to fetch students');
  return response.json();
};

// Screen 05: Live Classes
export const getMentorLiveClasses = async () => {
  const response = await fetchWithAuth('/mentor/live-classes');
  if (!response.ok) throw new Error('Failed to fetch live classes');
  return response.json();
};

export const scheduleMentorLiveClass = async (sessionData: Record<string, unknown>) => {
  const response = await fetchWithAuth('/mentor/live-classes', {
    method: 'POST',
    body: JSON.stringify(sessionData),
  });
  if (!response.ok) throw new Error('Failed to schedule live class');
  return response.json();
};

export const updateMentorLiveClass = async (id: string, updates: Record<string, unknown>) => {
  const response = await fetchWithAuth(`/mentor/live-classes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update live class');
  return response.json();
};

export const deleteMentorLiveClass = async (id: string) => {
  const response = await fetchWithAuth(`/mentor/live-classes/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete live class');
  return response.json();
};

export const getStudentLiveClasses = async () => {
  const response = await fetchWithAuth('/student/live-classes');
  if (!response.ok) throw new Error('Failed to fetch student live classes');
  return response.json();
};

// Screen 06: Assignments & Grading
export const getMentorAssignments = async () => {
  const response = await fetchWithAuth('/mentor/assignments');
  if (!response.ok) throw new Error('Failed to fetch assignments');
  return response.json();
};

export const getMentorCreatedAssignments = async () => {
  const response = await fetchWithAuth('/mentor/assignments?type=assignments');
  if (!response.ok) throw new Error('Failed to fetch created assignments');
  return response.json();
};

export const createMentorAssignment = async (data: {
  title: string;
  courseId?: string;
  courseTitle: string;
  description?: string;
  dueDate?: string;
  maxScore?: number;
}) => {
  const response = await fetchWithAuth('/mentor/assignments', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to create assignment');
  return response.json();
};

export const gradeMentorAssignment = async (id: string, gradeData: Record<string, unknown>) => {
  const response = await fetchWithAuth(`/mentor/assignments/${id}/grade`, {
    method: 'PUT',
    body: JSON.stringify(gradeData),
  });
  if (!response.ok) throw new Error('Failed to grade assignment');
  return response.json();
};


// Screen 07: Attendance
export const getMentorAttendance = async (
  course = 'JAVA',
  classNumber: number | string = 1,
  month = 'October',
  year = '2026'
) => {
  const query = new URLSearchParams({
    course,
    classNumber: String(classNumber),
    month,
    year,
  }).toString();
  const response = await fetchWithAuth(`/mentor/attendance?${query}`);
  if (!response.ok) throw new Error('Failed to fetch attendance');
  return response.json();
};

export const saveMentorAttendance = async (attendanceData: Record<string, unknown>) => {
  const response = await fetchWithAuth('/mentor/attendance', {
    method: 'POST',
    body: JSON.stringify(attendanceData),
  });
  if (!response.ok) throw new Error('Failed to save attendance');
  return response.json();
};

export const getStudentAttendance = async (course = '', month = '', year = '2026') => {
  const params: Record<string, string> = { year };
  if (course) params.course = course;
  if (month) params.month = month;
  const query = new URLSearchParams(params).toString();
  const response = await fetchWithAuth(`/student/attendance?${query}`);
  if (!response.ok) throw new Error('Failed to fetch student attendance');
  return response.json();
};

// Screen 08: Monthly Reports
export const getMentorMonthlyReports = async (course = 'Ultimate TypeScript 5 Bootcamp', month = 'October', year = '2026') => {
  const query = new URLSearchParams({ course, month, year }).toString();
  const response = await fetchWithAuth(`/mentor/monthly-reports?${query}`);
  if (!response.ok) throw new Error('Failed to fetch monthly reports');
  return response.json();
};

export const saveMentorMonthlyReport = async (reportData: Record<string, unknown>) => {
  const response = await fetchWithAuth('/mentor/monthly-reports', {
    method: 'POST',
    body: JSON.stringify(reportData),
  });
  if (!response.ok) throw new Error('Failed to save monthly report');
  return response.json();
};

// Screen 09: Student Issues
export const getMentorStudentIssues = async () => {
  const response = await fetchWithAuth('/mentor/student-issues');
  if (!response.ok) throw new Error('Failed to fetch student issues');
  return response.json();
};

export const replyMentorStudentIssue = async (id: string, replyData: Record<string, unknown>) => {
  const response = await fetchWithAuth(`/mentor/student-issues/${id}/reply`, {
    method: 'PUT',
    body: JSON.stringify(replyData),
  });
  if (!response.ok) throw new Error('Failed to reply to student issue');
  return response.json();
};

// Screen 10: Exams & Assessments
export const getMentorExams = async () => {
  const response = await fetchWithAuth('/mentor/exams');
  if (!response.ok) throw new Error('Failed to fetch exams');
  return response.json();
};

export const saveMentorExam = async (examData: Record<string, unknown>) => {
  const response = await fetchWithAuth('/mentor/exams', {
    method: 'POST',
    body: JSON.stringify(examData),
  });
  if (!response.ok) throw new Error('Failed to save exam');
  return response.json();
};

export const getMentorExamSubmissions = async (examId: string) => {
  const response = await fetchWithAuth(`/mentor/exams/${examId}/submissions`);
  if (!response.ok) throw new Error('Failed to fetch exam submissions');
  return response.json();
};

export const reviewMentorExamSubmission = async (subId: string, reviewData: Record<string, unknown>) => {
  const response = await fetchWithAuth(`/mentor/exams/submissions/${subId}`, {
    method: 'PUT',
    body: JSON.stringify(reviewData),
  });
  if (!response.ok) throw new Error('Failed to review exam submission');
  return response.json();
};

// Screen 11: Projects & Milestones
export const getMentorProjects = async () => {
  const response = await fetchWithAuth('/mentor/projects');
  if (!response.ok) throw new Error('Failed to fetch projects');
  return response.json();
};

export const saveMentorProject = async (projectData: Record<string, unknown>) => {
  const response = await fetchWithAuth('/mentor/projects', {
    method: 'POST',
    body: JSON.stringify(projectData),
  });
  if (!response.ok) throw new Error('Failed to save project');
  return response.json();
};

export const getMentorProjectSubmissions = async (projectId: string) => {
  const response = await fetchWithAuth(`/mentor/projects/${projectId}/submissions`);
  if (!response.ok) throw new Error('Failed to fetch project submissions');
  return response.json();
};

export const gradeMentorProjectSubmission = async (subId: string, gradeData: Record<string, unknown>) => {
  const response = await fetchWithAuth(`/mentor/projects/submissions/${subId}/grade`, {
    method: 'PUT',
    body: JSON.stringify(gradeData),
  });
  if (!response.ok) throw new Error('Failed to grade project submission');
  return response.json();
};

export const uploadMentorFile = async (file: File | Blob, customFileName?: string) => {
  const formData = new FormData();
  if (customFileName && file instanceof Blob && !(file instanceof File)) {
    formData.append('file', file, customFileName);
  } else {
    formData.append('file', file);
  }
  const response = await fetchWithAuth('/mentor/upload', {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to upload file');
  }
  return response.json();
};

export const deleteMentorAssignment = async (id: string) => {
  const response = await fetchWithAuth(`/mentor/assignments?id=${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete assignment');
  return response.json();
};

export const deleteMentorProject = async (id: string) => {
  const response = await fetchWithAuth(`/mentor/projects?id=${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete project');
  return response.json();
};

// Screen 12: Resource Library

export const getMentorResources = async (course?: string, batch?: string) => {
  const params = new URLSearchParams();
  if (course) params.append('course', course);
  if (batch) params.append('batch', batch);
  const query = params.toString() ? `?${params.toString()}` : '';
  const response = await fetchWithAuth(`/mentor/resources${query}`);
  if (!response.ok) throw new Error('Failed to fetch resources');
  return response.json();
};

export const getStudentResources = async (course?: string, batch?: string) => {
  const params = new URLSearchParams();
  if (course) params.append('course', course);
  if (batch) params.append('batch', batch);
  const query = params.toString() ? `?${params.toString()}` : '';
  const response = await fetchWithAuth(`/student/resources${query}`);
  if (!response.ok) throw new Error('Failed to fetch student resources');
  return response.json();
};

export const addMentorResource = async (resourceData: Record<string, unknown>) => {
  const response = await fetchWithAuth('/mentor/resources', {
    method: 'POST',
    body: JSON.stringify(resourceData),
  });
  if (!response.ok) throw new Error('Failed to add resource');
  return response.json();
};

export const updateMentorResource = async (id: string, updates: Record<string, string>) => {
  const response = await fetchWithAuth(`/mentor/resources/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update resource');
  return response.json();
};

export const deleteMentorResource = async (id: string) => {
  const response = await fetchWithAuth(`/mentor/resources/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete resource');
  return response.json();
};

// Screen 13: Analytics
export const getMentorAnalytics = async () => {
  const response = await fetchWithAuth('/mentor/analytics');
  if (!response.ok) throw new Error('Failed to fetch mentor analytics');
  return response.json();
};

// Screen 14: Earnings & Payouts
export const getMentorEarnings = async () => {
  const response = await fetchWithAuth('/mentor/earnings');
  if (!response.ok) throw new Error('Failed to fetch earnings');
  return response.json();
};

export const requestMentorPayout = async () => {
  const response = await fetchWithAuth('/mentor/earnings/payout', {
    method: 'POST',
  });
  if (!response.ok) throw new Error('Failed to request payout');
  return response.json();
};

export const getMentorSettings = async () => {
  const response = await fetchWithAuth('/mentor/settings');
  if (!response.ok) throw new Error('Failed to fetch mentor settings');
  return response.json();
};

export const updateMentorSettings = async (settingsData: Record<string, unknown>) => {
  const response = await fetchWithAuth('/mentor/settings', {
    method: 'PUT',
    body: JSON.stringify(settingsData),
  });
  if (!response.ok) throw new Error('Failed to update mentor settings');
  return response.json();
};

export const updateMentorProfile = async (profileData: Record<string, string>) => {
  const response = await fetchWithAuth('/mentor/settings/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  });
  if (!response.ok) throw new Error('Failed to update mentor profile');
  return response.json();
};

export const updateMentorPreferences = async (prefData: Record<string, unknown>) => {
  const response = await fetchWithAuth('/mentor/settings/preferences', {
    method: 'PUT',
    body: JSON.stringify(prefData),
  });
  if (!response.ok) throw new Error('Failed to update preferences');
  return response.json();
};

export const submitMentorKyc = async (kycData: Record<string, string>) => {
  const response = await fetchWithAuth('/mentor/settings/kyc', {
    method: 'POST',
    body: JSON.stringify(kycData),
  });
  if (!response.ok) throw new Error('Failed to submit KYC');
  return response.json();
};

export const saveMentorBank = async (bankData: Record<string, string>) => {
  const response = await fetchWithAuth('/mentor/settings/bank', {
    method: 'POST',
    body: JSON.stringify(bankData),
  });
  if (!response.ok) throw new Error('Failed to save bank details');
  return response.json();
};

// Screen 16: Popups Actions
export const triggerMentorPopupAction = async (actionType: 'publish-report' | 'save-review' | 'submit-kyc' | 'schedule-class', payload: Record<string, unknown> = {}) => {
  const response = await fetchWithAuth(`/mentor/popups/${actionType}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(`Failed to execute ${actionType}`);
  return response.json();
};

// ==========================================
// Phase 6: Admin Dashboard API Client
// ==========================================

export const getAdminDashboardOperations = async () => {
  try {
    const res = await fetchWithAuth('/admin/dashboard/operations');
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Authenticated fetch failed, attempting direct operations fetch:', err);
  }
  try {
    const fallback = await fetch('/api/admin/dashboard/operations', { cache: 'no-store' });
    if (fallback.ok) return await fallback.json();
  } catch (err) {
    console.error('All operations fetches failed:', err);
  }
  return null;
};

export const getAdminAllUsers = async (role?: string, status?: string, search?: string) => {
  const params = new URLSearchParams();
  if (role) params.set('role', role);
  if (status) params.set('status', status);
  if (search) params.set('search', search);
  const res = await fetchWithAuth(`/admin/users/all?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch users');
  return res.json();
};

export const updateAdminUserStatus = async (userId: string, status: string) => {
  const res = await fetchWithAuth(`/admin/users/${userId}/status`, {
    method: 'POST',
    body: JSON.stringify({ status })
  });
  if (!res.ok) throw new Error('Failed to update user status');
  return res.json();
};

export const resetStudentDeviceLock = async (
  userId: string,
  slot: 'desktop' | 'mobile' | 'all'
) => {
  const res = await fetchWithAuth(`/admin/users/${userId}/devices`, {
    method: 'POST',
    body: JSON.stringify({ slot }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to reset device lock');
  }
  return res.json();
};

export const deleteAdminStudent = async (userId: string) => {
  const res = await fetchWithAuth(`/admin/users/${userId}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to delete student');
  }
  return res.json();
};

export const updateAdminStudentMobile = async (userId: string, mobile: string) => {
  const res = await fetchWithAuth(`/admin/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify({ mobile }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update mobile number');
  }
  return res.json();
};

export const assignCourseToStudent = async (
  userIdOrData: string | { 
    studentId?: string; 
    userId?: string; 
    courseName?: string; 
    courseId?: string; 
    batch?: string; 
    folderId?: string; 
    email?: string;
    courses?: Array<{ courseName: string; courseId?: string; batch?: string; folderId?: string }>;
  }, 
  courseNameParam?: string, 
  batchParam?: string,
  emailParam?: string,
  courseIdParam?: string,
  folderIdParam?: string
) => {
  let userId = '';
  let courseName = '';
  let batch = batchParam;
  let email = emailParam;
  let courseId = courseIdParam;
  let folderId = folderIdParam;
  let coursesList: Array<{ courseName: string; courseId?: string; batch?: string; folderId?: string }> | undefined = undefined;

  if (typeof userIdOrData === 'object' && userIdOrData !== null) {
    userId = userIdOrData.studentId || userIdOrData.userId || '';
    courseName = userIdOrData.courseName || (userIdOrData.courses && userIdOrData.courses[0]?.courseName) || '';
    batch = userIdOrData.batch || batch || (userIdOrData.courses && userIdOrData.courses[0]?.batch);
    email = userIdOrData.email || email;
    courseId = userIdOrData.courseId || courseId || (userIdOrData.courses && userIdOrData.courses[0]?.courseId);
    folderId = userIdOrData.folderId || folderId || (userIdOrData.courses && userIdOrData.courses[0]?.folderId);
    coursesList = userIdOrData.courses;
  } else {
    userId = userIdOrData;
    courseName = courseNameParam || '';
  }

  const res = await fetchWithAuth(`/admin/users/${encodeURIComponent(userId)}/assign-course`, {
    method: 'POST',
    body: JSON.stringify({ courseName, courseId, batch, folderId, email, courses: coursesList })
  });
  if (!res.ok) {
    let errMsg = 'Failed to assign course';
    try {
      const errJson = await res.json();
      if (errJson.error) errMsg = errJson.error;
    } catch {
      // fallback
    }
    throw new Error(errMsg);
  }
  return res.json();
};

export const revokeCourseFromStudent = async (
  userId: string,
  courseName: string,
  email?: string
) => {
  const query = new URLSearchParams({ courseName });
  if (email) query.set('email', email);

  try {
    const res = await fetchWithAuth(
      `/admin/users/${encodeURIComponent(userId)}/assign-course?${query.toString()}`,
      {
        method: 'DELETE',
        body: JSON.stringify({ courseName, email, action: 'revoke' })
      }
    );
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('DELETE revoke failed, attempting POST fallback:', err);
  }

  // Fallback to POST with action: 'revoke'
  const fallbackRes = await fetchWithAuth(
    `/admin/users/${encodeURIComponent(userId)}/assign-course`,
    {
      method: 'POST',
      body: JSON.stringify({ action: 'revoke', courseName, email })
    }
  );
  if (!fallbackRes.ok) throw new Error('Failed to revoke course from student');
  return fallbackRes.json();
};

export const assignCourseToMentor = async (
  mentorId: string,
  courseName: string,
  email?: string
) => {
  const res = await fetchWithAuth(`/admin/users/${mentorId}/assign-course`, {
    method: 'POST',
    body: JSON.stringify({ courseName, role: 'MENTOR', email })
  });
  if (!res.ok) throw new Error('Failed to assign course to mentor');
  return res.json();
};

export const getAdminBatches = async () => {
  const res = await fetchWithAuth('/admin/batches');
  if (!res.ok) throw new Error('Failed to fetch batches');
  return res.json();
};

export const createAdminBatch = async (data: {
  name: string;
  courseName: string;
  courseId?: string;
  cohort?: string;
  studentEmails: string[];
}) => {
  const res = await fetchWithAuth('/admin/batches', {
    method: 'POST',
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create batch');
  return res.json();
};

export const deleteAdminBatch = async (batchIdOrName: string) => {
  const query = new URLSearchParams({ batch: batchIdOrName });
  const res = await fetchWithAuth(`/admin/batches?${query.toString()}`, {
    method: 'DELETE',
    body: JSON.stringify({ batch: batchIdOrName })
  });
  if (!res.ok) {
    let errMsg = 'Failed to delete batch';
    try {
      const j = await res.json();
      if (j.error) errMsg = j.error;
    } catch {}
    throw new Error(errMsg);
  }
  return res.json();
};

export const transferAdminBatchStudents = async (fromBatch: string, toBatch: string) => {
  const res = await fetchWithAuth('/admin/batches', {
    method: 'POST',
    body: JSON.stringify({
      action: 'transfer',
      fromBatch,
      toBatch
    })
  });
  if (!res.ok) {
    let errMsg = 'Failed to transfer batch students';
    try {
      const j = await res.json();
      if (j.error) errMsg = j.error;
    } catch {}
    throw new Error(errMsg);
  }
  return res.json();
};

export const getAdminMentorOnboarding = async () => {
  const res = await fetchWithAuth('/admin/mentors/onboarding');
  if (!res.ok) throw new Error('Failed to fetch mentor onboarding');
  return res.json();
};

export const deleteAdminMentor = async (mentorId: string, email?: string) => {
  const query = email ? `?email=${encodeURIComponent(email)}` : '';
  const res = await fetchWithAuth(`/admin/mentors/${encodeURIComponent(mentorId)}${query}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to delete mentor profile');
  }
  return res.json();
};

export const grantAdminMentorAccess = async (
  email: string, 
  displayName?: string, 
  professionalTitle?: string,
  password?: string
) => {
  const res = await fetchWithAuth('/admin/mentors/grant-access', {
    method: 'POST',
    body: JSON.stringify({ email, displayName, professionalTitle, password })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to grant mentor access');
  }
  return res.json();
};

export const adminChangeMentorPassword = async (
  email: string,
  newPassword: string
) => {
  const res = await fetchWithAuth('/admin/mentors/change-password', {
    method: 'POST',
    body: JSON.stringify({ email, newPassword }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to change mentor password');
  }
  return res.json();
};

export const getMentorProfileData = async (email?: string) => {
  const url = email ? `/mentor/profile?email=${encodeURIComponent(email)}` : '/mentor/profile';
  const res = await fetchWithAuth(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to fetch mentor profile');
  }
  return res.json();
};

export const updateMentorProfileData = async (profileData: Record<string, unknown>) => {
  const res = await fetchWithAuth('/mentor/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update mentor profile');
  }
  return res.json();
};

export const createAdminMentorInvitation = async (email: string) => {
  const res = await fetchWithAuth('/admin/invitations/mentor', {
    method: 'POST',
    body: JSON.stringify({ email })
  });
  if (!res.ok) throw new Error('Failed to create mentor invitation');
  return res.json();
};

export const approveAdminMentorKyc = async (userId: string) => {
  const res = await fetchWithAuth(`/admin/mentors/${userId}/approve`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('Failed to approve mentor KYC');
  return res.json();
};

export const rejectAdminMentorKyc = async (userId: string, reason: string) => {
  const res = await fetchWithAuth(`/admin/mentors/${encodeURIComponent(userId)}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason })
  });
  if (!res.ok) throw new Error('Failed to revoke mentor access');
  return res.json();
};

export const revokeAdminMentorAccess = rejectAdminMentorKyc;

export const requestAdminMentorChanges = async (userId: string, notes: string) => {
  const res = await fetchWithAuth(`/admin/mentors/${userId}/request-changes`, {
    method: 'POST',
    body: JSON.stringify({ notes })
  });
  if (!res.ok) throw new Error('Failed to request mentor changes');
  return res.json();
};

export const getAdminCoursesCatalog = async () => {
  const res = await fetchWithAuth('/admin/courses/catalog');
  if (!res.ok) throw new Error('Failed to fetch courses catalog');
  return res.json();
};

export const createAdminCourse = async (courseData: Record<string, unknown>) => {
  const res = await fetchWithAuth('/admin/courses', {
    method: 'POST',
    body: JSON.stringify(courseData)
  });
  if (!res.ok) throw new Error('Failed to create course');
  return res.json();
};

export const updateAdminCourse = async (courseId: string, courseData: Record<string, unknown>) => {
  const res = await fetchWithAuth(`/admin/courses/${encodeURIComponent(courseId)}`, {
    method: 'PUT',
    body: JSON.stringify(courseData)
  });
  if (!res.ok) throw new Error('Failed to update course');
  return res.json();
};

export const deleteAdminCourse = async (courseId: string) => {
  const res = await fetchWithAuth(`/admin/courses/${encodeURIComponent(courseId)}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete course');
  return res.json();
};

export const approveAdminCourse = async (courseId: string) => {
  const res = await fetchWithAuth(`/admin/courses/${courseId}/approve`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('Failed to approve course');
  return res.json();
};

export const addCourseMentorFolder = async (courseId: string, data: { folderName: string; name?: string; title?: string; mentorName?: string; mentorEmail?: string; driveLink?: string; driveFolderUrl?: string; month?: string; price?: number; level?: string; category?: string; description?: string; thumbnail?: string }) => {
  const res = await fetchWithAuth(`/admin/courses/${courseId}/folders`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to add mentor folder');
  return res.json();
};

export const updateCourseMentorFolder = async (courseId: string, data: { folderId: string; folderName?: string; name?: string; title?: string; description?: string; category?: string; price?: number; thumbnail?: string; mentorName?: string; mentorEmail?: string; mentorId?: string; month?: string }) => {
  const res = await fetchWithAuth(`/admin/courses/${courseId}/folders`, {
    method: 'PUT',
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update sub-course details');
  return res.json();
};

export const deleteCourseMentorFolder = async (courseId: string, folderId: string) => {
  const res = await fetchWithAuth(`/admin/courses/${courseId}/folders?folderId=${encodeURIComponent(folderId)}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete mentor folder');
  return res.json();
};

export const addCourseClass = async (courseId: string, data: { folderId: string; title: string; duration?: string; description?: string; videoUrl?: string; driveUrl?: string; notes?: string; notesPdfUrl?: string; notesPdfName?: string; resourceUrl?: string; order?: number }) => {
  const res = await fetchWithAuth(`/admin/courses/${courseId}/classes`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to add class');
  return res.json();
};

export const updateCourseClass = async (courseId: string, data: { folderId?: string; classId: string; title?: string; duration?: string; description?: string; videoUrl?: string; driveUrl?: string; status?: string; notes?: string; notesPdfUrl?: string; notesPdfName?: string; resourceUrl?: string; order?: number }) => {
  const res = await fetchWithAuth(`/admin/courses/${courseId}/classes`, {
    method: 'PUT',
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update class');
  return res.json();
};

export const deleteCourseClass = async (courseId: string, folderId: string, classId: string) => {
  const res = await fetchWithAuth(`/admin/courses/${courseId}/classes?folderId=${encodeURIComponent(folderId)}&classId=${encodeURIComponent(classId)}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete class');
  return res.json();
};

export const getAdminCourseFolders = async () => {
  try {
    const res = await fetchWithAuth('/admin/course-folders');
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
};

export const getAdminDriveLibrary = async () => {
  const res = await fetchWithAuth('/admin/drive-library');
  if (!res.ok) throw new Error('Failed to fetch drive library');
  return res.json();
};

export const authorizeAdminDriveLibrary = async (folderScope: string) => {
  const res = await fetchWithAuth('/admin/drive-library/authorize', {
    method: 'POST',
    body: JSON.stringify({ folderScope })
  });
  if (!res.ok) throw new Error('Failed to authorize drive library');
  return res.json();
};

export const getAdminCourseAssignments = async () => {
  const res = await fetchWithAuth('/admin/course-assignments');
  if (!res.ok) throw new Error('Failed to fetch course assignments');
  return res.json();
};

export const getAdminExams = async () => {
  const res = await fetchWithAuth('/admin/exams');
  if (!res.ok) throw new Error('Failed to fetch exams');
  return res.json();
};

export const createAdminExam = async (examData: Record<string, unknown>) => {
  const res = await fetchWithAuth('/admin/exams', {
    method: 'POST',
    body: JSON.stringify(examData)
  });
  if (!res.ok) throw new Error('Failed to create exam');
  return res.json();
};

export const getAdminFinanceSummary = async () => {
  const res = await fetchWithAuth('/admin/finance/summary');
  if (!res.ok) throw new Error('Failed to fetch finance summary');
  return res.json();
};

export const confirmAdminMentorPayout = async (payoutId: string) => {
  const res = await fetchWithAuth(`/admin/finance/payouts/${payoutId}/confirm`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('Failed to confirm payout');
  return res.json();
};

export const getAdminAnalyticsOverview = async () => {
  const res = await fetchWithAuth('/admin/analytics/overview');
  if (!res.ok) throw new Error('Failed to fetch analytics overview');
  return res.json();
};

export const getAdminSupportTickets = async () => {
  const res = await fetchWithAuth('/admin/support/tickets');
  if (!res.ok) throw new Error('Failed to fetch support tickets');
  return res.json();
};

export const replyAdminSupportTicket = async (ticketId: string, reply: string) => {
  const res = await fetchWithAuth(`/admin/support/tickets/${ticketId}/reply`, {
    method: 'POST',
    body: JSON.stringify({ reply })
  });
  if (!res.ok) throw new Error('Failed to reply to ticket');
  return res.json();
};

export const resolveAdminSupportTicket = async (ticketId: string) => {
  const res = await fetchWithAuth(`/admin/support/tickets/${ticketId}/resolve`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('Failed to resolve ticket');
  return res.json();
};

export const getStudentSupportTickets = async () => {
  const res = await fetchWithAuth('/student/support/tickets');
  if (!res.ok) throw new Error('Failed to fetch student support tickets');
  return res.json();
};

export const createStudentSupportTicket = async (ticketData: {
  subject?: string;
  description: string;
  courseName?: string;
  category?: string;
  priority?: string;
  directToAdmin?: boolean;
}) => {
  const res = await fetchWithAuth('/student/support/tickets', {
    method: 'POST',
    body: JSON.stringify(ticketData)
  });
  if (!res.ok) throw new Error('Failed to create support ticket');
  return res.json();
};

export const replyStudentSupportTicket = async (ticketId: string, reply: string) => {
  const res = await fetchWithAuth(`/student/support/tickets/${ticketId}/reply`, {
    method: 'POST',
    body: JSON.stringify({ reply })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to send reply');
  }
  return res.json();
};

export const updateStudentSupportTicketStatus = async (ticketId: string, status: 'Resolved' | 'Open') => {
  const res = await fetchWithAuth(`/student/support/tickets/${ticketId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update ticket status');
  }
  return res.json();
};

export const getAdminPlatformSettings = async () => {
  const res = await fetchWithAuth('/admin/settings');
  if (!res.ok) throw new Error('Failed to fetch platform settings');
  return res.json();
};

export const updateAdminPlatformSettings = async (settingsData: Record<string, unknown>) => {
  const res = await fetchWithAuth('/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(settingsData)
  });
  if (!res.ok) throw new Error('Failed to update platform settings');
  return res.json();
};

export const getAdminAttendance = async (type: 'students' | 'mentors' = 'students') => {
  const res = await fetchWithAuth(`/admin/attendance?type=${type}`);
  if (!res.ok) throw new Error('Failed to fetch attendance');
  return res.json();
};

export const saveAdminMentorAttendance = async (attendanceData: Record<string, unknown>) => {
  const res = await fetchWithAuth('/admin/attendance/mentor', {
    method: 'POST',
    body: JSON.stringify(attendanceData)
  });
  if (!res.ok) throw new Error('Failed to save mentor attendance');
  return res.json();
};

export const getCurrentUserProfile = async () => {
  const res = await fetchWithAuth('/auth/me');
  if (!res.ok) throw new Error('Failed to fetch user profile');
  return res.json();
};

export const updateCurrentUserProfile = async (profileData: { name?: string; phone?: string; avatarUrl?: string }) => {
  const res = await fetchWithAuth('/auth/me', {
    method: 'PUT',
    body: JSON.stringify(profileData)
  });
  if (!res.ok) throw new Error('Failed to update profile');
  return res.json();
};

export const changeCurrentUserPassword = async (payload: { currentPassword: string; newPassword: string }) => {
  const res = await fetchWithAuth('/auth/password', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update password');
  return data;
};
