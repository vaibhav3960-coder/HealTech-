import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import AmbulanceBooking from '@/app/models/AmbulanceBookingSchema';
import Ambulance from '@/app/models/AmbulanceSchema';
import { getServerSession } from 'next-auth';

export async function PUT(request, { params }) {
  try {
    await dbConnect();
    const session = await getServerSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    
    // Find and update the booking
    const booking = await AmbulanceBooking.findById(id);
    
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (booking.patientId.toString() !== session.user.id) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    }

    booking.status = 'cancelled';
    await booking.save();

    // Update ambulance status back to available
    await Ambulance.findByIdAndUpdate(booking.ambulanceId, {
      status: 'available',
      currentBooking: null
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
