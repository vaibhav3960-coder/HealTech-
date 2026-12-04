import jwt from 'jsonwebtoken';
import dbConnect from '@/app/utils/mongodb';
import User from '@/app/models/userSchema';

export async function verifyToken(token) {
  try {
    await dbConnect();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const id = decoded._id || decoded.userId;

    if (!id) {
      throw new Error('Invalid token payload');
    }

    const user = await User.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    return {
      _id: user._id,
      fullname: user.fullName,
      email: user.email,
      role: user.role
    };
  } catch (error) {
    throw new Error('Invalid token');
  }
}
