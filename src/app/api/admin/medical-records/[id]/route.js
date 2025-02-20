import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import MedicalRecord from "@/app/models/MedicalRecordSchema";
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import Inventory from "@/app/models/InventorySchema";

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

        // Get old record to compare medications
        const oldRecord = await MedicalRecord.findById(id);
        if (!oldRecord) {
            return NextResponse.json(
                { error: "Record not found" },
                { status: 404 }
            );
        }

        // Update inventory quantities
        for (const medication of data.medications) {
            if (medication.name && medication.quantity) {
                const inventoryItem = await Inventory.findOne({ name: medication.name });
                if (!inventoryItem) {
                    return NextResponse.json(
                        { error: `Medicine ${medication.name} not found in inventory` },
                        { status: 400 }
                    );
                }

                // Find old medication quantity if exists
                const oldMedication = oldRecord.medications.find(m => m.name === medication.name);
                const oldQuantity = oldMedication ? oldMedication.quantity : 0;
                const quantityDiff = medication.quantity - oldQuantity;

                if (inventoryItem.quantity < quantityDiff) {
                    return NextResponse.json(
                        { error: `Insufficient quantity for ${medication.name}` },
                        { status: 400 }
                    );
                }

                // Update inventory quantity
                inventoryItem.quantity -= quantityDiff;
                await inventoryItem.save();
            }
        }

        const updatedRecord = await MedicalRecord.findByIdAndUpdate(
            id,
            data,
            { new: true }
        );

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
