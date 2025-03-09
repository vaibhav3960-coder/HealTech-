import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import Ambulance from '@/app/models/AmbulanceSchema';
import * as jose from 'jose';

export async function GET(request) {
  try {
    await dbConnect();
    
    // Get token from cookie
    const token = request.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify token
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      await jose.jwtVerify(token, secret);
    } catch (error) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const ambulances = await Ambulance.find({ 
      status: 'available'
    }).sort({ createdAt: -1 });

    return NextResponse.json(ambulances);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
