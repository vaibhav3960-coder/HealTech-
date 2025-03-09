import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/dbConnect';
import AmbulanceBooking from '@/app/models/AmbulanceBookingSchema';
import Ambulance from '@/app/models/AmbulanceSchema';
import { getServerSession } from 'next-auth';

export async function POST(request) {
  try {
    await dbConnect();
    const session = await getServerSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const { ambulanceId } = data;

    // Check if ambulance is available
    const ambulance = await Ambulance.findById(ambulanceId);
    if (!ambulance || ambulance.status !== 'available') {
      return NextResponse.json({ error: 'Ambulance is not available' }, { status: 400 });
    }

    // Create booking
    const booking = await AmbulanceBooking.create({
      ...data,
      patientId: session.user.id,
      status: 'pending'
    });

    // Update ambulance status
    await Ambulance.findByIdAndUpdate(ambulanceId, {
      status: 'on_duty',
      currentBooking: booking._id
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    await dbConnect();
    const session = await getServerSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bookings = await AmbulanceBooking.find({ patientId: session.user.id })
      .populate('ambulanceId')
      .sort({ createdAt: -1 });

    return NextResponse.json(bookings);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
