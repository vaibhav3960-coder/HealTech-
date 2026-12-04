import { NextResponse } from 'next/server';
import dbConnect from "@/app/utils/mongodb";
import Ambulance from '@/app/models/AmbulanceSchema';

export async function PUT(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    const data = await request.json();
    
    const ambulance = await Ambulance.findByIdAndUpdate(
      id,
      data,
      { new: true, runValidators: true }
    );

    if (!ambulance) {
      return NextResponse.json(
        { error: 'Ambulance not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(ambulance);
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    
    const ambulance = await Ambulance.findByIdAndDelete(id);
    
    if (!ambulance) {
      return NextResponse.json(
        { error: 'Ambulance not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
