import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import AmbulanceBooking from '@/app/models/AmbulanceBookingSchema';
import * as jose from 'jose';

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

    const bookings = await AmbulanceBooking.find({ 
      patientId: userId 
    })
    .populate('ambulanceId')
    .sort({ createdAt: -1 });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
