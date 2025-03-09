import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import BloodRequest from '@/app/models/BloodRequestSchema';
import * as jose from 'jose';

export async function GET(request) {
  try {
    await dbConnect();
    const token = request.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user ID from token
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);
    
    // Get user's blood requests
    const requests = await BloodRequest.find({ patientId: payload._id })
      .sort({ createdAt: -1 });

    return NextResponse.json(requests);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await dbConnect();
    const token = request.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user ID from token
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);
    
    const data = await request.json();
    const bloodRequest = await BloodRequest.create({
      ...data,
      patientId: payload._id
    });

    return NextResponse.json(bloodRequest, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
