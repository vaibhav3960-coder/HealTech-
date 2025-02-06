import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Doctor from "@/app/models/DoctorSchema";

export async function GET() {
  try {
    await dbConnect();
    console.log('Fetching doctors from Doctor collection...');
    
    const doctors = await Doctor.find({ status: 'active' })
      .select('_id name specialization availabilitySchedule consultationFee')
      .lean();

    console.log('Found doctors:', doctors);

    if (!doctors || doctors.length === 0) {
      console.log('No doctors found in database');
    }

    return NextResponse.json(doctors);
  } catch (error) {
    console.error('Fetch doctors error:', error);
    return NextResponse.json({ error: 'Failed to fetch doctors' }, { status: 500 });
  }
}
