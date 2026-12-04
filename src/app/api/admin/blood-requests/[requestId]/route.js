import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import BloodRequest from '@/app/models/BloodRequestSchema';

export async function PUT(request, { params }) {
  try {
    await dbConnect();
    const { requestId } = await params;
    const data = await request.json();

    const updatedRequest = await BloodRequest.findByIdAndUpdate(
      requestId,
      { status: data.status },
      { new: true }
    );

    if (!updatedRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    return NextResponse.json(updatedRequest);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
