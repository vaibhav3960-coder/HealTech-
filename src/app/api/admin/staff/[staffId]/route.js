import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Staff from "@/app/models/StaffSchema";
import { cookies } from 'next/headers';
import * as jose from 'jose';

// Helper function to verify admin token
async function verifyAdminToken() {
    const cookieStore = await cookies();
    const token = cookieStore.get('token');

    if (!token) {
        throw new Error("No authentication token");
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jose.jwtVerify(token.value, secret);

    if (!['admin', 'superadmin'].includes(payload.role)) {
        throw new Error("Unauthorized access");
    }
}

export async function GET(req, { params }) {
    try {
        await verifyAdminToken();
        await dbConnect();
        
        const { staffId } = await params;
        const staff = await Staff.findById(staffId);
        if (!staff) {
            return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
        }

        return NextResponse.json(staff);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 401 });
    }
}

export async function PUT(req, { params }) {
    try {
        await verifyAdminToken();
        await dbConnect();

        const { staffId } = await params;
        const data = await req.json();
        const staff = await Staff.findByIdAndUpdate(staffId, data, { new: true });
        
        if (!staff) {
            return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
        }

        return NextResponse.json(staff);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 401 });
    }
}

export async function DELETE(req, { params }) {
    try {
        await verifyAdminToken();
        await dbConnect();

        const { staffId } = await params;
        const staff = await Staff.findByIdAndDelete(staffId);
        
        if (!staff) {
            return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
        }

        return NextResponse.json({ message: "Staff member deleted successfully" });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 401 });
    }
}
