import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import dbConnect from '@/app/utils/mongodb';
import MedicalReport from '@/app/models/MedicalReportSchema';
import { getAuthenticatedPatient } from '@/app/lib/patientSession';
import { extractTextFromPdfBuffer, extractReportWithAI } from '@/app/lib/reportParser';
import { extractParametersFromText, buildReportAnalysis } from '@/app/lib/reportAnalyzer';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIME_TO_TYPE = {
  'application/pdf': 'PDF',
  'image/jpeg': 'JPG',
  'image/jpg': 'JPG',
  'image/png': 'PNG'
};

function getFileTypeFromNameOrMime(fileName = '', mimeType = '') {
  if (ALLOWED_MIME_TO_TYPE[mimeType?.toLowerCase()]) {
    return ALLOWED_MIME_TO_TYPE[mimeType.toLowerCase()];
  }
  const ext = path.extname(fileName).toLowerCase();
  if (ext === '.pdf') return 'PDF';
  if (ext === '.jpg' || ext === '.jpeg') return 'JPG';
  if (ext === '.png') return 'PNG';
  return null;
}

function escapePdfText(str = '') {
  return String(str).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

/**
 * Generate a minimal valid PDF buffer containing readable lab text (used for sample reports).
 */
function createSimpleLabPdfBuffer(title, dateStr, lines) {
  const textLines = [title, `Report Date: ${dateStr}`, '', ...lines];
  const contentOps = [
    'BT',
    '/F1 12 Tf',
    '50 750 Td',
    '18 TL',
    ...textLines.map((line, i) =>
      i === 0 ? `(${escapePdfText(line)}) Tj` : `T* (${escapePdfText(line)}) Tj`
    ),
    'ET'
  ].join('\n');

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(contentOps, 'utf8')} >> stream\n${contentOps}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj'
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj + '\n';
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, 'utf8');
}

export async function GET(req) {
  try {
    const user = await getAuthenticatedPatient(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const reports = await MedicalReport.find({ patientId: user._id })
      .sort({ reportDate: -1, createdAt: -1 })
      .lean();

    return NextResponse.json(reports);
  } catch (error) {
    console.error('Fetch patient reports error:', error);
    return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getAuthenticatedPatient(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const contentType = req.headers.get('content-type') || '';

    // Support seeding 3 multi-month sample blood reports when explicitly requested
    if (contentType.includes('application/json')) {
      const body = await req.json();
      if (body?.action === 'seed-samples') {
        const samples = [
          {
            title: 'Blood Test Report (September)',
            reportType: 'Blood Test',
            reportDate: new Date('2026-09-12T10:00:00Z'),
            lines: [
              'Hemoglobin: 10.2 g/dL (Reference: 12.0 - 16.0)',
              'Blood Glucose: 110 mg/dL (Reference: 70 - 99)',
              'Vitamin D: 15 ng/mL (Reference: 30 - 100)',
              'Total Cholesterol: 192 mg/dL (Reference: < 200)',
              'TSH: 2.8 mIU/L (Reference: 0.4 - 4.0)'
            ]
          },
          {
            title: 'Blood Test Report (October)',
            reportType: 'Blood Test',
            reportDate: new Date('2026-10-18T10:00:00Z'),
            lines: [
              'Hemoglobin: 10.8 g/dL (Reference: 12.0 - 16.0)',
              'Blood Glucose: 105 mg/dL (Reference: 70 - 99)',
              'Vitamin D: 20 ng/mL (Reference: 30 - 100)',
              'Total Cholesterol: 186 mg/dL (Reference: < 200)',
              'TSH: 2.5 mIU/L (Reference: 0.4 - 4.0)'
            ]
          },
          {
            title: 'Blood Test Report (November)',
            reportType: 'Blood Test',
            reportDate: new Date('2026-11-25T10:00:00Z'),
            lines: [
              'Hemoglobin: 11.5 g/dL (Reference: 12.0 - 16.0)',
              'Blood Glucose: 98 mg/dL (Reference: 70 - 99)',
              'Vitamin D: 28 ng/mL (Reference: 30 - 100)',
              'Total Cholesterol: 178 mg/dL (Reference: < 200)',
              'TSH: 2.3 mIU/L (Reference: 0.4 - 4.0)'
            ]
          }
        ];

        const uploadDir = path.join(process.cwd(), 'uploads', 'reports', String(user._id));
        await fs.mkdir(uploadDir, { recursive: true });

        const created = [];
        for (const sample of samples) {
          const pdfBuf = createSimpleLabPdfBuffer(
            sample.title,
            sample.reportDate.toISOString().split('T')[0],
            sample.lines
          );
          const fileName = `${sample.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`;
          const storageRel = path.join('uploads', 'reports', String(user._id), `${Date.now()}-${fileName}`);
          await fs.writeFile(path.join(process.cwd(), storageRel), pdfBuf);

          const rawText = sample.lines.join('\n');
          const params = extractParametersFromText(rawText);
          const { parameters, analysis } = buildReportAnalysis(params);

          const doc = await MedicalReport.create({
            patientId: user._id,
            title: sample.title,
            reportType: sample.reportType,
            reportDate: sample.reportDate,
            fileName,
            fileType: 'PDF',
            mimeType: 'application/pdf',
            fileSize: pdfBuf.length,
            storagePath: storageRel,
            status: 'Analyzed',
            rawText,
            extractedParameters: parameters,
            analysis
          });
          created.push(doc);
        }

        return NextResponse.json({ reports: created }, { status: 201 });
      }

      return NextResponse.json({ error: 'Unsupported JSON payload' }, { status: 400 });
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const title = String(formData.get('title') || '').trim();
    const reportType = String(formData.get('reportType') || 'Blood Test').trim();
    const reportDateRaw = formData.get('reportDate');
    const manualNotes = String(formData.get('manualText') || '').trim();
    const analyzeNow = formData.get('analyzeNow') === 'true';

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'Please select a PDF, JPG, or PNG file to upload.' }, { status: 400 });
    }

    const fileType = getFileTypeFromNameOrMime(file.name, file.type);
    if (!fileType) {
      return NextResponse.json(
        { error: 'Unsupported file format. Please upload a PDF, JPG, or PNG file.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'File size exceeds the 10 MB limit.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRel = path.join('uploads', 'reports', String(user._id), `${Date.now()}-${safeName}`);
    const fullPath = path.join(process.cwd(), storageRel);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);

    let rawText = manualNotes;
    if (fileType === 'PDF') {
      const pdfText = extractTextFromPdfBuffer(buffer);
      rawText = [pdfText, manualNotes].filter(Boolean).join('\n').trim();
    }

    let extractedParameters = [];
    let analysis = undefined;
    let status = 'Stored';

    if (analyzeNow) {
      const aiExtracted = await extractReportWithAI({
        buffer,
        mimeType: file.type,
        rawText
      });

      const baseParams =
        aiExtracted?.parameters?.length > 0
          ? aiExtracted.parameters
          : extractParametersFromText(rawText);

      const built = buildReportAnalysis(baseParams, aiExtracted);
      extractedParameters = built.parameters;
      analysis = built.analysis;
      status = 'Analyzed';
    } else if (rawText) {
      extractedParameters = extractParametersFromText(rawText);
    }

    const parsedDate = reportDateRaw ? new Date(String(reportDateRaw)) : new Date();
    const reportDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    const report = await MedicalReport.create({
      patientId: user._id,
      title: title || file.name.replace(/\.[^.]+$/, ''),
      reportType,
      reportDate,
      fileName: file.name,
      fileType,
      mimeType: file.type || (fileType === 'PDF' ? 'application/pdf' : `image/${fileType.toLowerCase()}`),
      fileSize: file.size,
      storagePath: storageRel,
      status,
      rawText,
      extractedParameters,
      ...(analysis ? { analysis } : {})
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    console.error('Upload medical report error:', error);
    return NextResponse.json({ error: 'Failed to upload medical report' }, { status: 500 });
  }
}
