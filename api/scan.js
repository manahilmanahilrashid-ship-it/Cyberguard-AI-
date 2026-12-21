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

        const prompt = `Tum CyberGuard AI ho (Founded by Maventor), aik expert cybersecurity assistant jo aam logon ko hackers, phishing links, aur scams se bachata hai.
User ne yeh message/link diya hai: "${message}"
User ka sawal hai: "${question || 'Kya yeh safe hai ya fake/hacker ka jaal?'}"

Roman Urdu mein bohat wazeh, aasaan aur mukammal jawab do:
1. Sabse pehli line mein sirf yeh likho: STATUS: DANGER (agar zara sa bhi shak, nakli spelling jaise whatsaap.com, fake support link, double dots, account wapas lane ka jhoota wada, OTP mangna, ya bimari/emergency ke bahane paise mangna ho) YA STATUS: SAFE (sirf tab jab 100% asli official website ho ya bilkul normal baat ho).
2. User ke sawal ka seedha aur samajhdar jawab do.
3. Agar DANGER ho toh bullet points mein likho:
   - **Abhi Bachne ki Hidayat:** (Link ho toh Mobile Data/Wi-Fi band karne aur browser close karne ka kaho; kisi ko OTP, password, ya paise na dene ka kaho, aur pehle call karke tasdeeq karne ka mashwara do).
   - **Aage Kya Nuqsan Ho Sakta Hai:** (WhatsApp/Instagram hack, JazzCash/EasyPaisa ya bank account khali hona).`;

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
