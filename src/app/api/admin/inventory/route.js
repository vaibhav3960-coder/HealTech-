import { NextResponse } from 'next/server';
import dbConnect from "@/app/utils/mongodb";
import Inventory from '@/app/models/InventorySchema';
import * as jose from 'jose';

// Helper function to verify admin token
async function verifyAdminToken(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return false;
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);
    
    // Verify if the user is an admin
    return payload.role === 'admin';
  } catch (error) {
    console.error('Token verification error:', error);
    return false;
  }
}

// GET - Fetch all inventory items
export async function GET(request) {
  try {
    // Verify admin authentication
    const isAdmin = await verifyAdminToken(request);
    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        { status: 401 }
      );
    }

    await dbConnect();
    const items = await Inventory.find({})
      .sort({ createdAt: -1 })
      .lean();
    
    return NextResponse.json(items);
  } catch (error) {
    console.error('Inventory GET error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch inventory items' },
      { status: 500 }
    );
  }
}

// POST - Create new inventory item
export async function POST(request) {
  try {
    const isAdmin = await verifyAdminToken(request);
    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        { status: 401 }
      );
    }

    await dbConnect();
    const data = await request.json();

    // Validate required fields
    const requiredFields = ['name', 'category', 'quantity', 'unit', 'minQuantity', 'location'];
    const missingFields = requiredFields.filter(field => !data[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }

    const newItem = new Inventory({
      ...data,
      lastUpdated: new Date()
    });

    await newItem.save();
    
    return NextResponse.json(newItem, { status: 201 });
  } catch (error) {
    console.error('Inventory POST error:', error);
    return NextResponse.json(
      { error: 'Failed to create inventory item' },
      { status: 500 }
    );
  }
}
