export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Only POST allowed' });
  const { history, image, prompt } = req.body || {};
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();

  if (!apiKey) {
    return res.status(500).json({ reply: "Vercel में GEMINI_API_KEY सेव नहीं है।" });
  }

  const safeHistory = Array.isArray(history) && history.length > 0
    ? history
    : [{ role: 'user', text: prompt || 'नमस्ते' }];

  const contents = safeHistory.map((msg, idx, arr) => {
    const parts = [{ text: msg.text || "इस फोटो को समझाइए।" }];
    if (idx === arr.length - 1 && image && image.data) {
      parts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });
    }
    return { role: msg.role || 'user', parts };
  });

  const models = [
    "gemini-3.5-flash-lite",
    "gemini-3.6-flash",
    "gemini-3.8-flash",
    "gemini-3.1-flash-lite",
    "gemini-4-hydrogen"
  ];
  const host = "generativelanguage" + ".googleapis" + ".com";
  let lastError = "सर्वर अभी व्यस्त है, कृपया थोड़ा रुककर प्रयास करें।";

  for (const model of models) {
    try {
      const path = "/v1beta/models/" + model + ":generateContent?key=" + apiKey;
      const response = await fetch("https://" + host + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: "तुम Deepu AI Agent हो। हमेशा सरल, विनम्र और मददगार हिंदी में जवाब दो। पिछली बातचीत को याद रखते हुए पढ़ाई, कोडिंग, YouTube, फोटो एडिटिंग और हर काम में इंसान की तरह मदद करो।" }]
          },
          contents
        })
      });
      const data = await response.json();
      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        return res.status(200).json({ reply: data.candidates[0].content.parts[0].text });
      }
      if (data.error) lastError = data.error.message;
      await new Promise(r => setTimeout(r, 800));
    } catch (e) {
      lastError = e.message;
    }
  }

  res.status(200).json({ reply: "अभी सर्वर व्यस्त है, कृपया 10 सेकंड बाद फिर पूछें। (" + lastError + ")" });
}
