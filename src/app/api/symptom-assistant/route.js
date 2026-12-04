import { NextResponse } from 'next/server';
import dbConnect from '@/app/utils/mongodb';
import Doctor from '@/app/models/DoctorSchema';
import {
  analyzeSymptomsLocally,
  matchDoctorSpecialization
} from '@/app/lib/symptomTriage';
import { generateAIJson } from '@/app/lib/aiClient';

const DEFAULT_DEPARTMENTS = [
  'General Medicine',
  'ENT',
  'Pulmonology',
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Gastroenterology',
  'Dermatology',
  'Ophthalmology',
  'Emergency Care'
];

async function tryLLMAnalysis(text, availableDepartments) {
  const prompt = `Analyze the patient's symptom description and respond ONLY with valid JSON matching this exact shape:
{
  "summary": "2-sentence non-diagnostic guidance explaining that these symptoms may be associated with several common conditions and advising consulting a physician or appropriate specialist.",
  "recommendedDepartment": "One department name from: ${availableDepartments.join(', ')}",
  "secondaryDepartments": ["Up to 2 alternative department names from the list"],
  "urgency": "routine | soon | urgent",
  "detectedSymptoms": ["Short symptom labels extracted from text"],
  "duration": "Extracted duration string or null",
  "selfCareTips": ["2-3 brief, safe general care tips"]
}
Rules:
- Never diagnose a definitive disease; use careful non-diagnostic phrasing such as "may be associated with" and "consider consulting".
- Recommend "Emergency Care" with urgency "urgent" for red flags (chest pain with shortness of breath, stroke symptoms, severe bleeding, unconsciousness, severe breathing difficulty).

Patient input: "${text.replace(/"/g, '\\"')}"`;

  const result = await generateAIJson({
    prompt,
    systemPrompt:
      'You are a cautious clinical triage assistant for a Hospital Management System. Output only valid JSON.',
    temperature: 0.2,
    timeoutMs: 10000
  });

  if (result?.data?.summary && result?.data?.recommendedDepartment) {
    return { ...result.data, source: result.provider };
  }
  return null;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const input = (body?.message ?? body?.symptomsText ?? '').trim();

    if (!input) {
      return NextResponse.json(
        { error: 'Please describe your symptoms so the assistant can guide you.' },
        { status: 400 }
      );
    }

    if (input.length > 1000) {
      return NextResponse.json(
        { error: 'Please keep your symptom description under 1,000 characters.' },
        { status: 400 }
      );
    }

    let activeDoctors = [];
    try {
      await dbConnect();
      activeDoctors = await Doctor.find({ status: 'active' })
        .select('name specialization experience consultationFee averageRating')
        .lean();
    } catch (dbErr) {
      console.warn('Symptom assistant doctor lookup skipped:', dbErr.message);
    }

    const dbSpecializations = Array.from(
      new Set(activeDoctors.map((d) => d.specialization).filter(Boolean))
    );
    const availableDepartments = Array.from(
      new Set([...DEFAULT_DEPARTMENTS, ...dbSpecializations])
    );

    const localBaseline = analyzeSymptomsLocally(input);
    const llmResult = await tryLLMAnalysis(input, availableDepartments);

    const analysis = llmResult
      ? {
          ...localBaseline,
          ...llmResult,
          secondaryDepartments: Array.isArray(llmResult.secondaryDepartments)
            ? llmResult.secondaryDepartments
            : localBaseline.secondaryDepartments,
          detectedSymptoms: Array.isArray(llmResult.detectedSymptoms)
            ? llmResult.detectedSymptoms
            : localBaseline.detectedSymptoms,
          selfCareTips: Array.isArray(llmResult.selfCareTips)
            ? llmResult.selfCareTips
            : localBaseline.selfCareTips,
          suggestedBooking: {
            specialty: llmResult.recommendedDepartment,
            type: llmResult.urgency === 'urgent' ? 'emergency' : 'consultation',
            reason: input.slice(0, 160),
            symptoms: Array.isArray(llmResult.detectedSymptoms)
              ? llmResult.detectedSymptoms
              : localBaseline.detectedSymptoms
          }
        }
      : localBaseline;

    const targetDepartments = [
      analysis.recommendedDepartment,
      ...(analysis.secondaryDepartments || [])
    ];

    const matchingDoctors = activeDoctors
      .filter((doc) => matchDoctorSpecialization(doc.specialization, targetDepartments))
      .map((doc) => ({
        _id: String(doc._id),
        name: doc.name,
        specialization: doc.specialization,
        experience: doc.experience,
        consultationFee: doc.consultationFee,
        averageRating: doc.averageRating || 0,
        isPrimaryMatch: matchDoctorSpecialization(doc.specialization, [
          analysis.recommendedDepartment
        ])
      }))
      .sort((a, b) => Number(b.isPrimaryMatch) - Number(a.isPrimaryMatch));

    return NextResponse.json({
      ...analysis,
      aiMode: llmResult ? 'live-ai' : 'local-fallback',
      matchingDoctors,
      availableSpecialties: dbSpecializations
    });
  } catch (error) {
    console.error('Symptom assistant error:', error);
    return NextResponse.json(
      { error: 'Unable to analyze symptoms right now. Please try again.' },
      { status: 500 }
    );
  }
}
