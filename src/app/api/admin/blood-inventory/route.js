import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import BloodInventory from '@/app/models/BloodInventorySchema';

export async function GET() {
  try {
    await dbConnect();
    const inventory = await BloodInventory.find({}).sort({ bloodType: 1 });
    return NextResponse.json(inventory);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await dbConnect();
    const data = await request.json();
    const inventory = await BloodInventory.create(data);
    return NextResponse.json(inventory, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
