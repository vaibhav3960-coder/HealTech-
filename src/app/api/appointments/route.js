import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Appointment from "@/app/models/AppointmentSchema";
import mongoose from 'mongoose';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req) {
  try {
    await dbConnect();
    
    const session = await getServerSession(authOptions);
    console.log('Session:', session); // Debug log

    if (!session?.user?.id) {
      console.log('No session or user ID found'); // Debug log
      return NextResponse.json({ error: 'Please sign in to view appointments' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    
    let query = {
      patientId: session.user.id
    };
    
    if (status && status !== 'all') {
      if (status === 'approved') {
        query.status = { $in: ['approved', 'scheduled'] };
      } else {
        query.status = status;
      }
    }

    console.log('Executing query:', query); // Debug log

    const appointments = await Appointment.find(query)
      .populate({
        path: 'doctorId',
        model: 'Doctor',
        select: 'name specialization consultationFee'
      })
      .sort({ timeSlot: -1 });

    console.log(`Found ${appointments.length} appointments`); // Debug log

    return NextResponse.json(appointments);
  } catch (error) {
    console.error('Fetch appointments error:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch appointments',
      details: error.message
    }, { 
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      }
    });
  }
}

export async function POST(req) {
  try {
    await dbConnect();
    
    // Get the logged-in user's session
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await req.json();
    
    // Validate required fields
    const requiredFields = ['doctorId', 'timeSlot', 'reason', 'type'];
    const missingFields = requiredFields.filter(field => !data[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json({
        error: `Missing required fields: ${missingFields.join(', ')}`
      }, { status: 400 });
    }

    const appointmentData = {
      ...data,
      patientId: session.user.id, // Use logged-in user's ID
      timeSlot: new Date(data.timeSlot),
      status: 'pending',
      symptoms: Array.isArray(data.symptoms) ? data.symptoms : [],
      notes: data.notes || '',
      type: data.type || 'regular'
    };

    const appointment = await Appointment.create(appointmentData);
    await appointment.populate([
      { path: 'patientId', select: 'fullName email phone' },
      { path: 'doctorId', select: 'name specialization' }
    ]);

    return NextResponse.json(appointment, { status: 201 });
  } catch (error) {
    console.error('Create appointment error:', error);
    return NextResponse.json({ error: 'Failed to create appointment' }, { status: 500 });
  }
}
