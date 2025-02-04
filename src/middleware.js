import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export async function middleware(request) {
  const path = request.nextUrl.pathname;

  if (path.startsWith('/admin')) {
    try {
      // Get token from cookies or authorization header
      const token = request.cookies.get('token')?.value || 
                   request.headers.get('authorization')?.split(' ')[1];

      if (!token) {
        return NextResponse.redirect(new URL('/signin', request.url));
      }

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      if (!decoded || !['admin', 'superadmin'].includes(decoded.role)) {
        return NextResponse.redirect(new URL('/signin', request.url));
      }

      return NextResponse.next();
    } catch (error) {
      return NextResponse.redirect(new URL('/signin', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/admin/:path*'
};
