import { NextResponse } from 'next/server';
import * as jose from 'jose';

export async function middleware(request) {
  const path = request.nextUrl.pathname;

  // Skip middleware for signin and api routes
  if (path === '/admin/signin' || path.startsWith('/api/')) {
    return NextResponse.next();
  }

  // Protect admin routes
  if (path.startsWith('/admin')) {
    const token = request.cookies.get('token')?.value;

    if (!token) {
      console.log('No token found');
      return NextResponse.redirect(new URL('/admin/signin', request.url));
    }

    try {
      // Use jose for token verification
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jose.jwtVerify(token, secret);

      if (!['admin', 'superadmin'].includes(payload.role)) {
        console.log('Invalid role:', payload.role);
        return NextResponse.redirect(new URL('/admin/signin', request.url));
      }

      // Add user info to headers
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('user', JSON.stringify(payload));

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    } catch (error) {
      console.error('Token verification failed:', error);
      return NextResponse.redirect(new URL('/admin/signin', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/admin/(.*)']
};
