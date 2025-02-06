import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname, origin } = req.nextUrl;
    const { token } = req.nextauth;

    // If user is trying to access protected route without being logged in
    if (!token && pathname.startsWith('/dashboard')) {
      return NextResponse.redirect(`${origin}/signin?callbackUrl=${encodeURIComponent(pathname)}`);
    }

    // If logged in user tries to access signin page
    if (token && pathname === '/signin') {
      return NextResponse.redirect(`${origin}/dashboard`);
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: '/signin',
    },
  }
);

export const config = {
  matcher: ['/dashboard/:path*', '/signin']
};
