import { NextResponse } from 'next/server';
import dbConnect from "@/app/utils/mongodb";
import Receipt from '@/app/models/ReceiptSchema';
import Inventory from '@/app/models/InventorySchema';
import * as jose from 'jose';

// Helper function to verify admin token (same as other routes)
async function verifyAdminToken(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return false;
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);
    
    // Verify if the user is an admin or superadmin
    return ['admin', 'superadmin'].includes(payload.role);
  } catch (error) {
    console.error('Token verification error:', error);
    return false;
  }
}

export async function POST(request) {
  try {
    const isAdmin = await verifyAdminToken(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized access' }, { status: 401 });
    }

    await dbConnect();
    const data = await request.json();

    // Generate receipt number
    const date = new Date();
    const receiptNumber = `RCP${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}${date.getTime().toString().slice(-4)}`;

    const receipt = new Receipt({
      ...data,
      receiptNumber,
      date: date
    });

    // Update inventory quantities
    for (const item of data.items) {
      await Inventory.findByIdAndUpdate(item.medicineId, {
        $inc: { quantity: -item.quantity }
      });
    }

    const savedReceipt = await receipt.save();
    return NextResponse.json(savedReceipt, { status: 201 });
  } catch (error) {
    console.error('Receipt creation error:', error);
    return NextResponse.json({ error: 'Failed to create receipt' }, { status: 500 });
  }
}

// Add GET endpoint to fetch all receipts
export async function GET(request) {
  try {
    const isAdmin = await verifyAdminToken(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized access' }, { status: 401 });
    }

    await dbConnect();
    const receipts = await Receipt.find()
      .sort({ date: -1 })
      .lean();

    return NextResponse.json(receipts);
  } catch (error) {
    console.error('Receipts GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch receipts' }, { status: 500 });
  }
}
