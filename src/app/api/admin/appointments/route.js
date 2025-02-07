import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Appointment from "@/app/models/AppointmentSchema";
import Doctor from "@/app/models/DoctorSchema";
import { sendAppointmentEmail, sendCancellationEmail } from "@/app/utils/nodemailer";

export async function GET() {
  try {
    await dbConnect();
    
    const appointments = await Appointment.find()
      .populate({
        path: 'patientId',
        model: 'User',
        select: 'fullName email phone _id'
      })
      .populate({
        path: 'doctorId',
        model: 'Doctor',
        select: 'name email specialization'
      })
      .lean()
      .exec(); // Add exec() to ensure proper population

    // Verify the data
    appointments.forEach(apt => {
      if (!apt.patientId) {
        console.warn(`Missing patient data for appointment ${apt._id}`);
      }
    });

    // Log the first appointment for debugging
    if (appointments.length > 0) {
      console.log('Sample appointment data:', {
        appointmentId: appointments[0]._id,
        patient: appointments[0].patientId,
        doctor: appointments[0].doctorId
      });
    }

    return NextResponse.json(appointments);
  } catch (error) {
    console.error('Fetch appointments error:', error);
    return NextResponse.json({ error: 'Failed to fetch appointments' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await dbConnect();
    const data = await req.json();
    const { appointmentId, status, doctorId, datetime } = data;

    if (!appointmentId) {
      return NextResponse.json({ error: 'Appointment ID is required' }, { status: 400 });
    }

    const updateData = {};

    // Set status based on the action
    if (doctorId) {
      updateData.doctorId = doctorId;
      updateData.status = 'approved'; // Always set to approved when doctor is assigned
    } else if (status) {
      updateData.status = status === 'scheduled' ? 'approved' : status;
    }

    if (datetime) {
      updateData.timeSlot = new Date(datetime);
    }

    console.log('Updating appointment with data:', updateData); // Debug log

    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      updateData,
      { new: true }
    )
    .populate({
      path: 'doctorId',
      model: 'Doctor',
      select: 'name email specialization'
    })
    .populate('patientId', 'fullName email');

    console.log('Updated appointment:', JSON.stringify(appointment, null, 2)); // Debug log

    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    // Send appropriate email notification based on status
    try {
      if (updateData.status === 'approved') {
        await sendAppointmentEmail(appointment);
      } else if (updateData.status === 'cancelled') {
        await sendCancellationEmail(appointment);
      }
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError);
      // Continue with the response even if email fails
    }

    return NextResponse.json(appointment);
  } catch (error) {
    console.error('Update appointment error:', error);
    return NextResponse.json({ error: 'Failed to update appointment' }, { status: 500 });
  }
}
