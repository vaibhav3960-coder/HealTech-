// Clinical reference catalog and AI analysis/comparison engine for patient medical reports.

export const PARAMETER_CATALOG = [
  {
    key: 'hemoglobin',
    name: 'Hemoglobin',
    aliases: ['hemoglobin', 'haemoglobin', 'hb', 'hgb'],
    unit: 'g/dL',
    refMin: 12.0,
    refMax: 16.0,
    referenceLabel: '12–16 g/dL',
    whatItMeasures:
      'Hemoglobin is a protein in red blood cells that carries oxygen from your lungs to tissues throughout your body.',
    whyItMatters:
      'Lower-than-reference hemoglobin can reduce oxygen delivery and is commonly associated with fatigue or anemia, while elevated levels can occur with dehydration or other conditions.',
    questionsForDoctor: [
      'Could my hemoglobin level be related to iron, vitamin B12, or folate stores?',
      'Should I repeat a complete blood count (CBC) or check ferritin levels?',
      'Are dietary adjustments or supplements appropriate for me?'
    ]
  },
  {
    key: 'blood_glucose',
    name: 'Blood Glucose',
    aliases: ['blood glucose', 'fasting glucose', 'fasting blood sugar', 'blood sugar', 'glucose', 'fbs'],
    unit: 'mg/dL',
    refMin: 70,
    refMax: 99,
    referenceLabel: '70–99 mg/dL (fasting)',
    whatItMeasures:
      'Blood glucose measures the concentration of sugar (glucose) circulating in your bloodstream at the time of the test.',
    whyItMatters:
      'Values above the fasting reference range can point toward impaired glucose regulation or diabetes risk, while very low values can cause shakiness or dizziness.',
    questionsForDoctor: [
      'Was this test interpreted as a fasting or post-meal sample?',
      'Would an HbA1c test help give a 3-month average picture?',
      'What nutrition or activity habits would best support healthy blood sugar?'
    ]
  },
  {
    key: 'hba1c',
    name: 'HbA1c',
    aliases: ['hba1c', 'hb a1c', 'glycated hemoglobin', 'a1c'],
    unit: '%',
    refMin: 4.0,
    refMax: 5.6,
    referenceLabel: '4.0–5.6 %',
    whatItMeasures:
      'HbA1c reflects your average blood sugar levels over roughly the past 2 to 3 months.',
    whyItMatters:
      'Higher HbA1c indicates sustained elevated blood sugar over time, helping clinicians assess prediabetes or diabetes management.',
    questionsForDoctor: [
      'What is my target HbA1c range given my health history?',
      'How frequently should I recheck my HbA1c?'
    ]
  },
  {
    key: 'cholesterol',
    name: 'Total Cholesterol',
    aliases: ['total cholesterol', 'cholesterol total', 'cholesterol'],
    unit: 'mg/dL',
    refMin: 0,
    refMax: 200,
    referenceLabel: '< 200 mg/dL',
    whatItMeasures:
      'Total cholesterol measures the overall amount of cholesterol in your blood, combining HDL, LDL, and part of triglycerides.',
    whyItMatters:
      'Elevated cholesterol over time can contribute to plaque buildup in blood vessels, though your full lipid profile provides better context.',
    questionsForDoctor: [
      'How do my LDL, HDL, and triglyceride ratios look alongside total cholesterol?',
      'What lifestyle or follow-up testing timeline do you recommend?'
    ]
  },
  {
    key: 'ldl',
    name: 'LDL Cholesterol',
    aliases: ['ldl cholesterol', 'ldl-c', 'ldl'],
    unit: 'mg/dL',
    refMin: 0,
    refMax: 100,
    referenceLabel: '< 100 mg/dL',
    whatItMeasures:
      'LDL (low-density lipoprotein) carries cholesterol to tissues and is often tracked closely for cardiovascular risk.',
    whyItMatters:
      'Persistently elevated LDL cholesterol can increase long-term cardiovascular risk.',
    questionsForDoctor: [
      'What is my ideal LDL target based on my overall cardiovascular profile?',
      'Are dietary changes enough or should we discuss other options?'
    ]
  },
  {
    key: 'hdl',
    name: 'HDL Cholesterol',
    aliases: ['hdl cholesterol', 'hdl-c', 'hdl'],
    unit: 'mg/dL',
    refMin: 40,
    refMax: 80,
    referenceLabel: '40–80 mg/dL',
    whatItMeasures:
      'HDL (high-density lipoprotein) helps clear excess cholesterol from the bloodstream back to the liver.',
    whyItMatters:
      'Low HDL levels may reduce this protective clearing effect.',
    questionsForDoctor: [
      'How can I naturally support healthy HDL levels?'
    ]
  },
  {
    key: 'triglycerides',
    name: 'Triglycerides',
    aliases: ['triglycerides', 'triglyceride', 'tg'],
    unit: 'mg/dL',
    refMin: 0,
    refMax: 150,
    referenceLabel: '< 150 mg/dL',
    whatItMeasures:
      'Triglycerides are a type of blood fat used for energy storage.',
    whyItMatters:
      'Elevated triglycerides can be influenced by diet, alcohol, blood sugar, or metabolic factors.',
    questionsForDoctor: [
      'Could fasting status or recent meals have affected this triglyceride reading?'
    ]
  },
  {
    key: 'vitamin_d',
    name: 'Vitamin D',
    aliases: ['vitamin d', '25-oh vitamin d', '25 hydroxy vitamin d', 'vit d'],
    unit: 'ng/mL',
    refMin: 30,
    refMax: 100,
    referenceLabel: '30–100 ng/mL',
    whatItMeasures:
      'Vitamin D (25-hydroxyvitamin D) measures your body’s vitamin D reserves, important for bone health, calcium absorption, and immune function.',
    whyItMatters:
      'Low vitamin D is very common and can contribute to bone weakness, muscle aches, or fatigue over time.',
    questionsForDoctor: [
      'What vitamin D dosage and duration would safely restore my levels?',
      'When should I retest my vitamin D level?'
    ]
  },
  {
    key: 'vitamin_b12',
    name: 'Vitamin B12',
    aliases: ['vitamin b12', 'vit b12', 'b12', 'cobalamin'],
    unit: 'pg/mL',
    refMin: 200,
    refMax: 900,
    referenceLabel: '200–900 pg/mL',
    whatItMeasures:
      'Vitamin B12 is essential for nerve function, DNA synthesis, and red blood cell production.',
    whyItMatters:
      'Low B12 can lead to tiredness, numbness/tingling, or anemia.',
    questionsForDoctor: [
      'Could low vitamin B12 be contributing to any fatigue or nerve symptoms?'
    ]
  },
  {
    key: 'tsh',
    name: 'Thyroid (TSH)',
    aliases: ['thyroid stimulating hormone', 'tsh', 'thyroid levels', 'thyroid'],
    unit: 'mIU/L',
    refMin: 0.4,
    refMax: 4.0,
    referenceLabel: '0.4–4.0 mIU/L',
    whatItMeasures:
      'TSH (Thyroid Stimulating Hormone) regulates how actively your thyroid gland produces thyroid hormones that control metabolism.',
    whyItMatters:
      'TSH above range can suggest an underactive thyroid (hypothyroidism), while TSH below range can suggest an overactive thyroid.',
    questionsForDoctor: [
      'Should we also check Free T3 and Free T4 alongside TSH?',
      'Do my symptoms match this thyroid result?'
    ]
  },
  {
    key: 'wbc',
    name: 'WBC Count',
    aliases: ['white blood cell', 'wbc count', 'wbc', 'total leukocyte count', 'tlc'],
    unit: '/µL',
    refMin: 4000,
    refMax: 11000,
    referenceLabel: '4,000–11,000 /µL',
    whatItMeasures:
      'White blood cells (WBCs) are immune cells that help defend your body against infections and inflammation.',
    whyItMatters:
      'Elevated WBCs often accompany infection or inflammation, while low WBCs can reflect viral suppression or medication effects.',
    questionsForDoctor: [
      'Do any differential counts (neutrophils, lymphocytes) explain this WBC result?'
    ]
  },
  {
    key: 'platelets',
    name: 'Platelet Count',
    aliases: ['platelet count', 'platelets', 'plt'],
    unit: '/µL',
    refMin: 150000,
    refMax: 450000,
    referenceLabel: '150,000–450,000 /µL',
    whatItMeasures:
      'Platelets are cell fragments that help your blood clot and stop bleeding.',
    whyItMatters:
      'Low platelets can increase bruising/bleeding tendency, whereas very high counts can be reactive to inflammation or iron deficiency.',
    questionsForDoctor: [
      'Should this platelet count be rechecked or evaluated with a blood smear?'
    ]
  },
  {
    key: 'creatinine',
    name: 'Creatinine',
    aliases: ['serum creatinine', 'creatinine'],
    unit: 'mg/dL',
    refMin: 0.6,
    refMax: 1.3,
    referenceLabel: '0.6–1.3 mg/dL',
    whatItMeasures:
      'Creatinine is a waste product filtered by the kidneys and helps evaluate kidney filtration health.',
    whyItMatters:
      'Elevated creatinine can be influenced by hydration, muscle mass, medications, or kidney function.',
    questionsForDoctor: [
      'How does my estimated GFR (eGFR) look alongside this creatinine level?'
    ]
  }
];

function findCatalogEntry(nameOrKey = '') {
  const normalized = nameOrKey.toLowerCase().trim();
  return PARAMETER_CATALOG.find(
    (entry) =>
      entry.key === normalized ||
      entry.name.toLowerCase() === normalized ||
      entry.aliases.some((alias) => normalized.includes(alias))
  );
}

/**
 * Parse printed reference range from a text line (e.g., "12.0 - 16.0", "70–99", "< 200").
 */
function parseRangeFromLine(line, value) {
  // Match range like "12.0 - 16.0" or "70–99"
  const rangeRegex = /(\d+(?:\.\d+)?)\s*[-–—to]+\s*(\d+(?:\.\d+)?)/gi;
  let m;
  while ((m = rangeRegex.exec(line)) !== null) {
    const min = parseFloat(m[1]);
    const max = parseFloat(m[2]);
    if (!Number.isNaN(min) && !Number.isNaN(max) && max > min && min !== value) {
      return { refMin: min, refMax: max, referenceRange: `${min}–${max}` };
    }
  }

  // Match upper-bound like "< 200"
  const ltMatch = line.match(/<\s*(\d+(?:\.\d+)?)/);
  if (ltMatch) {
    const max = parseFloat(ltMatch[1]);
    if (!Number.isNaN(max) && max !== value) {
      return { refMin: 0, refMax: max, referenceRange: `< ${max}` };
    }
  }

  return null;
}

/**
 * Extract structured clinical parameters from plain report text.
 */
export function extractParametersFromText(rawText = '') {
  if (!rawText || typeof rawText !== 'string') return [];

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const foundByKey = new Map();

  for (const line of lines) {
    for (const entry of PARAMETER_CATALOG) {
      if (foundByKey.has(entry.key)) continue;

      const sortedAliases = [...entry.aliases].sort((a, b) => b.length - a.length);
      for (const alias of sortedAliases) {
        const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${escaped}\\b[^0-9\\n]{0,25}?(\\d+(?:\\.\\d+)?)`, 'i');
        const match = line.match(regex);
        if (match) {
          const numericVal = parseFloat(match[1]);
          if (Number.isNaN(numericVal)) continue;

          // Avoid matching numbers like "B12" or "25" in "25-OH"
          if (entry.key === 'vitamin_b12' && numericVal === 12) continue;

          const parsedRange = parseRangeFromLine(line.slice(match.index), numericVal);
          const refMin = parsedRange?.refMin ?? entry.refMin;
          const refMax = parsedRange?.refMax ?? entry.refMax;
          const referenceRange = parsedRange?.referenceRange
            ? `${parsedRange.referenceRange} ${entry.unit}`.trim()
            : entry.referenceLabel;

          foundByKey.set(entry.key, evaluateParameter({
            key: entry.key,
            name: entry.name,
            value: numericVal,
            unit: entry.unit,
            referenceRange,
            refMin,
            refMax
          }));
          break;
        }
      }
    }
  }

  return Array.from(foundByKey.values());
}

/**
 * Evaluate a single parameter against its reference range.
 */
export function evaluateParameter(param) {
  const catalog = findCatalogEntry(param.key || param.name);
  const value = Number(param.value);
  const refMin = param.refMin !== null && param.refMin !== undefined && param.refMin !== ''
    ? Number(param.refMin)
    : (catalog?.refMin ?? null);
  const refMax = param.refMax !== null && param.refMax !== undefined && param.refMax !== ''
    ? Number(param.refMax)
    : (catalog?.refMax ?? null);

  let status = 'Normal';
  let note = 'Within reference range';

  if (refMin !== null && value < refMin) {
    status = 'Low';
    note = 'Below reference range';
  } else if (refMax !== null && value > refMax) {
    status = 'High';
    note = 'Above reference range';
  }

  return {
    key: catalog?.key || param.key || param.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    name: catalog?.name || param.name,
    value,
    unit: param.unit || catalog?.unit || '',
    referenceRange: param.referenceRange || catalog?.referenceLabel || (refMin !== null && refMax !== null ? `${refMin}–${refMax}` : ''),
    refMin,
    refMax,
    status,
    note
  };
}

/**
 * Generate full AI-style medical report analysis (explanations + educational insights).
 */
export function buildReportAnalysis(rawParameters = [], aiHints = null) {
  const evaluated = rawParameters
    .filter((p) => p && p.name && p.value !== '' && !Number.isNaN(Number(p.value)))
    .map(evaluateParameter);

  if (evaluated.length === 0) {
    return {
      parameters: [],
      analysis: {
        analyzedAt: new Date(),
        summary:
          'We stored your report, but no numeric lab values were automatically recognized from this file format. You can enter or confirm key lab parameters below to generate a detailed AI breakdown.',
        explanations: [
          'Scanned image files (JPG/PNG) or image-only PDFs may not contain selectable text.',
          'Add your lab numbers in the parameter editor to compare them against clinical reference ranges.'
        ],
        insights: [],
        disclaimer:
          'Illustrative informational analysis only — not a real medical assessment. Always consult a qualified healthcare professional.',
        source: aiHints?.source || 'clinical-reference-engine'
      }
    };
  }

  const abnormal = evaluated.filter((p) => p.status !== 'Normal');
  const normal = evaluated.filter((p) => p.status === 'Normal');

  const explanations = [];
  for (const p of evaluated) {
    if (p.status === 'Low') {
      explanations.push(
        `${p.name} (${p.value} ${p.unit}) is below the reference range (${p.referenceRange}).`
      );
    } else if (p.status === 'High') {
      explanations.push(
        `${p.name} (${p.value} ${p.unit}) is above the reference range (${p.referenceRange}).`
      );
    } else {
      explanations.push(
        `${p.name} (${p.value} ${p.unit}) is within the reference range (${p.referenceRange}).`
      );
    }
  }

  if (abnormal.length > 0) {
    const names = abnormal.map((a) => a.name.toLowerCase()).join(', ');
    explanations.push(
      `Discuss the ${names} ${abnormal.length === 1 ? 'result' : 'results'} with a healthcare professional, who can interpret ${abnormal.length === 1 ? 'it' : 'them'} in context of your symptoms and history.`
    );
  } else {
    explanations.push(
      'All identified parameters fall within their reference ranges. Share this report with your physician during your routine checkup.'
    );
  }

  const summary =
    aiHints?.summary ||
    (abnormal.length > 0
      ? `Analyzed ${evaluated.length} lab parameters: ${abnormal.length} outside reference range (${abnormal.map((a) => a.name).join(', ')}) and ${normal.length} within range.`
      : `Analyzed ${evaluated.length} lab parameters: all evaluated markers are within standard reference ranges.`);

  const insights = evaluated.map((p) => {
    const catalog = findCatalogEntry(p.key || p.name);
    return {
      parameter: p.name,
      status: p.status,
      whatItMeasures:
        catalog?.whatItMeasures ||
        `${p.name} is a clinical laboratory measurement tracked to evaluate your overall health status.`,
      whyItMatters:
        catalog?.whyItMatters ||
        'Values outside the reference range can reflect temporary factors or underlying health changes that warrant clinical context.',
      questionsForDoctor: catalog?.questionsForDoctor || [
        `What does my ${p.name} value mean alongside my symptoms and medical history?`,
        `Should I repeat ${p.name} testing in a follow-up visit?`
      ]
    };
  });

  return {
    parameters: evaluated,
    analysis: {
      analyzedAt: new Date(),
      summary,
      explanations: Array.isArray(aiHints?.explanations) && aiHints.explanations.length > 0
        ? aiHints.explanations
        : explanations,
      insights,
      disclaimer:
        'Illustrative informational analysis only — not a real medical assessment. Discuss results with a qualified healthcare professional.',
      source: aiHints?.source || 'clinical-reference-engine'
    }
  };
}

/**
 * Compare multiple reports chronologically to identify trends, persistent abnormalities,
 * current vs previous deltas, and chart-ready series.
 */
export function compareHistoricalReports(reports = []) {
  const sorted = [...reports]
    .filter((r) => Array.isArray(r.extractedParameters) && r.extractedParameters.length > 0)
    .sort((a, b) => new Date(a.reportDate) - new Date(b.reportDate));

  if (sorted.length === 0) {
    return {
      reportCount: 0,
      timeline: [],
      comparisons: [],
      persistentAbnormals: [],
      summaryHighlights: []
    };
  }

  const timeline = sorted.map((r) => ({
    reportId: String(r._id),
    title: r.title,
    reportDate: r.reportDate,
    label: new Date(r.reportDate).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
      day: 'numeric'
    }),
    shortLabel: new Date(r.reportDate).toLocaleDateString('en-US', {
      month: 'short',
      year: '2-digit'
    })
  }));

  const paramMap = new Map();

  sorted.forEach((report, idx) => {
    for (const rawParam of report.extractedParameters) {
      const p = evaluateParameter(rawParam);
      if (!paramMap.has(p.key)) {
        paramMap.set(p.key, {
          key: p.key,
          name: p.name,
          unit: p.unit,
          referenceRange: p.referenceRange,
          refMin: p.refMin,
          refMax: p.refMax,
          points: Array(sorted.length).fill(null)
        });
      }
      paramMap.get(p.key).points[idx] = {
        value: p.value,
        status: p.status,
        reportDate: report.reportDate,
        label: timeline[idx].shortLabel
      };
    }
  });

  const comparisons = [];
  const persistentAbnormals = [];
  const summaryHighlights = [];

  for (const series of paramMap.values()) {
    const validPoints = series.points
      .map((pt, idx) => (pt ? { ...pt, index: idx } : null))
      .filter(Boolean);

    if (validPoints.length === 0) continue;

    const first = validPoints[0];
    const latest = validPoints[validPoints.length - 1];
    const previous = validPoints.length >= 2 ? validPoints[validPoints.length - 2] : null;

    const deltaFromPrevious = previous ? Number((latest.value - previous.value).toFixed(2)) : null;
    const pctFromPrevious =
      previous && previous.value !== 0
        ? Number((((latest.value - previous.value) / previous.value) * 100).toFixed(1))
        : null;

    const netDelta = validPoints.length >= 2 ? Number((latest.value - first.value).toFixed(2)) : 0;

    let trend = 'Single Reading';
    if (validPoints.length >= 2) {
      if (Math.abs(netDelta) < 0.01) trend = 'Stable';
      else if (netDelta > 0) trend = 'Increasing';
      else trend = 'Decreasing';
    }

    const abnormalCount = validPoints.filter((pt) => pt.status !== 'Normal').length;
    const isPersistentAbnormal = abnormalCount >= 2 && latest.status !== 'Normal';

    if (isPersistentAbnormal) {
      persistentAbnormals.push({
        key: series.key,
        name: series.name,
        unit: series.unit,
        latestValue: latest.value,
        latestStatus: latest.status,
        referenceRange: series.referenceRange,
        abnormalCount,
        totalReadings: validPoints.length
      });
    }

    if (validPoints.length >= 2) {
      const directionWord =
        trend === 'Increasing' ? 'increased' : trend === 'Decreasing' ? 'decreased' : 'remained stable';
      const statusContext =
        latest.status === 'Normal'
          ? 'and is now within the reference range'
          : `and remains ${latest.status === 'Low' ? 'below' : 'above'} the reference range (${series.referenceRange})`;

      summaryHighlights.push(
        `${series.name} ${directionWord} from ${first.value} to ${latest.value} ${series.unit} across ${validPoints.length} reports, ${statusContext}.`
      );
    }

    comparisons.push({
      key: series.key,
      name: series.name,
      unit: series.unit,
      referenceRange: series.referenceRange,
      refMin: series.refMin,
      refMax: series.refMax,
      values: series.points,
      firstValue: first.value,
      previousValue: previous?.value ?? null,
      latestValue: latest.value,
      latestStatus: latest.status,
      deltaFromPrevious,
      pctFromPrevious,
      netDelta,
      trend,
      isPersistentAbnormal
    });
  }

  return {
    reportCount: sorted.length,
    timeline,
    comparisons,
    persistentAbnormals,
    summaryHighlights
  };
}
