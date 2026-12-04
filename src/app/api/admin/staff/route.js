import { NextResponse } from 'next/server';
import dbConnect from "@/app/utils/mongodb";
import Staff from "@/app/models/StaffSchema";
import * as jose from 'jose';
import { cookies } from 'next/headers';

export async function GET() {
    try {
        // Verify admin authentication
        const cookieStore = await cookies();
        const token = cookieStore.get('token');

        if (!token) {
            return NextResponse.json({ error: "No authentication token" }, { status: 401 });
        }

        const secret = new TextEncoder().encode(process.env.JWT_SECRET);
        const { payload } = await jose.jwtVerify(token.value, secret);

        if (!['admin', 'superadmin'].includes(payload.role)) {
            return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
        }

        await dbConnect();
        const staff = await Staff.find().sort({ createdAt: -1 });
        return NextResponse.json(staff);

    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        // Verify admin authentication (similar to GET)
        const cookieStore = await cookies();
        const token = req?.cookies?.get?.('token') || cookieStore.get('token');

        if (!token) {
            return NextResponse.json({ error: "No authentication token" }, { status: 401 });
        }

        const secret = new TextEncoder().encode(process.env.JWT_SECRET);
        const { payload } = await jose.jwtVerify(token.value, secret);

        if (!['admin', 'superadmin'].includes(payload.role)) {
            return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
        }

        await dbConnect();
        const data = await req.json();
        const newStaff = await Staff.create(data);
        return NextResponse.json(newStaff, { status: 201 });

    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
