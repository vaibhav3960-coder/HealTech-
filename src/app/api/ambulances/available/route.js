import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import Ambulance from '@/app/models/AmbulanceSchema';
import { getServerSession } from 'next-auth';

export async function GET() {
  try {
    await dbConnect();
    const session = await getServerSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const ambulances = await Ambulance.find({ 
      status: 'available'
    }).sort({ createdAt: -1 });

    return NextResponse.json(ambulances);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
