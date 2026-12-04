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

    const fullPath = path.join(process.cwd(), report.storagePath);
    const fileBuffer = await fs.readFile(fullPath);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': report.mimeType || 'application/octet-stream',
        'Content-Disposition': `inline; filename="${encodeURIComponent(report.fileName)}"`,
        'Cache-Control': 'private, max-age=3600'
      }
    });
  } catch (error) {
    console.error('Serve report file error:', error);
    return NextResponse.json({ error: 'Report file not found' }, { status: 404 });
  }
}
