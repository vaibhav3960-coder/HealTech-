import { NextResponse } from 'next/server';
import dbConnect from "@/app/utils/mongodb";
import Bed from '@/app/models/BedSchema';

export async function GET() {
  try {
    await dbConnect();
    const bedData = await Bed.findOne({});
    
    if (!bedData) {
      const defaultBed = await Bed.create({
        totalBeds: 100,
        availableBeds: 100,
        bedsInUse: 0
      });
      return NextResponse.json(defaultBed);
    }

    return NextResponse.json(bedData);
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    await dbConnect();
    
    // Enhanced validation
    if (!body.totalBeds || body.totalBeds < 0) {
      return NextResponse.json(
        { error: 'Total beds must be a positive number' },
        { status: 400 }
      );
    }

    if (body.bedsInUse < 0 || body.bedsInUse > body.totalBeds) {
      return NextResponse.json(
        { error: 'Invalid number of beds in use' },
        { status: 400 }
      );
    }

    const updatedBed = await Bed.findOneAndUpdate(
      {},
      {
        $set: {
          bedsInUse: body.bedsInUse,
          totalBeds: body.totalBeds,
          availableBeds: body.totalBeds - body.bedsInUse
        }
      },
      { 
        new: true, 
        runValidators: false,
        upsert: true 
      }
    );

    return NextResponse.json(updatedBed);
  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
