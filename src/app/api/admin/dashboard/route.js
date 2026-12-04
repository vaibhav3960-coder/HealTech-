import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/app/utils/mongodb";
import User from "@/app/models/userSchema";
import Doctor from "@/app/models/DoctorSchema";
import Appointment from "@/app/models/AppointmentSchema";
import MedicalRecord from "@/app/models/MedicalRecordSchema";
import AmbulanceBooking from '@/app/models/AmbulanceBookingSchema';
import Ambulance from '@/app/models/AmbulanceSchema';
import Staff from "@/app/models/StaffSchema";
import { cookies } from 'next/headers';
import * as jose from 'jose';

export async function GET(req) {
    try {
        // Get token from cookies
        const cookieStore = await cookies();
        const token = req?.cookies?.get?.('token') || cookieStore.get('token');

        if (!token) {
            return NextResponse.json(
                { error: "No authentication token" },
                { status: 401 }
            );
        }

        try {
            // Verify token
            const secret = new TextEncoder().encode(process.env.JWT_SECRET);
            const { payload } = await jose.jwtVerify(token.value, secret);

            // Verify admin role
            if (!['admin', 'superadmin'].includes(payload.role)) {
                return NextResponse.json(
                    { error: "Unauthorized access" },
                    { status: 401 }
                );
            }
        } catch (e) {
            return NextResponse.json(
                { error: "Invalid token" },
                { status: 401 }
            );
        }

        // Connect to database
        const db = await dbConnect();
        if (!db) {
            throw new Error("Database connection failed");
        }

        // Initialize stats with default values
        const stats = {
            totalPatients: 0,
            totalDoctors: 0,
            appointmentsToday: 0,
            pendingRequests: 0,
            totalMedicalRecords: 0,
            totalStaff: 0
        };

        // Get total counts with error handling
        try {
            [
                stats.totalPatients,
                stats.totalDoctors,
                stats.totalMedicalRecords,
                stats.totalStaff
            ] = await Promise.all([
                User.countDocuments({role: 'patient'}),
                Doctor.countDocuments(),
                MedicalRecord.countDocuments(),
                Staff.countDocuments()
            ]);

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);

            const [appointmentsToday, pendingRequests] = await Promise.all([
                Appointment.countDocuments({
                    timeSlot: { $gte: today, $lt: tomorrow }
                }),
                Appointment.countDocuments({ status: 'pending' })
            ]);

            stats.appointmentsToday = appointmentsToday;
            stats.pendingRequests = pendingRequests;

        } catch (err) {
            console.error("Error fetching stats:", err);
            // Continue with default values
        }

        // Get recent activity
        let recentActivity = [];
        try {
            const [recentAppointments, recentAmbulanceBookings] = await Promise.all([
                Appointment.find()
                    .sort({ createdAt: -1 })
                    .limit(3)
                    .populate('patientId', 'fullName')
                    .populate('doctorId', 'name')
                    .lean(),
                AmbulanceBooking.find()
                    .sort({ createdAt: -1 })
                    .limit(2)
                    .populate('patientId', 'fullName')
                    .populate('ambulanceId', 'vehicleNumber driverName')
                    .lean()
            ]);

            // Format and combine activities
            recentActivity = [
                ...recentAppointments.map(a => ({
                    id: a._id.toString(),
                    type: 'appointment',
                    patient: a.patientId?.fullName || 'Unknown Patient',
                    doctor: a.doctorId?.name || 'Unassigned',
                    status: a.status,
                    timeAgo: a.createdAt
                })),
                ...recentAmbulanceBookings.map(b => ({
                    id: b._id.toString(),
                    type: 'ambulance',
                    patient: b.patientId?.fullName || 'Unknown Patient',
                    vehicleNumber: b.ambulanceId?.vehicleNumber || 'Unknown',
                    status: b.status,
                    timeAgo: b.createdAt
                }))
            ].sort((a, b) => new Date(b.timeAgo) - new Date(a.timeAgo))
             .slice(0, 5);

        } catch (err) {
            console.error("Error fetching activities:", err);
            // Continue with empty activity list
        }

        return NextResponse.json({ stats, recentActivity });

    } catch (error) {
        console.error("Admin dashboard error:", error);
        return NextResponse.json(
            { 
                error: "Failed to fetch dashboard data",
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            },
            { status: 500 }
        );
    }
}
