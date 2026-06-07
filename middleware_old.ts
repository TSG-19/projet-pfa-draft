import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

const publicRoutes = ['/', '/login', '/register'];

export function middleware(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  const { pathname } = req.nextUrl;

  const isPublicRoute = publicRoutes.includes(pathname);

  const user = token ? verifyToken(token) : null;
  const isAuthenticated = !!user;

  if (!isAuthenticated && !isPublicRoute) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (isAuthenticated && (pathname === '/login' || pathname === '/register')) {
    if (user.role === 'ADMIN') {
      return NextResponse.redirect(new URL('/admin', req.url));
    }

    if (user.role === 'REVIEWER') {
      return NextResponse.redirect(new URL('/reviewer', req.url));
    }

    return NextResponse.redirect(new URL('/user', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};