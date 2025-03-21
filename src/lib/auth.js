import jwt from 'jsonwebtoken';
import User from '@/app/models/userSchema';

export async function verifyToken(token) {
  try {
    // Verify the token and get payload
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database (optional, for extra security)
    const user = await User.findById(decoded._id);
    if (!user) {
      throw new Error('User not found');
    }

    return {
      _id: user._id,
      fullname: user.fullname,
      email: user.email,
      role: user.role
    };
  } catch (error) {
    throw new Error('Invalid token');
  }
}
