import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Doctor from "@/app/models/DoctorSchema";
import Appointment from "@/app/models/AppointmentSchema";

export async function GET(req, { params }) {
  try {
    await dbConnect();
    const { doctorId } = params;
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date');

    if (!date) {
      return NextResponse.json({ error: 'Date parameter is required' }, { status: 400 });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }

    console.log('Found doctor:', JSON.stringify(doctor, null, 2));

    const selectedDate = new Date(date);
    const dayOfWeek = selectedDate.toLocaleString('en-US', { weekday: 'long' });

    // Check if doctor has availability
    if (!doctor.availability || !Array.isArray(doctor.availability)) {
      return NextResponse.json({ 
        availableSlots: [],
        message: 'No availability schedule set for this doctor'
      });
    }

    // Get availability for selected day
    const dayAvailability = doctor.availability.find(a => a.day === dayOfWeek);
    
    // Log for debugging
    console.log('Day availability for', dayOfWeek, ':', dayAvailability);

    if (!dayAvailability?.slots?.length) {
      return NextResponse.json({ 
        availableSlots: [],
        message: `No slots available for ${dayOfWeek}`
      });
    }

    // Get booked appointments for the selected date
    const startOfDay = new Date(selectedDate);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(selectedDate);
    endOfDay.setHours(23, 59, 59, 999);

    const bookedAppointments = await Appointment.find({
      doctorId,
      timeSlot: {
        $gte: startOfDay,
        $lte: endOfDay
      },
      status: { $nin: ['cancelled'] }
    });

    // Convert booked appointments to time slots for comparison
    const bookedTimes = bookedAppointments.map(apt => {
      const time = new Date(apt.timeSlot);
      return time.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });
    });

    // Filter out booked slots
    const availableSlots = dayAvailability.slots
      .filter(slot => !bookedTimes.includes(slot.startTime))
      .map(slot => ({
        startTime: slot.startTime,
        endTime: slot.endTime
      }));

    return NextResponse.json({
      availableSlots,
      dayOfWeek,
      message: `Found ${availableSlots.length} available slots for ${dayOfWeek}`
    });

  } catch (error) {
    console.error('Error in availability endpoint:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch availability',
      details: error.message 
    }, { status: 500 });
  }
}
