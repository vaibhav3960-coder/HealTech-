import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Appointment from "@/app/models/AppointmentSchema";
import mongoose from 'mongoose';

export async function GET() {
  try {
    await dbConnect();
    
    // Find all appointments regardless of status or patient
    const allAppointments = await Appointment.find()
      .populate('patientId', 'fullName email role')
      .populate('doctorId', 'name specialization')
      .lean();

    // Get counts by status
    const counts = {
      total: allAppointments.length,
      byStatus: allAppointments.reduce((acc, apt) => {
        acc[apt.status] = (acc[apt.status] || 0) + 1;
        return acc;
      }, {}),
      byPatient: allAppointments.reduce((acc, apt) => {
        const patientId = apt.patientId?._id?.toString();
        acc[patientId] = (acc[patientId] || 0) + 1;
        return acc;
      }, {})
    };

    return NextResponse.json({
      counts,
      appointments: allAppointments.map(apt => ({
        id: apt._id,
        status: apt.status,
        patientId: apt.patientId?._id,
        patientName: apt.patientId?.fullName,
        doctorName: apt.doctorId?.name,
        timeSlot: apt.timeSlot
      }))
    });
  } catch (error) {
    console.error('Debug appointments error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
