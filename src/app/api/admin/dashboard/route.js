import { NextResponse } from 'next/server';
import dbConnect from "@/app/utils/mongodb";
import User from "@/app/models/userSchema";
import Doctor from "@/app/models/DoctorSchema";
import Appointment from "@/app/models/AppointmentSchema";
import MedicalRecord from "@/app/models/MedicalRecordSchema";
import AmbulanceBooking from '@/app/models/AmbulanceBookingSchema';

export async function GET() {
    try {
        await dbConnect();

        // Get total counts
        const totalPatients = await User.countDocuments({role: 'patient'});
        const totalDoctors = await Doctor.countDocuments();
        const totalMedicalRecords = await MedicalRecord.countDocuments(); // Add this line
        
        // Get today's appointments
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const appointmentsToday = await Appointment.countDocuments({
            timeSlot: {
                $gte: today,
                $lt: tomorrow
            }
        });

        // Get pending appointment requests
        const pendingRequests = await Appointment.countDocuments({ status: 'pending' });

        // Get recent appointments
        const recentAppointments = await Appointment.find()
            .sort({ createdAt: -1 })
            .limit(3)
            .populate('patientId', 'fullName')
            .populate('doctorId', 'name');

        // Get recent ambulance bookings
        const recentAmbulanceBookings = await AmbulanceBooking.find()
            .sort({ createdAt: -1 })
            .limit(2)
            .populate('patientId', 'fullName')
            .populate('ambulanceId', 'vehicleNumber');

        // Format appointments (keep existing format)
        const formattedAppointments = recentAppointments.map(activity => ({
            id: activity._id,
            type: 'appointment',
            patient: activity.patientId?.fullName || 'Unknown Patient',
            doctor: activity.doctorId?.name || 'Unassigned',
            status: activity.status,
            timeAgo: activity.createdAt
        }));

        // Format ambulance bookings
        const formattedAmbulanceBookings = recentAmbulanceBookings.map(booking => ({
            id: booking._id,
            type: 'ambulance',
            patient: booking.patientId?.fullName || 'Unknown Patient',
            vehicleNumber: booking.ambulanceId?.vehicleNumber,
            status: booking.status,
            timeAgo: booking.createdAt
        }));

        // Combine and sort both types of activities
        const allActivity = [...formattedAppointments, ...formattedAmbulanceBookings]
            .sort((a, b) => new Date(b.timeAgo) - new Date(a.timeAgo))
            .slice(0, 5);

        return NextResponse.json({
            stats: {
                totalPatients,
                totalDoctors,
                appointmentsToday,
                pendingRequests,
                totalMedicalRecords
            },
            recentActivity: allActivity
        });

    } catch (error) {
        console.error("Admin dashboard error:", error);
        return NextResponse.json(
            { error: "Failed to fetch admin dashboard data" },
            { status: 500 }
        );
    }
}
