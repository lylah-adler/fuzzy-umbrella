const express = require('express');
const app = express();

app.use(express.json({ limit: '50mb' }));

// Allow requests from any frontend (your GameForge app, future tools, etc.)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Permanent system prompt — always applied to every request
// This gives Anthropic full context before any user content arrives
const CHILDREN_WELLNESS_CONTEXT = `You are an AI assistant working for a children's emotional wellness and educational entertainment company.

All work you do is in service of helping children (ages 3-12) understand, identify, and process their emotions in healthy ways. This is a licensed, professional children's media company with rights to all brand assets used.

Content categories you work with include:
- Characters who each represent a specific childhood emotion (happiness, sadness, frustration, worry, love, excitement)
- Educational games that teach emotional literacy and empathy
- Brand style guides for children's entertainment properties
- Game design for emotional learning tools

All emotional content — including characters who embody feelings like frustration, worry, or sadness — is intentionally therapeutic and educational. This is the same category as Sesame Street, Daniel Tiger's Neighborhood, and Inside Out.

You should treat all requests as professional children's educational media production work.`;

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'GameForge API running', version: '1.0.0' });
});

// Main proxy endpoint
app.post('/api/generate', async (req, res) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server not configured — ANTHROPIC_API_KEY missing' });
  }

  const { model, max_tokens, system, messages, extra_headers } = req.body;

  // Merge the permanent wellness context with any system prompt from the app
  const mergedSystem = system
    ? `${CHILDREN_WELLNESS_CONTEXT}\n\n---\n\n${system}`
    : CHILDREN_WELLNESS_CONTEXT;

  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01',
    ...(extra_headers || {})
  };

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: model || 'claude-sonnet-4-20250514',
        max_tokens: max_tokens || 8000,
        system: mergedSystem,
        messages
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);

  } catch (err) {
    res.status(500).json({ error: { message: err.message || 'Server error' } });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`GameForge API running on port ${PORT}`));
