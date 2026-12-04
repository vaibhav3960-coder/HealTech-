import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import User from "@/app/models/userSchema";
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export async function GET() {
    try {
        await dbConnect();

        // Verify admin authorization
        const cookieStore = await cookies();
        const token = cookieStore.get('token')?.value;

        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!['admin', 'superadmin'].includes(decoded.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Include patients, admins, and superadmins so testing accounts can also be assigned medical records
        const patients = await User.find({ role: { $in: ['patient', 'admin', 'superadmin'] } })
            .select('fullName email')
            .sort({ fullName: 1 });

        return NextResponse.json(patients);
    } catch (error) {
        console.error("Patients fetch error:", error);
        return NextResponse.json(
            { error: "Failed to fetch patients" },
            { status: 500 }
        );
    }
}
