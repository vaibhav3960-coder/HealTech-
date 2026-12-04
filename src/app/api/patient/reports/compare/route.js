import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import MedicalReport from '@/app/models/MedicalReportSchema';
import { getAuthenticatedPatient } from '@/app/lib/patientSession';
import { compareHistoricalReports } from '@/app/lib/reportAnalyzer';
import { generateAIJson } from '@/app/lib/aiClient';

export async function GET(req) {
  try {
    const user = await getAuthenticatedPatient(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { searchParams } = new URL(req.url);
    const idsParam = searchParams.get('reportIds');

    const query = { patientId: user._id };
    if (idsParam) {
      const ids = idsParam.split(',').map((id) => id.trim()).filter(Boolean);
      if (ids.length > 0) {
        query._id = { $in: ids };
      }
    }

    const reports = await MedicalReport.find(query)
      .sort({ reportDate: 1 })
      .lean();

    const comparison = compareHistoricalReports(reports);
    let aiMode = 'local-fallback';
    let provider = 'clinical-reference-engine';

    if (comparison.reportCount >= 2 && comparison.comparisons.length > 0) {
      const compactSeries = comparison.comparisons.map((c) => ({
        parameter: c.name,
        unit: c.unit,
        referenceRange: c.referenceRange,
        firstValue: c.firstValue,
        previousValue: c.previousValue,
        latestValue: c.latestValue,
        trend: c.trend,
        latestStatus: c.latestStatus,
        isPersistentAbnormal: c.isPersistentAbnormal
      }));

      const llm = await generateAIJson({
        prompt: `Summarize the longitudinal lab trends across ${comparison.reportCount} medical reports in clear, non-diagnostic patient-friendly language.
Return ONLY valid JSON:
{
  "summaryHighlights": ["3 to 5 concise bullet strings describing increases, decreases, current vs previous values, and any persistent abnormal markers to discuss with a doctor."]
}

Trend data:
${JSON.stringify(compactSeries)}`,
        systemPrompt:
          'You summarize multi-month lab trends accurately without diagnosing diseases. Return valid JSON only.',
        temperature: 0.2,
        timeoutMs: 10000
      });

      if (llm?.data?.summaryHighlights?.length > 0) {
        comparison.summaryHighlights = llm.data.summaryHighlights;
        aiMode = 'live-ai';
        provider = llm.provider;
      }
    }

    return NextResponse.json({
      ...comparison,
      aiMode,
      provider
    });
  } catch (error) {
    console.error('Historical report comparison error:', error);
    return NextResponse.json({ error: 'Failed to compare reports' }, { status: 500 });
  }
}
