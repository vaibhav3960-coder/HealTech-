import { NextResponse } from "next/server";
import dbConnect from "@/app/utils/mongodb";
import Appointment from "@/app/models/AppointmentSchema";
import MedicalRecord from "@/app/models/MedicalRecordSchema";
import MedicalReport from "@/app/models/MedicalReportSchema";
import Doctor from "@/app/models/DoctorSchema";
import { getAuthenticatedPatient } from "@/app/lib/patientSession";

export async function GET(req) {
  try {
    await dbConnect();

    const userData = await getAuthenticatedPatient(req);
    if (!userData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = userData._id;

    const [allAppointments, medicalRecords, uploadedReports] = await Promise.all([
      Appointment.find({ patientId: userId })
        .sort({ timeSlot: -1 })
        .populate({ path: "doctorId", model: Doctor, select: "name specialization" })
        .lean(),
      MedicalRecord.find({ patientId: userId }).sort({ date: -1 }).lean(),
      MedicalReport.find({ patientId: userId }).sort({ reportDate: -1, createdAt: -1 }).lean()
    ]);

    const now = new Date();
    const upcomingAppointments = allAppointments.filter(
      (a) => ["pending", "approved"].includes(a.status) && new Date(a.timeSlot) >= now
    );
    const pastAppointments = allAppointments.filter(
      (a) => a.status === "completed" || (a.status === "approved" && new Date(a.timeSlot) < now)
    );

    // Count prescriptions from doctor-issued MedicalRecords that include medications
    const prescriptionRecords = medicalRecords.filter(
      (rec) => Array.isArray(rec.medications) && rec.medications.length > 0
    );

    // Parameter status breakdown across analyzed uploaded reports
    const parameterStatusCounts = { normal: 0, low: 0, high: 0 };
    for (const report of uploadedReports) {
      for (const param of report.extractedParameters || []) {
        if (param.status === "Low") parameterStatusCounts.low += 1;
        else if (param.status === "High") parameterStatusCounts.high += 1;
        else parameterStatusCounts.normal += 1;
      }
    }

    // Monthly health activity across the last 6 months (reports + appointments + prescriptions)
    const monthBuckets = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthBuckets.push({
        year: d.getFullYear(),
        month: d.getMonth(),
        label: d.toLocaleDateString("en-US", { month: "short" }),
        reports: 0,
        appointments: 0,
        prescriptions: 0
      });
    }

    const addToBucket = (dateValue, field) => {
      if (!dateValue) return;
      const d = new Date(dateValue);
      const bucket = monthBuckets.find(
        (b) => b.year === d.getFullYear() && b.month === d.getMonth()
      );
      if (bucket) bucket[field] += 1;
    };

    uploadedReports.forEach((r) => addToBucket(r.reportDate || r.createdAt, "reports"));
    allAppointments.forEach((a) => addToBucket(a.timeSlot || a.createdAt, "appointments"));
    prescriptionRecords.forEach((p) => addToBucket(p.date || p.createdAt, "prescriptions"));

    const recentActivity = allAppointments.slice(0, 5).map((appointment) => ({
      id: String(appointment._id),
      type: "appointment",
      title: `Appointment: ${appointment.reason}`,
      doctorName: appointment.doctorId?.name || "Assigned Physician",
      specialization: appointment.doctorId?.specialization || "",
      datetime: appointment.timeSlot,
      status: appointment.status
    }));

    const recentReports = uploadedReports.slice(0, 5).map((report) => ({
      _id: String(report._id),
      title: report.title,
      reportType: report.reportType,
      reportDate: report.reportDate,
      fileType: report.fileType,
      status: report.status,
      parameterCount: report.extractedParameters?.length || 0
    }));

    const dashboardData = {
      patientCode: userData.patientCode,
      fullname: userData.fullName,
      email: userData.email,
      phone: userData.phone,
      upcomingAppointments: upcomingAppointments.length,
      pastAppointments: pastAppointments.length,
      totalAppointments: allAppointments.length,
      medicalReportsCount: uploadedReports.length,
      analyzedReportsCount: uploadedReports.filter((r) => r.status === "Analyzed").length,
      medicalRecords: medicalRecords.length,
      prescriptions: prescriptionRecords.length,
      recentReports,
      recentActivity,
      analytics: {
        monthlyActivity: monthBuckets.map(({ label, reports, appointments, prescriptions }) => ({
          label,
          reports,
          appointments,
          prescriptions
        })),
        parameterStatusCounts,
        appointmentBreakdown: {
          pending: allAppointments.filter((a) => a.status === "pending").length,
          approved: allAppointments.filter((a) => a.status === "approved").length,
          completed: allAppointments.filter((a) => a.status === "completed").length,
          cancelled: allAppointments.filter((a) => a.status === "cancelled").length
        }
      }
    };

    return NextResponse.json(dashboardData);
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 }
    );
  }
}
