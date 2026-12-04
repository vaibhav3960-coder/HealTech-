import { NextResponse } from "next/server";

export async function POST(req) {
  const response = NextResponse.json({
    success: true,
    message: 'Logged out successfully'
  });

  const isSecure =
    req?.nextUrl?.protocol === 'https:' ||
    req?.headers?.get?.('x-forwarded-proto') === 'https';

  // Clear all possible auth cookies
  const cookiesToClear = ['token'];
  
  cookiesToClear.forEach(cookieName => {
    response.cookies.set({
      name: cookieName,
      value: '',
      httpOnly: true,
      expires: new Date(0),
      path: '/',
      sameSite: 'lax',
      secure: isSecure,
    });
  });

  return response;
}
