const safeFetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const CATEGORY_SET = [
  'Food', 'Transportation', 'Shopping', 'Utilities', 'Entertainment', 'Health',
  'Education', 'Travel', 'Rent', 'Bills', 'Groceries', 'Income', 'Other'
];

function fallbackCategorize(title) {
  const t = (title || '').toLowerCase();
  if (/uber|ola|lyft|taxi|bus|train|metro|fuel|gas|petrol/.test(t)) return 'Transportation';
  if (/rent|lease/.test(t)) return 'Rent';
  if (/electric|power|water|sewer|internet|wifi|broadband|utility|utilities|bill/.test(t)) return 'Utilities';
  if (/grocery|supermarket|walmart|tesco|carrefour|spar|big bazaar|aldi|lidl/.test(t)) return 'Groceries';
  if (/pizza|burger|cafe|restaurant|diner|coffee|starbucks|kfc|mcdonald|sandwich|food/.test(t)) return 'Food';
  if (/movie|cinema|netflix|spotify|prime|game|concert|theatre/.test(t)) return 'Entertainment';
  if (/doctor|medicine|pharmacy|hospital|clinic|dentist|health|insurance/.test(t)) return 'Health';
  if (/flight|hotel|airbnb|booking\.com|expedia|uber|travel|tour/.test(t)) return 'Travel';
  if (/book|course|tuition|udemy|coursera|education|exam|school|college|university/.test(t)) return 'Education';
  if (/salary|payroll|refund|reimbursement|bonus|income/.test(t)) return 'Income';
  if (/amazon|flipkart|myntra|shop|mall|store|retail|clothes|apparel|shoes/.test(t)) return 'Shopping';
  return 'Other';
}

function toSingleToken(text) {
  if (!text) return 'Other';
  const t = String(text).trim();
  // Remove fencing and punctuation noise
  const cleaned = t.replace(/^```[\s\S]*?```$/g, '').replace(/[`\*\n\r]/g, ' ').trim();
  // Extract first word-like token
  const token = cleaned.split(/[\s,.;:!\-\(\)\[\]\{\}]/).find(Boolean) || 'Other';
  // Normalize to a known category if close
  const normalized = CATEGORY_SET.find(c => c.toLowerCase() === token.toLowerCase()) || token;
  // If not in set, try fallback mapping again
  return CATEGORY_SET.includes(normalized) ? normalized : fallbackCategorize(token);
}

async function categorizeWithGemini(title, apiKey, model = 'gemini-2.0-flash') {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const prompt = `You are an expense categorizer. Given an expense title, return exactly one category token from this set: ${CATEGORY_SET.join(', ')}.\n\nExpense title: "${title}"\nAnswer with only the category token.`;

  const res = await safeFetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [ { role: 'user', parts: [ { text: prompt } ] } ]
    })
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini API error: ${res.status} ${res.statusText} ${errText}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || data?.candidates?.[0]?.output_text;
  return toSingleToken(text);
}

async function categorizeExpenseTitle(title) {
  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error('Missing GEMINI_API_KEY');
    const category = await categorizeWithGemini(title, key, process.env.GEMINI_MODEL_NAME || 'gemini-2.0-flash');
    if (CATEGORY_SET.includes(category)) return category;
    return fallbackCategorize(title);
  } catch (e) {
    return fallbackCategorize(title);
  }
}

module.exports = { categorizeExpenseTitle, CATEGORY_SET };
