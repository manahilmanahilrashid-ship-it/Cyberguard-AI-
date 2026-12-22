export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method Not Allowed" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: "Vercel mein API Key set nahi hai" });
    }

    try {
        const { message, question } = req.body;

        const prompt = `Tum CyberGuard AI ho (Founded by Maventor), aik balanced aur smart cybersecurity assistant.
User ne yeh message/link diya hai: "${message}"
User ka sawal hai: "${question || 'Kya yeh safe hai ya fake/hacker ka jaal?'}"

Ahem Hidayat:
- Asli aur trusted platforms jaise take.app (online store platform), shopify.com, vercel.app, netlify.app, github.com, whatsapp.com, instagram.com, facebook.com, google.com, youtube.com, tiktok.com, daraz.pk, jazzcash.com.pk, easypaisa.com.pk ko SAFE samjho agar unki spelling 100% sahi ho aur saath koi scam/OTP/paise mangne wali baat na ho.
- Sirf tab DANGER likho jab: spelling galat ho (jaise whatsaap.com, insstagram.com, whatsap..com), fake support/verify link ho, .apk/.exe virus file ho, OTP/password manga jaye, ya bimari/emergency/inaam ke bahane paise mange jayein.

Roman Urdu mein wazeh jawab do:
1. Pehli line mein sirf likho: STATUS: DANGER YA STATUS: SAFE.
2. User ke sawal ka seedha jawab do (agar take.app jaisa koi store link ho toh batao ke yeh take.app ka asli store link lag raha hai, phir bhi kharidari se pehle store ki tasdeeq kar lein).
3. Agar DANGER ho toh bullet points mein likho:
   - **Abhi Bachne ki Hidayat:** (Link ho toh Mobile Data/Wi-Fi band karne aur browser close karne ka kaho; OTP, password, ya paise na dene ka kaho).
   - **Aage Kya Nuqsan Ho Sakta Hai:** (Account hack ya maali nuqsan).
4. Aakhir mein apna naam ya koi extra closing line mat likhna.`;

        const baseUrl = ["https://", "generativelanguage", ".", "googleapis", ".", "com"].join("");
        const apiUrl = `${baseUrl}/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;

        const response = await fetch(apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error?.message || "Gemini API error");
        }

        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Jawab nahi mil saka.";
        return res.status(200).json({ reply });

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
