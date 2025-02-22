import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Appointment from "@/app/models/AppointmentSchema";
import Bed from "@/app/models/BedSchema"; // Add this import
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
      .select({
        patientId: 1,
        doctorId: 1,
        timeSlot: 1,
        status: 1,
        reason: 1,
        symptoms: 1,
        type: 1,
        bedAssigned: 1,
        'bedDetails.status': 1,
        'bedDetails.assignedAt': 1
      })
      .lean();

    // Debug log to verify bed details
    if (appointments.length > 0) {
      const bedAssignedAppts = appointments.filter(apt => apt.bedAssigned);
      if (bedAssignedAppts.length > 0) {
        console.log('Sample bed assignment:', {
          appointmentId: bedAssignedAppts[0]._id,
          bedDetails: bedAssignedAppts[0].bedDetails
        });
      }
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

    const currentAppointment = await Appointment.findById(appointmentId);
    if (!currentAppointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    const updateData = {};

    if (doctorId) {
      updateData.doctorId = doctorId;
      updateData.status = 'approved';
    } else if (status) {
      updateData.status = status === 'scheduled' ? 'approved' : status;
    }

    if (datetime) {
      updateData.timeSlot = new Date(datetime);
    }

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

    // Handle email notifications
    try {
      if (updateData.status === 'approved') {
        await sendAppointmentEmail(appointment);
      } else if (updateData.status === 'cancelled') {
        await sendCancellationEmail(appointment);
      }
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError);
    }

    return NextResponse.json(appointment);
  } catch (error) {
    console.error('Update appointment error:', error);
    return NextResponse.json({ error: 'Failed to update appointment' }, { status: 500 });
  }
}
