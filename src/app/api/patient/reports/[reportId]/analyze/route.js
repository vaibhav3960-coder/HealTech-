import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import dbConnect from '@/app/utils/mongodb';
import MedicalReport from '@/app/models/MedicalReportSchema';
import { getAuthenticatedPatient } from '@/app/lib/patientSession';
import { extractTextFromPdfBuffer, extractReportWithAI } from '@/app/lib/reportParser';
import { extractParametersFromText, buildReportAnalysis } from '@/app/lib/reportAnalyzer';

export async function POST(req, { params }) {
  try {
    const user = await getAuthenticatedPatient(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { reportId } = await params;
    const report = await MedicalReport.findOne({ _id: reportId, patientId: user._id });

    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    let body = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    // Read file from disk for fresh extraction when needed
    let fileBuffer = null;
    if (report.storagePath) {
      fileBuffer = await fs.readFile(path.join(process.cwd(), report.storagePath)).catch(() => null);
    }

    let rawText = typeof body.rawText === 'string' && body.rawText.trim()
      ? body.rawText.trim()
      : report.rawText;

    if (!rawText && report.fileType === 'PDF' && fileBuffer) {
      rawText = extractTextFromPdfBuffer(fileBuffer);
    }

    let inputParameters = [];
    let aiHints = null;

    if (Array.isArray(body.parameters) && body.parameters.length > 0) {
      inputParameters = body.parameters;
    } else {
      aiHints = await extractReportWithAI({
        buffer: fileBuffer,
        mimeType: report.mimeType,
        rawText
      });

      if (aiHints?.parameters?.length > 0) {
        inputParameters = aiHints.parameters;
      } else if (rawText) {
        inputParameters = extractParametersFromText(rawText);
      } else if (report.extractedParameters?.length > 0) {
        inputParameters = report.extractedParameters;
      }
    }

    const { parameters, analysis } = buildReportAnalysis(inputParameters, aiHints);

    report.rawText = rawText || report.rawText;
    report.extractedParameters = parameters;
    report.analysis = analysis;
    report.status = 'Analyzed';
    await report.save();

    return NextResponse.json(report);
  } catch (error) {
    console.error('Analyze report error:', error);
    return NextResponse.json({ error: 'Failed to analyze report' }, { status: 500 });
  }
}
