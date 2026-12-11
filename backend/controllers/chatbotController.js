const { GoogleGenerativeAI } = require('@google/generative-ai');
const Movie = require('../models/Movie');
const { PLANS } = require('../config/plans');

const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';
const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY = 20;

let genAI;
const getClient = () => {
  if (!process.env.GEMINI_API_KEY) return null;
  genAI ??= new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI;
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function sendWithRetry(chat, message, retries = 1) {
  for (let attempt = 0; ; attempt++) {
    try {
      const result = await chat.sendMessage(message);
      return result.response.text();
    } catch (err) {
      if (err.status === 429 && attempt < retries) {
        await delay(5000);
        continue;
      }
      throw err;
    }
  }
}

// Gemini requires alternating user/model turns that start with "user"
const sanitizeHistory = (history) => {
  if (!Array.isArray(history)) return [];
  const turns = history
    .filter((m) => m && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim())
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, parts: [{ text: m.text.slice(0, 2000) }] }));
  while (turns.length && turns[0].role !== 'user') turns.shift();
  return turns;
};

exports.chat = async (req, res) => {
  const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
  if (!message) return res.status(400).json({ message: 'Message is required' });
  if (message.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({ message: `Message must be under ${MAX_MESSAGE_LENGTH} characters` });
  }

  const client = getClient();
  if (!client) return res.status(503).json({ message: 'AI assistant is not configured' });

  const movies = await Movie.find()
    .populate('category', 'name')
    .select('title language category summary ibm_rating type')
    .limit(100)
    .lean();

  const movieList = movies
    .map((m) => `- ${m.title} (${m.type || 'movie'}, ${m.language}, ${m.category?.name || 'General'}, rating ${m.ibm_rating || 'n/a'}/10): ${(m.summary || '').slice(0, 80)}`)
    .join('\n');

  const planText = Object.values(PLANS).map((p) => `${p.name} ($${(p.amount / 100).toFixed(2)}/month)`).join(', ');

  const systemInstruction = `You are the Movie Hub AI Assistant for a movie streaming platform.

KNOWLEDGE BASE (only use this information):
1. Titles available on Movie Hub:
${movieList || '- (no titles yet)'}

2. Platform info:
- Subscription plans: ${planText}.
- Streaming only, no downloads. Cancel anytime from the profile page.
- Payments are processed securely by Stripe.

RULES:
- Only recommend or discuss titles from the list above. If asked about a title that is not listed, say it is not currently available and suggest up to two similar titles from the list.
- Politely decline questions unrelated to movies or this platform.
- If asked who you are, say you are the Movie Hub AI Assistant.
- Keep answers under 4 sentences, friendly and professional.
- Reply in the same language the user writes in (e.g. English or Sinhala).`;

  try {
    const model = client.getGenerativeModel({ model: MODEL, systemInstruction });
    const chat = model.startChat({ history: sanitizeHistory(req.body.history) });
    const reply = await sendWithRetry(chat, message);
    res.json({ reply });
  } catch (err) {
    console.error('Chatbot error:', err.status, err.message);
    if (err.status === 429) {
      return res.status(429).json({ message: 'The AI is busy right now. Please try again in a minute.' });
    }
    res.status(502).json({ message: 'The AI service is temporarily unavailable.' });
  }
};
