import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import MedicalRecord from "@/app/models/MedicalRecordSchema";
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

// Helper function to verify admin
const verifyAdmin = async () => {
    const cookieStore = cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
        throw new Error("Unauthorized");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') {
        throw new Error("Unauthorized");
    }

    return decoded;
};

export async function PUT(req, { params }) {
    try {
        await dbConnect();
        await verifyAdmin();

        const { id } = params;
        const data = await req.json();

        const updatedRecord = await MedicalRecord.findByIdAndUpdate(
            id,
            data,
            { new: true }
        );

        if (!updatedRecord) {
            return NextResponse.json(
                { error: "Record not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(updatedRecord);
    } catch (error) {
        console.error("Update medical record error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to update medical record" },
            { status: error.message === "Unauthorized" ? 401 : 500 }
        );
    }
}

export async function DELETE(req, { params }) {
    try {
        await dbConnect();
        await verifyAdmin();

        const { id } = params;
        const deletedRecord = await MedicalRecord.findByIdAndDelete(id);

        if (!deletedRecord) {
            return NextResponse.json(
                { error: "Record not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({ message: "Record deleted successfully" });
    } catch (error) {
        console.error("Delete medical record error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to delete medical record" },
            { status: error.message === "Unauthorized" ? 401 : 500 }
        );
    }
}
