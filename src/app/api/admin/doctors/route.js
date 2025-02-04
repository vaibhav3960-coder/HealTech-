import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import { adminAuth } from "@/app/middleware/adminAuth";
import Doctor from "@/app/models/DoctorSchema";
import User from "@/app/models/userSchema";

export async function POST(req) {
  try {
    await adminAuth(req);
    await dbConnect();
    
    const data = await req.json();
    const { fullName, email, specialization, qualifications } = data;

    // Validate required fields
    if (!fullName || !email || !specialization) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create user account for doctor
    const user = await User.create({
      fullName,
      email,
      password: Math.random().toString(36).slice(-8), // Temporary password
      role: 'doctor'
    });

    // Create doctor profile
    const doctor = await Doctor.create({
      userId: user._id,
      specialization,
      qualifications,
      ...data
    });

    return NextResponse.json({ message: 'Doctor added', doctor }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Get all doctors or search
export async function GET(req) {
  try {
    await adminAuth(req);
    await dbConnect();
    
    const searchQuery = req.nextUrl.searchParams.get('search');
    let query = {};
    
    if (searchQuery) {
      query = {
        $or: [
          { 'specialization': { $regex: searchQuery, $options: 'i' } },
          { 'userId.fullName': { $regex: searchQuery, $options: 'i' } }
        ]
      };
    }

    const doctors = await Doctor.find(query).populate('userId', '-password');
    return NextResponse.json(doctors);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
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
    ).populate('userId');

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

    // Delete both doctor profile and user account
    await Promise.all([
      Doctor.findByIdAndDelete(doctorId),
      User.findByIdAndDelete(doctor.userId)
    ]);

    return NextResponse.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
