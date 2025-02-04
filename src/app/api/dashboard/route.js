import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import User from "@/app/models/userSchema";
import Appointment from "@/app/models/AppointmentSchema";
import MedicalRecord from "@/app/models/MedicalRecordSchema";

export async function GET(req) {
    try {
        await dbConnect();
        
        // TODO: Get actual userId from session/token
        const userId = req.headers.get('userId');

        // Fetch upcoming appointments
        const upcomingAppointments = await Appointment.find({
            patientId: userId,
            status: 'scheduled',
            datetime: { $gte: new Date() }
        }).sort({ datetime: 1 }).populate('doctorId', 'fullName');

        // Fetch past appointments
        const pastAppointments = await Appointment.find({
            patientId: userId,
            status: 'completed',
        }).sort({ datetime: -1 }).populate('doctorId', 'fullName');

        // Fetch medical records
        const medicalRecords = await MedicalRecord.find({
            patientId: userId
        }).sort({ date: -1 });

        // Get prescriptions from completed appointments
        const prescriptions = await Appointment.find({
            patientId: userId,
            status: 'completed',
            'prescription.medicines': { $exists: true, $ne: [] }
        });

        // Format recent activity
        const recentActivity = [...upcomingAppointments, ...pastAppointments]
            .sort((a, b) => b.datetime - a.datetime)
            .slice(0, 5)
            .map(appointment => ({
                type: 'appointment',
                title: `Appointment with Dr. ${appointment.doctorId.fullName}`,
                datetime: appointment.datetime,
                status: appointment.status === 'scheduled' ? 'upcoming' : 'completed'
            }));

        const dashboardData = {
            upcomingAppointments: upcomingAppointments.length,
            pastAppointments: pastAppointments.length,
            medicalRecords: medicalRecords.length,
            prescriptions: prescriptions.length,
            recentActivity
        };

        return NextResponse.json(dashboardData);
    } catch (error) {
        console.error('Dashboard error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch dashboard data' },
            { status: 500 }
        );
    }
}
