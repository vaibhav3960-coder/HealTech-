import { NextResponse } from "next/server";
import * as jose from 'jose';

export async function middleware(request) {
  const path = request.nextUrl.pathname;

  // Don't protect the signin page itself
  if (path === '/admin/signin') {
    // If user is already authenticated, redirect to dashboard
    const token = request.cookies.get('token')?.value;
    if (token) {
      try {
        const secret = new TextEncoder().encode(process.env.JWT_SECRET);
        const { payload } = await jose.jwtVerify(token, secret);
        if (['admin', 'superadmin'].includes(payload.role)) {
          return NextResponse.redirect(new URL('/admin/dashboard', request.url));
        }
      } catch (error) {
        // Invalid token, continue to signin page
        return NextResponse.next();
      }
    }
    return NextResponse.next();
  }

  // Protect all other /admin routes
  if (path.startsWith('/admin')) {
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.redirect(new URL('/admin/signin', request.url));
    }

    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jose.jwtVerify(token, secret);

      if (!['admin', 'superadmin'].includes(payload.role)) {
        return NextResponse.redirect(new URL('/admin/signin', request.url));
      }

      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('user', JSON.stringify(payload));

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    } catch (error) {
      return NextResponse.redirect(new URL('/admin/signin', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/admin/:path*',
};
