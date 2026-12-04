import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import User from "@/app/models/userSchema";
import { verifyAdminSession } from "@/app/lib/adminSession";

export async function DELETE(req, { params }) {
    try {
        const auth = await verifyAdminSession(req);
        if (!auth.ok) return auth.response;

        await dbConnect();
        const { userId } = await params;
        const userRole = auth.payload.role;

        // Find user to be deleted
        const userToDelete = await User.findById(userId);
        if (!userToDelete) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Check permissions
        if (userRole !== 'superadmin' && ['admin', 'superadmin'].includes(userToDelete.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
        }

        await User.findByIdAndDelete(userId);
        return NextResponse.json({ success: true, message: 'User deleted successfully' });

    } catch (error) {
        console.error('Delete user error:', error);
        return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
    }
}
