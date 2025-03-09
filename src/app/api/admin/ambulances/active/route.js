import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import Ambulance from '@/app/models/AmbulanceSchema';
import AmbulanceBooking from '@/app/models/AmbulanceBookingSchema';
import User from '@/app/models/userSchema';

export async function GET() {
  try {
    await dbConnect();
    console.log('Starting to fetch ambulances...');

    const ambulances = await Ambulance.find({
      status: 'on_duty'
    });

    const detailedAmbulances = await Promise.all(
      ambulances.map(async (ambulance) => {
        const booking = await AmbulanceBooking.findOne({
          ambulanceId: ambulance._id,
          status: { $in: ['pending', 'confirmed', 'in_progress'] }
        });

        if (booking) {
          const patient = await User.findById(booking.patientId);
          console.log('Found patient:', patient); // Debug log

          return {
            ...ambulance.toObject(),
            currentBooking: {
              _id: booking._id,
              bookingType: booking.bookingType,
              status: booking.status,
              pickupLocation: booking.pickupLocation,
              dropLocation: booking.dropLocation,
              scheduledTime: booking.scheduledTime,
              createdAt: booking.createdAt,
              patientCondition: booking.patientCondition,
              additionalNotes: booking.additionalNotes,
              // Only include essential patient details
              patientId: booking.patientId,
              patientName: patient?.fullName || 'N/A', // Fixed capitalization
              patientEmail: patient?.email || 'N/A',
              patientContact: patient?.phone || 'N/A',
              patientGender: patient?.gender || 'N/A'
            }
          };
        }

        return ambulance.toObject();
      })
    );

    return NextResponse.json(detailedAmbulances);

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
