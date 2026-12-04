import { cookies } from 'next/headers';
import * as jose from 'jose';
import dbConnect from '@/app/utils/mongodb';
import User from '@/app/models/userSchema';

/**
 * Verifies the authenticated user's JWT from the `token` cookie.
 * Supports both `_id` (patient signin) and `userId` (admin signin) claims.
 */
export async function getAuthenticatedPatient(req) {
  try {
    let token = req?.cookies?.get?.('token')?.value;
    if (!token) {
      const cookieStore = await cookies();
      token = cookieStore.get('token')?.value;
    }

    if (!token) {
      return null;
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);
    const userId = payload._id || payload.userId;
    if (!userId) return null;

    await dbConnect();
    const user = await User.findById(userId).select('fullName email phone role patientCode');
    if (!user) return null;

    // Assign a persistent readable Patient ID (e.g. P1024) if not yet present
    if (!user.patientCode) {
      const suffix = parseInt(String(user._id).slice(-4), 16) % 9000 + 1000;
      user.patientCode = `P${suffix}`;
      try {
        await user.save();
      } catch {
        user.patientCode = `P${String(Date.now()).slice(-4)}`;
        await user.save().catch(() => {});
      }
    }

    return user;
  } catch (error) {
    return null;
  }
}
