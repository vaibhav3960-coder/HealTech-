import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Doctor from "@/app/models/DoctorSchema";

export async function GET() {
  try {
    await dbConnect();

    const doctors = await Doctor.find()
      .select('name specialization experience qualifications consultationFee availabilitySchedule averageRating')
      .sort({ createdAt: -1 });
    
    console.log('Doctors found:', doctors.length);
    return NextResponse.json(doctors);
  } catch (error) {
    console.error('Fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch doctors' },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await dbConnect();
    const data = await req.json();
    
    // Validate required fields
    if (!data.name || !data.specialization) {
      return NextResponse.json(
        { error: 'Name and specialization are required' },
        { status: 400 }
      );
    }

    // Set default values
    const doctorData = {
      ...data,
      status: 'active',
      averageRating: 0,
      ratings: []
    };

    const doctor = await Doctor.create(doctorData);
    
    return NextResponse.json({ 
      success: true,
      doctor,
      message: 'Doctor added successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('Create doctor error:', error);
    return NextResponse.json(
      { error: 'Failed to add doctor: ' + error.message },
      { status: 500 }
    );
  }
}

// Update doctor
export async function PUT(req) {
  try {
    await adminAuth(req);
    await dbConnect();
    
    const { doctorId, ...updateData } = await req.json();
    const doctor = await Doctor.findByIdAndUpdate(
      doctorId,
      updateData,
      { new: true, runValidators: true }
    );

    return NextResponse.json({ message: 'Doctor updated', doctor });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Delete doctor
export async function DELETE(req) {
  try {
    await adminAuth(req);
    await dbConnect();
    
    const { doctorId } = await req.json();
    const doctor = await Doctor.findById(doctorId);
    
    if (!doctor) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }

    // Delete doctor profile
    await Doctor.findByIdAndDelete(doctorId);

    return NextResponse.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
