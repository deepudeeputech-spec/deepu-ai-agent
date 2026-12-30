# Deepu AI Agent v1 (PWA Starter)

यह पहला मोबाइल-फ्रेंडली डेमो है। इसे अभी असली AI न समझें: चैट के जवाब demo rules से आते हैं।
माइक्रोफोन और बोलकर जवाब सुनने की सुविधा ब्राउज़र सपोर्ट पर निर्भर करती है।

## मोबाइल से चलाने का सबसे आसान तरीका
1. ZIP को Android फोन में डाउनलोड करके Extract करें।
2. `index.html` को Chrome में खोलें। कुछ फोन में लोकल फाइल पर माइक्रोफोन/इंस्टॉल सुविधा सीमित हो सकती है।
3. सही PWA इंस्टॉल के लिए इसे HTTPS वेबसाइट पर होस्ट करना होगा (उदाहरण: GitHub Pages)।
4. HTTPS लिंक Chrome में खोलें → ⋮ मेन्यू → Add to Home screen / Install app।

## GitHub Pages से फ्री होस्टिंग
1. GitHub पर अकाउंट बनाएं/साइन इन करें।
2. नया public repository बनाएं, उदाहरण `deepu-ai-agent`.
3. ZIP की फाइलें repository के root में upload करें: `index.html`, `manifest.webmanifest`, `sw.js`, `icon.svg`.
4. Settings → Pages → Deploy from a branch → `main` और `/ (root)` चुनें → Save.
5. जो HTTPS URL मिले उसे Chrome में खोलकर Add to Home screen करें।

## अगला विकास चरण
- असली AI के लिए सुरक्षित backend और AI API जोड़ें। API key को HTML/JavaScript में कभी न रखें।
- महिला/पुरुष आवाज का चयन अभी उपलब्ध Hindi system voices में से आवाज चुनने की कोशिश करता है; फोन पर दोनों आवाजें मौजूद होना जरूरी नहीं।
- वीडियो कॉल, AI avatar, फोटो/वीडियो एडिटिंग और YouTube/Facebook publishing अभी शामिल नहीं हैं।
- वास्तविक AI backend और media features के लिए सेवा/डेटा लागत हो सकती है; हमेशा मुफ्त रहने की गारंटी नहीं है।
