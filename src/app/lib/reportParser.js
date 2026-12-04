import zlib from 'zlib';
import { generateAIJson } from '@/app/lib/aiClient';

/**
 * Unescape PDF string literal escape sequences.
 */
function unescapePdfString(str) {
  return str
    .replace(/\\([()\\])/g, '$1')
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)));
}

/**
 * Extract text tokens from a decoded PDF content stream.
 */
function extractTextFromPdfStream(streamText) {
  const chunks = [];

  // Handle TJ arrays like [(Hemoglobin) -20 (11.5)] TJ
  const tjArrayRegex = /\[((?:[^\[\]]|\([^)]*\))*)\]\s*TJ/g;
  let arrMatch;
  while ((arrMatch = tjArrayRegex.exec(streamText)) !== null) {
    const inner = arrMatch[1];
    const partRegex = /\(((?:\\.|[^\\()])*)\)/g;
    let part;
    const lineParts = [];
    while ((part = partRegex.exec(inner)) !== null) {
      lineParts.push(unescapePdfString(part[1]));
    }
    if (lineParts.length > 0) {
      chunks.push(lineParts.join(''));
    }
  }

  // Handle simple (text) Tj or ' operators
  const tjSingleRegex = /\(((?:\\.|[^\\()])*)\)\s*(?:Tj|'|")/g;
  let singleMatch;
  while ((singleMatch = tjSingleRegex.exec(streamText)) !== null) {
    const decoded = unescapePdfString(singleMatch[1]).trim();
    if (decoded) {
      chunks.push(decoded);
    }
  }

  return chunks.join('\n');
}

/**
 * Pure-Node PDF text extractor supporting uncompressed & FlateDecode PDF streams.
 */
export function extractTextFromPdfBuffer(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer)) return '';

  const latin1 = buffer.toString('latin1');
  const extractedSections = [];

  // Scan all PDF streams and decompress FlateDecode streams when applicable
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\n?endstream/g;
  let match;
  while ((match = streamRegex.exec(latin1)) !== null) {
    const rawStream = match[1];
    const streamBuf = Buffer.from(rawStream, 'latin1');

    let decodedText = '';
    try {
      decodedText = zlib.inflateSync(streamBuf).toString('latin1');
    } catch {
      try {
        decodedText = zlib.inflateRawSync(streamBuf).toString('latin1');
      } catch {
        decodedText = rawStream;
      }
    }

    if (decodedText.includes('Tj') || decodedText.includes('TJ')) {
      const text = extractTextFromPdfStream(decodedText);
      if (text.trim()) {
        extractedSections.push(text);
      }
    }
  }

  // Fallback: also capture any top-level Tj/TJ text operators outside matched streams
  if (extractedSections.length === 0) {
    const fallback = extractTextFromPdfStream(latin1);
    if (fallback.trim()) {
      extractedSections.push(fallback);
    }
  }

  const combined = extractedSections.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  if (combined) return combined;

  // Last-resort ASCII text scan for simple plain-text PDFs
  const asciiMatches = buffer
    .toString('utf8')
    .match(/[A-Za-z][A-Za-z0-9\s:.,/%()-]{5,}/g);
  return asciiMatches ? asciiMatches.slice(0, 120).join('\n') : '';
}

/**
 * Optional Vision/LLM extraction for uploaded report images (JPG/PNG) or PDFs when an AI key is set.
 */
export async function extractReportWithAI({ buffer, mimeType, rawText }) {
  const prompt = `Extract clinical lab test parameters from this medical report.
Return ONLY valid JSON with shape:
{
  "parameters": [
    {
      "name": "Parameter display name (e.g. Hemoglobin)",
      "value": 11.5,
      "unit": "g/dL",
      "referenceRange": "12-16 g/dL",
      "refMin": 12,
      "refMax": 16
    }
  ],
  "summary": "Brief plain-language summary without diagnosing",
  "explanations": ["Bullet explanation 1", "Bullet explanation 2"]
}${rawText ? `\n\nExtracted report text:\n${rawText}` : ''}`;

  const result = await generateAIJson({
    prompt,
    systemPrompt:
      'You are a careful medical lab report interpreter. Extract accurate numeric parameters and give non-diagnostic explanations in valid JSON.',
    fileBuffer: buffer,
    mimeType,
    temperature: 0.1,
    timeoutMs: 14000
  });

  if (result?.data) {
    return { ...result.data, source: result.provider };
  }
  return null;
}
