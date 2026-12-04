import { NextResponse } from 'next/server';
import dbConnect from "@/app/utils/mongodb";
import BloodInventory from '@/app/models/BloodInventorySchema';
import * as jose from 'jose';

async function verifyAdminToken(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return false;
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);
    return ['admin', 'superadmin'].includes(payload.role);
  } catch (error) {
    return false;
  }
}

// PUT - Update blood inventory item
export async function PUT(request, { params }) {
  try {
    const isAdmin = await verifyAdminToken(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized access' }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;
    const data = await request.json();

    const item = await BloodInventory.findById(id);
    if (!item) {
      return NextResponse.json({ error: 'Blood inventory item not found' }, { status: 404 });
    }

    // Update the document fields
    item.bloodType = data.bloodType ?? item.bloodType;
    item.quantity = data.quantity ?? item.quantity;
    item.expiryDate = data.expiryDate ?? item.expiryDate;
    item.location = data.location ?? item.location;
    
    if (data.donorInfo) {
      item.donorInfo = {
        name: data.donorInfo.name ?? item.donorInfo?.name,
        age: data.donorInfo.age ?? item.donorInfo?.age,
        contact: data.donorInfo.contact ?? item.donorInfo?.contact,
      };
    }

    // Save the document to trigger pre('save') middleware which calculates status
    const updatedItem = await item.save();

    return NextResponse.json(updatedItem);
  } catch (error) {
    console.error('Update blood inventory error:', error);
    return NextResponse.json({ error: 'Failed to update item' }, { status: 500 });
  }
}

// DELETE - Remove blood inventory item
export async function DELETE(request, { params }) {
  try {
    const isAdmin = await verifyAdminToken(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized access' }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;
    const deletedItem = await BloodInventory.findByIdAndDelete(id);

    if (!deletedItem) {
      return NextResponse.json({ error: 'Blood inventory item not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Delete blood inventory error:', error);
    return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
  }
}
