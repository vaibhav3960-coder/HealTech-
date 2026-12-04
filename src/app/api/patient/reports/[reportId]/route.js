import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import dbConnect from '@/app/utils/mongodb';
import MedicalReport from '@/app/models/MedicalReportSchema';
import { getAuthenticatedPatient } from '@/app/lib/patientSession';

export async function GET(req, { params }) {
  try {
    const user = await getAuthenticatedPatient(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { reportId } = await params;
    const report = await MedicalReport.findOne({ _id: reportId, patientId: user._id }).lean();

    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    return NextResponse.json(report);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch report' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const user = await getAuthenticatedPatient(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { reportId } = await params;
    const report = await MedicalReport.findOneAndDelete({ _id: reportId, patientId: user._id });

    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    if (report.storagePath) {
      const fullPath = path.join(process.cwd(), report.storagePath);
      await fs.unlink(fullPath).catch(() => {});
    }

    return NextResponse.json({ success: true, message: 'Report deleted' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete report' }, { status: 500 });
  }
}
