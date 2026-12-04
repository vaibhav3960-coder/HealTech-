import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import * as jose from 'jose';

/**
 * Verifies the admin/superadmin JWT stored in the `token` cookie.
 * Works both with Request objects (`req.cookies`) and Next.js 15 async `cookies()`.
 */
export async function verifyAdminSession(req, allowedRoles = ['admin', 'superadmin']) {
  try {
    let token = req?.cookies?.get?.('token')?.value;
    if (!token) {
      const cookieStore = await cookies();
      token = cookieStore.get('token')?.value;
    }

    if (!token) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: 'No authentication token' },
          { status: 401 }
        )
      };
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);

    if (!allowedRoles.includes(payload.role)) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: 'Unauthorized access' },
          { status: 403 }
        )
      };
    }

    return { ok: true, payload };
  } catch (error) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      )
    };
  }
}
