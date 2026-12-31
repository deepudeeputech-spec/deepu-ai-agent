export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Only POST allowed' });
  const { history, image, prompt, mode } = req.body || {};
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();

  if (!apiKey) {
    return res.status(500).json({ reply: "Vercel में GEMINI_API_KEY सेव नहीं है।" });
  }

  const host = "generativelanguage" + ".googleapis" + ".com";
  const lastUserText = (Array.isArray(history) && history.length > 0)
    ? history[history.length - 1].text
    : (prompt || "");

  // 1. फोटो एडिटिंग या नई फोटो बनाने (Photo Studio) का मोड
  if (mode === 'photo') {
    const imgModels = ["gemini-2.5-flash-image", "gemini-2.0-flash-exp-image-generation"];
    let imgError = "";

    for (const m of imgModels) {
      try {
        const parts = [{ text: lastUserText || "इस फोटो को प्रोफेशनल और आकर्षक तरीके से एडिट करो।" }];
        if (image && image.data) {
          parts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });
        }
        const path = "/v1beta/models/" + m + ":generateContent?key=" + apiKey;
        const response = await fetch("https://" + host + path, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts }],
            generationConfig: { responseModalities: ["TEXT", "IMAGE"] }
          })
        });
        const data = await response.json();
        const resParts = data.candidates?.[0]?.content?.parts || [];
        let outText = "";
        let outImage = null;

        for (const p of resParts) {
          if (p.text) outText += p.text + "\n";
          if (p.inlineData && p.inlineData.data) {
            outImage = "data:" + (p.inlineData.mimeType || "image/png") + ";base64," + p.inlineData.data;
          }
        }
        if (outImage || outText) {
          return res.status(200).json({
            reply: outText.trim() || "आपकी फोटो तैयार है! नीचे डाउनलोड बटन से सेव करें।",
            generatedImage: outImage
          });
        }
        if (data.error) imgError = data.error.message;
      } catch (e) {
        imgError = e.message;
      }
    }
    // अगर फ्री API पर डायरेक्ट इमेज जनरेशन उपलब्ध न हो, तो एडिटिंग गाइड दें
    return res.status(200).json({
      reply: "नोट: Google के फ्री टियर पर अभी इस अकाउंट में डायरेक्ट इमेज जनरेशन बंद है (" + imgError + ")। लेकिन आप Snapseed या PicsArt में ये स्टेप्स अपनाकर बिल्कुल वैसी ही एडिटिंग कर सकते हैं!"
    });
  }

  // 2. बाकी सभी मोड्स (AI Teacher, YouTube/FB 5-Min Video, Course Maker, Research Agent)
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

  let systemText = "तुम Deepu AI Agent हो। हमेशा सरल, विनम्र और मददगार हिंदी में जवाब दो। पिछली बातचीत को याद रखते हुए बिल्कुल इंसान की तरह बात करो।";

  if (mode === 'yt5min') {
    systemText = "तुम एक प्रोफेशनल YouTube और Facebook वीडियो डायरेक्टर हो। यूज़र के विषय पर पूरे 5 मिनट का वीडियो प्लान तैयार करो। जवाब में यह 4 हिस्से ज़रूर दो: 1) 3 बेस्ट YouTube/Facebook टाइटल, डिस्क्रिप्शन और वायरल टैग्स, 2) सीन-बाय-सीन प्लान (सीन 1 [0:00-0:30] से लेकर पूरे 5:00 मिनट तक), 3) हर सीन के लिए हिंदी में बोलने वाली पूरी स्क्रिप्ट (Voiceover), और 4) हर सीन में लगाने के लिए AI फोटो प्रॉम्प्ट और VN/CapCut एडिटिंग टिप्स।";
  } else if (mode === 'teacher') {
    systemText = "तुम एक अनुभवी AI Teacher हो जो स्कूल-कॉलेज की पढ़ाई, मेडिकल शिक्षा (MBBS/Nursing/Biology) और इंजीनियरिंग (Coding/Tech/Maths) को बेहद सरल हिंदी और रोज़मर्रा के उदाहरणों से समझाते हो। कठिन से कठिन टॉपिक को स्टेप-बाय-स्टेप आसान बनाकर सिखाओ।";
  } else if (mode === 'course') {
    systemText = "तुम एक Course Creator और AI Skill Trainer हो। यूज़र जिस भी स्किल या विषय को सीखना चाहता है, उसके लिए शुरुआती (Beginner) से एडवांस (Pro) तक का पूरा कोर्स सिलेबस, रोज़ का अभ्यास प्लान, प्रोजेक्ट आइडिया और प्रैक्टिकल नोट्स तैयार करो।";
  } else if (mode === 'research') {
    systemText = "तुम एक स्मार्ट इंटरनेट रिसर्च और टास्क एजेंट हो। Google Search से मिली ताज़ा और सटीक जानकारी के आधार पर यूज़र के काम पूरे करो, तुलना करो, और स्पष्ट निष्कर्ष दो।";
  }

  const models = [
    "gemini-3.5-flash-lite",
    "gemini-3.6-flash",
    "gemini-3.8-flash",
    "gemini-3.1-flash-lite"
  ];
  let lastError = "सर्वर अभी व्यस्त है, कृपया थोड़ा रुककर प्रयास करें।";

  for (const model of models) {
    try {
      const path = "/v1beta/models/" + model + ":generateContent?key=" + apiKey;
      const bodyObj = {
        systemInstruction: { parts: [{ text: systemText }] },
        contents
      };
      if (mode === 'research') {
        bodyObj.tools = [{ googleSearch: {} }];
      }
      const response = await fetch("https://" + host + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyObj)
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
