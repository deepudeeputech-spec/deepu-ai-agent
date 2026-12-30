export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Only POST allowed' });
  const { prompt } = req.body;
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();

  if (!apiKey) {
    return res.status(500).json({ reply: "Vercel में GEMINI_API_KEY सेव नहीं है।" });
  }

  try {
    const host = "generativelanguage" + ".googleapis" + ".com";
    const path = "/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + apiKey;
    const response = await fetch("https://" + host + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: "तुम Deepu AI Agent हो। हमेशा सरल, विनम्र और मददगार हिंदी में जवाब दो। यूज़र का सवाल: " + prompt }] }]
      })
    });
    const data = await response.json();
    
    if (data.error) {
      return res.status(200).json({ reply: "Google Error: " + data.error.message });
    }
    
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "माफ़ करें, अभी जवाब नहीं मिल पाया।";
    res.status(200).json({ reply });
  } catch (e) {
    res.status(500).json({ reply: "सर्वर एरर: " + e.message });
  }
}
