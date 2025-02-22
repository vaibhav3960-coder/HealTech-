import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Bed from "@/app/models/BedSchema";
import Appointment from "@/app/models/AppointmentSchema";

export async function POST(req) {
  try {
    await dbConnect();
    const { appointmentId } = await req.json();

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    if (appointment.bedAssigned) {
      return NextResponse.json({ error: 'Bed already assigned to this appointment' }, { status: 400 });
    }

    const bedData = await Bed.findOne();
    if (!bedData || bedData.availableBeds <= 0) {
      return NextResponse.json({ error: 'No beds available' }, { status: 400 });
    }

    const updatedBeds = await Bed.findOneAndUpdate(
      {},
      {
        $inc: {
          bedsInUse: 1,
          availableBeds: -1
        }
      },
      { new: true }
    );

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      {
        bedAssigned: true,
        bedDetails: {
          status: 'occupied',
          assignedAt: new Date()
        }
      },
      { new: true }
    ).populate('patientId', 'fullName');

    return NextResponse.json({
      success: true,
      appointment: updatedAppointment,
      bedStats: updatedBeds
    });

  } catch (error) {
    console.error('Bed assignment error:', error);
    return NextResponse.json({ error: 'Failed to assign bed' }, { status: 500 });
  }
}
