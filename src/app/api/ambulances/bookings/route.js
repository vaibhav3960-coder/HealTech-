import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import AmbulanceBooking from '@/app/models/AmbulanceBookingSchema';
import Ambulance from '@/app/models/AmbulanceSchema';
import * as jose from 'jose';

export async function POST(request) {
  try {
    await dbConnect();
    
    // Get token from cookie
    const token = request.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify and decode token
    let userId;
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jose.jwtVerify(token, secret);
      userId = payload._id; // Get user ID from token
    } catch (error) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const data = await request.json();
    const { ambulanceId } = data;

    // Check if ambulance is available
    const ambulance = await Ambulance.findById(ambulanceId);
    if (!ambulance || ambulance.status !== 'available') {
      return NextResponse.json({ error: 'Ambulance is not available' }, { status: 400 });
    }

    // Create booking with user ID from token
    const booking = await AmbulanceBooking.create({
      ...data,
      patientId: userId,
      status: 'pending'
    });

    console.log('Created booking:', booking); // Debug log

    // Update ambulance status and set currentBooking
    const updatedAmbulance = await Ambulance.findByIdAndUpdate(
      ambulanceId,
      {
        $set: {
          status: 'on_duty',
          currentBooking: booking._id,
          bookingStatus: data.bookingType // 'urgent' or 'scheduled'
        }
      },
      { new: true }
    );

    console.log('Updated ambulance:', updatedAmbulance); // Debug log

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error('Booking error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    await dbConnect();
    
    // Get token from cookie
    const token = request.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify and decode token
    let userId;
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jose.jwtVerify(token, secret);
      userId = payload._id;
    } catch (error) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const bookings = await AmbulanceBooking.find({ patientId: userId })
      .populate('ambulanceId')
      .sort({ createdAt: -1 });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
