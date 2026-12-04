import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import BloodRequest from '@/app/models/BloodRequestSchema';
import User from '@/app/models/userSchema';

export async function GET() {
  try {
    await dbConnect();
    
    const requests = await BloodRequest.find()
      .populate('patientId', 'fullName email phone')
      .sort({ createdAt: -1 })
      .lean();

    // Transform the data to include patient details safely
    const transformedRequests = requests.map(request => ({
      ...request,
      patientName: request.patientId?.fullName || 'Unknown Patient',
      patientEmail: request.patientId?.email || 'N/A',
      patientContact: request.patientId?.phone || 'N/A'
    }));

    return NextResponse.json(transformedRequests);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
