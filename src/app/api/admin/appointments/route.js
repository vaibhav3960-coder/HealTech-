import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import { adminAuth } from "@/app/middleware/adminAuth";
import Appointment from "@/app/models/AppointmentSchema";
import Doctor from "@/app/models/DoctorSchema";

export async function GET(req) {
  try {
    await adminAuth(req);
    await dbConnect();
    
    const status = req.nextUrl.searchParams.get('status');
    const query = status ? { status } : {};

    const appointments = await Appointment.find(query)
      .populate('patientId', '-password')
      .populate('doctorId', '-password')
      .sort({ datetime: -1 });
      
    return NextResponse.json(appointments);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await adminAuth(req);
    await dbConnect();
    
    const { appointmentId, status, doctorId, datetime } = await req.json();

    // Validate appointment exists
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    // Check doctor availability if assigning doctor
    if (doctorId) {
      const doctor = await Doctor.findById(doctorId);
      if (!doctor) {
        return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
      }

      // Check if doctor is available at the given time
      const isAvailable = await checkDoctorAvailability(doctorId, datetime);
      if (!isAvailable) {
        return NextResponse.json({ error: 'Doctor not available at this time' }, { status: 400 });
      }
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      { status, doctorId, datetime },
      { new: true }
    ).populate('patientId doctorId');

    return NextResponse.json({ 
      message: 'Appointment updated',
      appointment: updatedAppointment 
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

async function checkDoctorAvailability(doctorId, datetime) {
  // Add your availability checking logic here
  return true;
}
