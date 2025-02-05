import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Appointment from "@/app/models/AppointmentSchema";
import User from "@/app/models/userSchema";

export async function GET(req) {
  try {
    await dbConnect();
    
    const appointments = await Appointment.find()
      .populate('patientId', 'fullName email phone')
      .populate('doctorId', 'fullName email')
      .sort({ createdAt: -1 });
    
    return NextResponse.json(appointments);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await dbConnect();
    const data = await req.json();
    const { appointmentId, status, doctorId, datetime } = data;

    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      { 
        status, 
        doctorId,
        datetime: new Date(datetime)
      },
      { new: true }
    ).populate('patientId doctorId');

    return NextResponse.json({ 
      success: true, 
      appointment 
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
