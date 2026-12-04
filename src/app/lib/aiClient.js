/**
 * Unified AI client supporting Google Gemini (text + PDF/image multimodal),
 * Groq, OpenAI, and local Ollama, with automatic cross-provider fallback.
 */

function parseJsonResponse(raw = '') {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function tryGemini({ prompt, systemPrompt, fileBuffer, mimeType, temperature, timeoutMs }) {
  if (!process.env.GEMINI_API_KEY) return null;

  const models = process.env.GEMINI_MODEL
    ? [process.env.GEMINI_MODEL]
    : ['gemini-3.5-flash', 'gemini-3.5-flash-lite'];

  const parts = [{ text: prompt }];
  if (
    fileBuffer &&
    mimeType &&
    (mimeType.startsWith('image/') || mimeType === 'application/pdf')
  ) {
    parts.push({
      inlineData: {
        mimeType,
        data: fileBuffer.toString('base64')
      }
    });
  }

  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ parts }],
            generationConfig: {
              temperature,
              responseMimeType: 'application/json'
            }
          }),
          signal: AbortSignal.timeout(timeoutMs)
        }
      );

      if (!res.ok) {
        console.warn(`Gemini (${model}) non-OK:`, res.status);
        continue;
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = parseJsonResponse(text);
      if (parsed) {
        return { data: parsed, provider: `gemini (${model})` };
      }
    } catch (err) {
      console.warn(`Gemini (${model}) error:`, err.message);
    }
  }
  return null;
}

async function tryGroq({ prompt, systemPrompt, temperature, timeoutMs }) {
  if (!process.env.GROQ_API_KEY) return null;

  const models = process.env.GROQ_MODEL
    ? [process.env.GROQ_MODEL]
    : ['qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];

  for (const model of models) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model,
          temperature,
          max_tokens: 1200,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ]
        }),
        signal: AbortSignal.timeout(timeoutMs)
      });

      if (!res.ok) {
        console.warn(`Groq (${model}) non-OK:`, res.status);
        continue;
      }

      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      const parsed = parseJsonResponse(text);
      if (parsed) {
        return { data: parsed, provider: `groq (${model})` };
      }
    } catch (err) {
      console.warn(`Groq (${model}) error:`, err.message);
    }
  }
  return null;
}

async function tryOpenAI({ prompt, systemPrompt, fileBuffer, mimeType, temperature, timeoutMs }) {
  if (!process.env.OPENAI_API_KEY) return null;
  try {
    const baseUrl = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const userContent = [{ type: 'text', text: prompt }];

    if (fileBuffer && mimeType && mimeType.startsWith('image/')) {
      userContent.push({
        type: 'image_url',
        image_url: { url: `data:${mimeType};base64,${fileBuffer.toString('base64')}` }
      });
    }

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model,
        temperature,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userContent }
        ]
      }),
      signal: AbortSignal.timeout(timeoutMs)
    });

    if (res.ok) {
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      const parsed = parseJsonResponse(text);
      if (parsed) {
        return { data: parsed, provider: `openai (${model})` };
      }
    }
  } catch (err) {
    console.warn('OpenAI error:', err.message);
  }
  return null;
}

async function tryOllama({ prompt, systemPrompt, timeoutMs }) {
  if (!process.env.OLLAMA_BASE_URL && !process.env.OLLAMA_MODEL) return null;
  try {
    const baseUrl = (process.env.OLLAMA_BASE_URL || 'http://localhost:11434').replace(/\/$/, '');
    const model = process.env.OLLAMA_MODEL || 'llama3.2';
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        format: 'json',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ]
      }),
      signal: AbortSignal.timeout(timeoutMs)
    });

    if (res.ok) {
      const data = await res.json();
      const parsed = parseJsonResponse(data?.message?.content);
      if (parsed) {
        return { data: parsed, provider: `ollama (${model})` };
      }
    }
  } catch (err) {
    console.warn('Ollama error:', err.message);
  }
  return null;
}

export async function generateAIJson({
  prompt,
  systemPrompt = 'You are a helpful, cautious clinical assistant. Return ONLY valid JSON.',
  fileBuffer = null,
  mimeType = null,
  temperature = 0.2,
  timeoutMs = 12000
}) {
  const args = { prompt, systemPrompt, fileBuffer, mimeType, temperature, timeoutMs };

  // Multimodal files (PDF / JPG / PNG) try Gemini Vision first, then OpenAI Vision, then Groq text fallback
  if (fileBuffer && mimeType) {
    return (
      (await tryGemini(args)) ||
      (await tryOpenAI(args)) ||
      (await tryGroq(args)) ||
      (await tryOllama(args)) ||
      null
    );
  }

  // Text tasks try Gemini primary -> Groq fallback -> OpenAI -> Ollama
  return (
    (await tryGemini(args)) ||
    (await tryGroq(args)) ||
    (await tryOpenAI(args)) ||
    (await tryOllama(args)) ||
    null
  );
}
