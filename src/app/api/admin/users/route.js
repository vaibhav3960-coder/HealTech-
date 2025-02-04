import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import { adminAuth, superAdminAuth } from "@/app/middleware/adminAuth";
import User from "@/app/models/userSchema";

export async function GET(req) {
  try {
    await adminAuth(req);
    await dbConnect();
    
    const role = req.nextUrl.searchParams.get('role');
    const query = role ? { role } : { role: { $ne: 'superadmin' } };

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 });
      
    return NextResponse.json(users);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await superAdminAuth(req); // Only superadmin can modify roles
    await dbConnect();
    
    const { userId, role } = await req.json();

    // Validate role
    if (!['admin', 'doctor', 'patient'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Role updated', user });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
