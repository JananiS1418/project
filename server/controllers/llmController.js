import OpenAI from 'openai';

const MIN_LENGTH = 50;
const MAX_LENGTH = Number(process.env.LLM_MAX_TEXT_LENGTH) || 12000;

async function summarizeWithGemini(text) {
  const { GoogleGenAI } = await import('@google/genai');
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return { summary: null, model: null };
  const ai = new GoogleGenAI({ apiKey });
  const model = 'gemini-2.0-flash';
  const response = await ai.models.generateContent({
    model,
    contents: `Summarize the following text in 3-6 bullet points or a short paragraph (max ~120 words). Be concise and factual.\n\n${text}`,
  });
  const summary = response?.text?.trim() || '';
  return { summary, model };
}

/** Groq: free tier, OpenAI-compatible API. Get key at https://console.groq.com */
async function summarizeWithGroq(text) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return { summary: null, model: null };
  const client = new OpenAI({ apiKey, baseURL: 'https://api.groq.com/openai/v1' });
  const model = 'llama-3.1-8b-instant';
  const completion = await client.chat.completions.create({
    model,
    messages: [
      {
        role: 'system',
        content:
          'Summarize the user\'s text in 3-6 bullet points or a short paragraph (max ~120 words). Be concise and factual.',
      },
      { role: 'user', content: text },
    ],
    max_tokens: 256,
    temperature: 0.3,
  });
  const summary = completion.choices?.[0]?.message?.content?.trim() || '';
  return { summary, model };
}

async function summarizeWithOpenAI(text) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return { summary: null, model: null };
  const openai = new OpenAI({ apiKey });
  const MODEL = 'gpt-4o-mini';
  const completion = await openai.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: 'system',
        content:
          'Summarize the user\'s text in 3-6 bullet points or a short paragraph (max ~120 words). Be concise and factual.',
      },
      { role: 'user', content: text },
    ],
    max_tokens: 256,
    temperature: 0.3,
  });
  const summary = completion.choices?.[0]?.message?.content?.trim() || '';
  return { summary, model: MODEL };
}

export async function summarize(req, res) {
  try {
    let { text } = req.body;
    if (text === undefined || text === null) {
      return res.status(400).json({ error: 'text is required' });
    }
    text = typeof text === 'string' ? text.trim() : '';
    if (text.length === 0) {
      return res.status(400).json({ error: 'text cannot be empty' });
    }
    if (text.length < MIN_LENGTH) {
      return res.status(400).json({
        error: `text is too short (minimum ${MIN_LENGTH} characters)`,
      });
    }
    if (text.length > MAX_LENGTH) {
      return res.status(413).json({
        error: `text exceeds maximum length (${MAX_LENGTH} characters)`,
      });
    }

    // Try in order: Gemini (free) → Groq (free) → OpenAI (paid)
    const geminiKey = process.env.GEMINI_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;
    if (!geminiKey && !groqKey && !openaiKey) {
      return res.status(503).json({
        error: 'Summarization not configured. Set GEMINI_API_KEY (free: https://aistudio.google.com/apikey) or GROQ_API_KEY (free: https://console.groq.com) or OPENAI_API_KEY in .env',
      });
    }

    let result = null;
    const providers = [
      { name: 'Gemini', fn: summarizeWithGemini, key: geminiKey },
      { name: 'Groq', fn: summarizeWithGroq, key: groqKey },
      { name: 'OpenAI', fn: summarizeWithOpenAI, key: openaiKey },
    ];

    for (const { name, fn, key } of providers) {
      if (!key) continue;
      try {
        result = await fn(text);
        if (result?.summary) break;
      } catch (err) {
        if (err.status === 429) {
          console.warn(`${name} rate limited, trying next provider...`);
          continue;
        }
        if (err.code === 'invalid_api_key' || err.status === 401) {
          return res.status(502).json({ error: 'LLM service authentication failed' });
        }
        console.warn(`${name} error:`, err.message);
      }
    }

    if (!result?.summary) {
      return res.status(429).json({
        error: 'Rate limit exceeded on all providers. Wait a minute and try again, or add GROQ_API_KEY (free at https://console.groq.com) to .env for an extra free option.',
      });
    }

    res.json({ summary: result.summary, model: result.model });
  } catch (err) {
    console.error('LLM summarize error:', err.message);
    res.status(500).json({ error: err.message || 'Summarization failed' });
  }
}
