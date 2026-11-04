import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Redirect legacy /students or /students/* to /student
  if (pathname === '/students' || pathname.startsWith('/students/')) {
    const target = pathname.replace(/^\/students/, '/student');
    const studentUrl = new URL(target, request.url);
    return NextResponse.redirect(studentUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/students',
    '/students/:path*',
  ],
};
