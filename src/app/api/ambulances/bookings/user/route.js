import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import AmbulanceBooking from '@/app/models/AmbulanceBookingSchema';
import { getServerSession } from 'next-auth';

export async function GET() {
  try {
    await dbConnect();
    const session = await getServerSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch bookings for the current user and populate ambulance details
    const bookings = await AmbulanceBooking.find({ 
      patientId: session.user.id 
    })
    .populate('ambulanceId')
    .sort({ createdAt: -1 });

    return NextResponse.json(bookings);
  } catch (error) {
    return NextResponse.json(
      { error: error.message }, 
      { status: 500 }
    );
  }
}
