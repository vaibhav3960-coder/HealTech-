// Clinical symptom triage helper for the AI-powered Symptom Assistant.
// Provides safe, non-diagnostic symptom guidance and department/specialty recommendations.

const TRIAGE_PROFILES = [
  {
    id: 'emergency_red_flags',
    department: 'Emergency Care',
    secondaryDepartments: ['Cardiology', 'Pulmonology'],
    urgency: 'urgent',
    appointmentType: 'emergency',
    summary:
      'Some of the symptoms you described can occasionally be linked with urgent medical conditions that require prompt evaluation. Please seek immediate medical attention or visit Emergency Care right away.',
    selfCareTips: [
      'Do not wait for symptoms to worsen—visit the nearest emergency department or call emergency services.',
      'Avoid physical exertion and stay seated or resting comfortably while awaiting medical help.',
      'If available, have someone stay with you and keep a list of your current medications ready.'
    ],
    symptomPatterns: [
      { label: 'Chest pain', regex: /\b(chest pain|chest pressure|crushing chest|tightness in chest)\b/i, weight: 5 },
      { label: 'Shortness of breath', regex: /\b(can'?t breathe|difficulty breathing|severe shortness of breath|shortness of breath|trouble breathing|gasping)\b/i, weight: 5 },
      { label: 'Severe bleeding', regex: /\b(severe bleeding|heavy bleeding|coughing up blood|vomiting blood)\b/i, weight: 6 },
      { label: 'Fainting / unresponsiveness', regex: /\b(fainted|fainting|unconscious|passed out|loss of consciousness)\b/i, weight: 6 },
      { label: 'Stroke warning signs', regex: /\b(slurred speech|facial droop|sudden weakness|sudden numbness|one side weakness)\b/i, weight: 6 },
      { label: 'Severe allergic reaction', regex: /\b(anaphylaxis|swollen throat|tongue swelling|lips swelling)\b/i, weight: 6 }
    ],
    minScore: 5
  },
  {
    id: 'pediatrics',
    department: 'Pediatrics',
    secondaryDepartments: ['General Medicine', 'ENT'],
    urgency: 'soon',
    appointmentType: 'consultation',
    summary:
      'Because these symptoms involve a child or infant, they may be associated with common childhood infections or conditions. Consider consulting a pediatrician for an age-appropriate evaluation.',
    selfCareTips: [
      'Keep the child well hydrated with water, oral rehydration solution, or clear fluids.',
      'Monitor temperature and breathing comfort closely.',
      'Seek urgent care if the child becomes unusually drowsy, refuses fluids, or has trouble breathing.'
    ],
    symptomPatterns: [
      { label: 'Child / pediatric patient', regex: /\b(my child|my kid|my son|my daughter|baby|infant|toddler|newborn|pediatric|\b[1-9]\s?(year|yr|month|mo)s?\s?old)\b/i, weight: 4, isContextOnly: true },
      { label: 'Fever', regex: /\b(fever|high temperature|febrile)\b/i, weight: 2 },
      { label: 'Cough', regex: /\b(cough|coughing)\b/i, weight: 2 },
      { label: 'Ear pain / hearing issue', regex: /\b(ear pain|earache|pulling ear)\b/i, weight: 2 },
      { label: 'Rash', regex: /\b(rash|spots|bumps)\b/i, weight: 2 }
    ],
    minScore: 4,
    requirePrimaryMatch: true
  },
  {
    id: 'respiratory_viral',
    department: 'General Medicine',
    secondaryDepartments: ['ENT', 'Pulmonology'],
    urgency: 'routine',
    appointmentType: 'consultation',
    summary:
      'These symptoms may be associated with several common conditions such as viral upper respiratory infections, seasonal flu, or throat infections. Consider consulting a physician for proper evaluation.',
    selfCareTips: [
      'Rest and stay well hydrated with warm fluids or water.',
      'Monitor your temperature and note whether symptoms improve or worsen over the next 24–48 hours.',
      'Seek prompt care if you develop high persistent fever, chest pain, or shortness of breath.'
    ],
    symptomPatterns: [
      { label: 'Fever', regex: /\b(fever|feverish|chills|high temp|temperature|sweating)\b/i, weight: 2 },
      { label: 'Cough', regex: /\b(cough|coughing|dry cough|wet cough|phlegm|mucus)\b/i, weight: 2 },
      { label: 'Sore throat', regex: /\b(sore throat|throat pain|scratchy throat|painful swallowing|swollen tonsils)\b/i, weight: 2 },
      { label: 'Cold / congestion', regex: /\b(runny nose|stuffy nose|nasal congestion|sneezing|cold|flu|body ache|body aches|fatigue|weakness|malaise)\b/i, weight: 1.5 }
    ],
    minScore: 2
  },
  {
    id: 'ent',
    department: 'ENT',
    secondaryDepartments: ['General Medicine'],
    urgency: 'routine',
    appointmentType: 'consultation',
    summary:
      'These symptoms may be associated with common ear, nose, or throat conditions such as sinusitis, pharyngitis, or an ear infection. Consider consulting an ENT specialist or physician.',
    selfCareTips: [
      'Stay hydrated and try warm saline gargles or steam inhalation for throat and sinus comfort.',
      'Avoid inserting objects into the ear canal or exposing yourself to smoke and irritants.',
      'Consult a specialist if pain intensifies, hearing changes, or symptoms persist beyond a few days.'
    ],
    symptomPatterns: [
      { label: 'Ear pain / hearing issue', regex: /\b(ear pain|earache|ringing in ear|tinnitus|hearing loss|blocked ear|ear discharge)\b/i, weight: 3 },
      { label: 'Sinus / nasal symptoms', regex: /\b(sinus|sinusitis|facial pressure|nosebleed|nasal blockage|loss of smell)\b/i, weight: 3 },
      { label: 'Throat / voice symptoms', regex: /\b(sore throat|hoarseness|voice loss|tonsils|difficulty swallowing)\b/i, weight: 2.5 }
    ],
    minScore: 3
  },
  {
    id: 'pulmonology',
    department: 'Pulmonology',
    secondaryDepartments: ['General Medicine'],
    urgency: 'soon',
    appointmentType: 'consultation',
    summary:
      'These respiratory symptoms may be associated with airway or lung conditions such as bronchitis, asthma flare-ups, or persistent respiratory infections. Consider consulting a pulmonologist or physician.',
    selfCareTips: [
      'Avoid smoke, dust, and strenuous activity until evaluated.',
      'Keep track of how often coughing or wheezing occurs and any known triggers.',
      'Seek immediate emergency care if breathing becomes labored or lips/nails look bluish.'
    ],
    symptomPatterns: [
      { label: 'Wheezing', regex: /\b(wheezing|wheeze)\b/i, weight: 3 },
      { label: 'Asthma / airway tightness', regex: /\b(asthma|inhaler|chest congestion|bronchitis)\b/i, weight: 3 },
      { label: 'Persistent cough', regex: /\b(chronic cough|persistent cough|coughing for weeks|phlegm|shortness of breath|breathless)\b/i, weight: 3 }
    ],
    minScore: 3
  },
  {
    id: 'cardiology',
    department: 'Cardiology',
    secondaryDepartments: ['General Medicine', 'Emergency Care'],
    urgency: 'soon',
    appointmentType: 'consultation',
    summary:
      'These symptoms may be associated with cardiovascular or blood-pressure-related conditions. Consider consulting a cardiologist or physician promptly—and seek Emergency Care immediately if chest pain or fainting occurs.',
    selfCareTips: [
      'Rest and avoid strenuous physical exertion until a clinician evaluates you.',
      'Note when symptoms occur, how long they last, and any blood pressure readings if available.',
      'If chest pain spreads to your arm, jaw, or back, or occurs with shortness of breath, go to Emergency Care immediately.'
    ],
    symptomPatterns: [
      { label: 'Palpitations / irregular heartbeat', regex: /\b(palpitations|racing heart|irregular heartbeat|rapid heartbeat|heart fluttering|skipped beat)\b/i, weight: 3 },
      { label: 'Blood pressure concern', regex: /\b(high blood pressure|hypertension|bp is high)\b/i, weight: 3 },
      { label: 'Chest discomfort', regex: /\b(chest discomfort|chest tightness|chest heaviness|angina)\b/i, weight: 3.5 },
      { label: 'Leg swelling / exertional dizziness', regex: /\b(swollen ankles|leg swelling|dizziness on exertion)\b/i, weight: 2 }
    ],
    minScore: 3
  },
  {
    id: 'neurology',
    department: 'Neurology',
    secondaryDepartments: ['General Medicine'],
    urgency: 'routine',
    appointmentType: 'consultation',
    summary:
      'These symptoms may be associated with common neurological conditions such as tension headaches, migraines, or nerve irritation. Consider consulting a neurologist or physician.',
    selfCareTips: [
      'Rest in a quiet, dimly lit room if light or noise worsens your headache.',
      'Stay hydrated and track triggers, frequency, and duration of episodes.',
      'Seek urgent medical care for a sudden "worst-ever" headache, confusion, weakness, or vision loss.'
    ],
    symptomPatterns: [
      { label: 'Headache / migraine', regex: /\b(headache|migraine|throbbing head)\b/i, weight: 3 },
      { label: 'Dizziness / vertigo', regex: /\b(dizzy|dizziness|vertigo|spinning|lightheaded)\b/i, weight: 2.5 },
      { label: 'Numbness / tingling', regex: /\b(numbness|tingling|pins and needles|nerve pain|tremor|seizure)\b/i, weight: 3 }
    ],
    minScore: 2.5
  },
  {
    id: 'orthopedics',
    department: 'Orthopedics',
    secondaryDepartments: ['General Medicine'],
    urgency: 'routine',
    appointmentType: 'consultation',
    summary:
      'These symptoms may be associated with musculoskeletal conditions such as a sprain, strain, joint inflammation, or back issue. Consider consulting an orthopedic specialist.',
    selfCareTips: [
      'Rest the affected area and avoid heavy lifting or high-impact movement.',
      'Apply a cold pack wrapped in a cloth for acute swelling or discomfort if appropriate.',
      'Seek prompt evaluation if you cannot bear weight or notice visible deformity.'
    ],
    symptomPatterns: [
      { label: 'Joint / bone pain', regex: /\b(joint pain|knee pain|shoulder pain|hip pain|ankle pain|wrist pain|elbow pain|arthritis|swollen joint)\b/i, weight: 3 },
      { label: 'Back / neck pain', regex: /\b(back pain|lower back|neck pain|spine|sciatica|stiff neck)\b/i, weight: 3 },
      { label: 'Injury / sprain / fracture', regex: /\b(sprain|strain|fracture|broken bone|sports injury|twisted ankle|muscle pain|muscle tear)\b/i, weight: 3 }
    ],
    minScore: 2.5
  },
  {
    id: 'gastroenterology',
    department: 'Gastroenterology',
    secondaryDepartments: ['General Medicine'],
    urgency: 'routine',
    appointmentType: 'consultation',
    summary:
      'These symptoms may be associated with common digestive conditions such as gastritis, acid reflux, or mild gastroenteritis. Consider consulting a physician or gastroenterologist.',
    selfCareTips: [
      'Sip water or oral rehydration fluids slowly to stay hydrated.',
      'Stick to bland, easy-to-digest foods and avoid spicy, fatty, or caffeinated items for now.',
      'Seek urgent care if you experience severe abdominal pain, persistent vomiting, or blood in stool.'
    ],
    symptomPatterns: [
      { label: 'Abdominal / stomach pain', regex: /\b(stomach pain|abdominal pain|stomach ache|belly pain|cramps)\b/i, weight: 3 },
      { label: 'Nausea / vomiting', regex: /\b(nausea|nauseous|vomiting|throwing up)\b/i, weight: 2.5 },
      { label: 'Diarrhea / constipation', regex: /\b(diarrhea|loose motion|constipation|bloating|indigestion|acid reflux|heartburn)\b/i, weight: 2.5 }
    ],
    minScore: 2.5
  },
  {
    id: 'dermatology',
    department: 'Dermatology',
    secondaryDepartments: ['General Medicine'],
    urgency: 'routine',
    appointmentType: 'consultation',
    summary:
      'These skin-related symptoms may be associated with common conditions such as allergic reactions, dermatitis, eczema, or skin infections. Consider consulting a dermatologist or physician.',
    selfCareTips: [
      'Avoid scratching the affected area and pause any newly introduced soaps, lotions, or cosmetics.',
      'Keep the skin clean and cool using gentle, fragrance-free products.',
      'Seek emergency care immediately if a rash appears with facial swelling or trouble breathing.'
    ],
    symptomPatterns: [
      { label: 'Rash / skin irritation', regex: /\b(rash|hives|itchy skin|itching|skin allergy|eczema|psoriasis|acne|red spots|blisters|skin infection)\b/i, weight: 3 }
    ],
    minScore: 3
  },
  {
    id: 'ophthalmology',
    department: 'Ophthalmology',
    secondaryDepartments: ['General Medicine'],
    urgency: 'soon',
    appointmentType: 'consultation',
    summary:
      'These eye symptoms may be associated with common ocular conditions such as conjunctivitis, eye strain, or irritation. Consider consulting an ophthalmologist.',
    selfCareTips: [
      'Avoid rubbing your eyes and remove contact lenses until evaluated.',
      'Wash your hands frequently to prevent spreading potential infection.',
      'Seek urgent care if you experience sudden vision loss or severe eye pain.'
    ],
    symptomPatterns: [
      { label: 'Eye symptoms', regex: /\b(eye pain|red eye|blurry vision|blurred vision|itchy eyes|watery eyes|pink eye|conjunctivitis|vision loss)\b/i, weight: 3 }
    ],
    minScore: 3
  }
];

const SPECIALTY_ALIASES = {
  'general medicine': ['general medicine', 'general physician', 'internal medicine', 'family medicine', 'primary care', 'general practice', 'physician'],
  ent: ['ent', 'otolaryngology', 'ear nose throat'],
  pulmonology: ['pulmonology', 'pulmonologist', 'respiratory', 'chest'],
  cardiology: ['cardiology', 'cardiologist', 'heart'],
  neurology: ['neurology', 'neurologist'],
  orthopedics: ['orthopedics', 'orthopaedics', 'orthopedic', 'bone', 'joint'],
  pediatrics: ['pediatrics', 'paediatrics', 'pediatrician', 'child'],
  gastroenterology: ['gastroenterology', 'gastroenterologist', 'gastro', 'digestive'],
  dermatology: ['dermatology', 'dermatologist', 'skin'],
  ophthalmology: ['ophthalmology', 'ophthalmologist', 'eye'],
  'emergency care': ['emergency care', 'emergency', 'trauma', 'critical care']
};

/**
 * Extract duration phrases such as "for 3 days", "since yesterday", "2 weeks".
 */
export function extractDuration(text) {
  const durationMatch = text.match(
    /\b(?:for\s+|since\s+|past\s+|last\s+)?(\d+\s+(?:minute|minutes|min|mins|hour|hours|hr|hrs|day|days|week|weeks|month|months)|yesterday|today|this morning|tonight)\b/i
  );
  return durationMatch ? durationMatch[0].trim() : null;
}

/**
 * Check if a doctor's specialization matches any of the target departments.
 */
export function matchDoctorSpecialization(doctorSpec, departments = []) {
  if (!doctorSpec) return false;
  const normalizedSpec = doctorSpec.toLowerCase().trim();

  return departments.some((dept) => {
    const normalizedDept = dept.toLowerCase().trim();
    if (normalizedSpec.includes(normalizedDept) || normalizedDept.includes(normalizedSpec)) {
      return true;
    }
    const aliases = SPECIALTY_ALIASES[normalizedDept] || [];
    return aliases.some((alias) => normalizedSpec.includes(alias));
  });
}

/**
 * Analyze free-text patient symptom description and return structured guidance.
 */
export function analyzeSymptomsLocally(rawInput = '') {
  const text = String(rawInput).trim();
  const duration = extractDuration(text);

  // Score every clinical profile
  const scoredProfiles = TRIAGE_PROFILES.map((profile) => {
    let score = 0;
    const matchedLabels = [];
    let primaryMatched = !profile.requirePrimaryMatch;

    profile.symptomPatterns.forEach((pattern, index) => {
      if (pattern.regex.test(text)) {
        score += pattern.weight;
        if (!pattern.isContextOnly) {
          matchedLabels.push(pattern.label);
        }
        if (profile.requirePrimaryMatch && index === 0) {
          primaryMatched = true;
        }
      }
    });

    if (!primaryMatched) {
      score = 0;
    }

    return {
      profile,
      score,
      matchedLabels
    };
  })
    .filter((item) => item.score >= item.profile.minScore)
    .sort((a, b) => b.score - a.score);

  // Collect all unique detected symptoms across matched patterns
  const allDetectedSymptoms = Array.from(
    new Set(scoredProfiles.flatMap((item) => item.matchedLabels))
  );

  // Check if duration >= 7 days or severity words increase urgency
  const hasHighSeverity = /\b(severe|intense|unbearable|worsening|high fever|103|104|105)\b/i.test(text);
  const longDurationMatch = text.match(/\b(\d+)\s*(weeks?|months?)\b/i);

  if (scoredProfiles.length === 0) {
    return {
      summary:
        'These symptoms may be associated with a variety of everyday or underlying health conditions. Consider consulting a physician for a thorough assessment and personalized advice.',
      recommendedDepartment: 'General Medicine',
      secondaryDepartments: ['Internal Medicine'],
      urgency: hasHighSeverity ? 'soon' : 'routine',
      detectedSymptoms: [],
      duration,
      selfCareTips: [
        'Keep note of when your symptoms started, how often they happen, and anything that eases or worsens them.',
        'Stay hydrated, get adequate rest, and avoid self-medicating without professional advice.',
        'Seek urgent medical care if you develop chest pain, difficulty breathing, confusion, or severe pain.'
      ],
      disclaimer:
        'This AI symptom assistant provides informational guidance only and is not a medical diagnosis. Always consult a qualified healthcare professional.',
      suggestedBooking: {
        specialty: 'General Medicine',
        type: 'consultation',
        reason: text.slice(0, 160),
        symptoms: []
      },
      source: 'clinical-triage-engine'
    };
  }

  const topMatch = scoredProfiles[0];
  const { profile } = topMatch;

  let urgency = profile.urgency;
  if (urgency === 'routine' && (hasHighSeverity || longDurationMatch)) {
    urgency = 'soon';
  }

  const secondaryDepartments = Array.from(
    new Set([
      ...profile.secondaryDepartments,
      ...scoredProfiles.slice(1, 3).map((m) => m.profile.department)
    ])
  ).filter((dept) => dept !== profile.department);

  const detectedSymptoms =
    allDetectedSymptoms.length > 0 ? allDetectedSymptoms : topMatch.matchedLabels;

  return {
    summary: profile.summary,
    recommendedDepartment: profile.department,
    secondaryDepartments,
    urgency,
    detectedSymptoms,
    duration,
    selfCareTips: profile.selfCareTips,
    disclaimer:
      'This AI symptom assistant provides informational guidance only and does not replace a professional medical diagnosis.',
    suggestedBooking: {
      specialty: profile.department,
      type: profile.appointmentType || 'consultation',
      reason: text.slice(0, 160),
      symptoms: detectedSymptoms
    },
    source: 'clinical-triage-engine'
  };
}
