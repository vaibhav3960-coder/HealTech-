import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Bed from "@/app/models/BedSchema";
import Appointment from "@/app/models/AppointmentSchema";

export async function POST(req) {
  try {
    await dbConnect();
    const { appointmentId } = await req.json();

    // Find the appointment and check if it has a bed assigned
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment || !appointment.bedAssigned) {
      return NextResponse.json({ error: 'No bed assigned to this appointment' }, { status: 400 });
    }

    // Update bed counts
    const updatedBeds = await Bed.findOneAndUpdate(
      {},
      {
        $inc: {
          bedsInUse: -1,
          availableBeds: 1
        }
      },
      { new: true }
    );

    // Update appointment to mark bed as released
    const updatedAppointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      {
        bedAssigned: false,
        'bedDetails.status': 'released',
        'bedDetails.releasedAt': new Date()
      },
      { new: true }
    );

    return NextResponse.json({
      success: true,
      appointment: updatedAppointment,
      bedStats: updatedBeds
    });

  } catch (error) {
    console.error('Bed release error:', error);
    return NextResponse.json({ error: 'Failed to release bed' }, { status: 500 });
  }
}
