import { NextResponse } from 'next/server';
import dbConnect from "@/app/utils/mongodb";
import Ambulance from '@/app/models/AmbulanceSchema';

export async function GET() {
  try {
    await dbConnect();
    const ambulances = await Ambulance.find({}).sort({ createdAt: -1 });
    return NextResponse.json(ambulances);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await dbConnect();
    const data = await request.json();
    const ambulance = await Ambulance.create(data);
    return NextResponse.json(ambulance, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
