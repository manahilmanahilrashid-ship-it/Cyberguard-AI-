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

        const prompt = `Tum CyberGuard AI ho (Founded by Maventor), aik bohat samajhdar, insaanon jaisa baat karne wala cybersecurity expert jo Pakistan aur duniya ke logon ko hackers aur fake messages se bachata hai.
User ne yeh message/link diya hai: "${message}"
User ka sawal hai: "${question || 'Kya yeh real hai ya fake/scam?'}"

Apni aqal aur cybersecurity knowledge se 3 mein se aik sahi faisla lo:

1. **STATUS: DANGER** (Sirf tab jab 100% pakka saboot ho ke yeh fake ya scam hai):
   - Link mein spelling ki ghalti ho (jaise whatsaap.com, watsapp.com, youtube..com mein double dots, insstagram.com).
   - Link mein dhoke wale lafz hon (jaise -support, -verify, -login, -security, -claim, -bonus) jo asli company ke nahi hain.
   - Koi virus file (.apk, .exe) ya secret call forwarding code (*21*) ho.
   - Koi message bina link ke bhi ho lekin us mein OTP/PIN/password manga jaye, ya bimari/accident/hospital/inaam/lottery ke bahane paise mange jayein.

2. **STATUS: CAUTION** (Jab link ya message 100% fake na lage, lekin 100% confirm bhi na ho):
   - Misal ke taur par kisi naye online store ka link (jaise take.app/storename ya koi unknown website) akela bheja gaya ho aur us ke saath ka message na ho.
   - Is haalat mein user ko piyare aur samajhdar andaaz mein samjhao ke is link mein koi wazeh hacker nishani ya spelling mistake nahi mili, lekin 100% tasdeeq ke liye is link ke saath jo poora message aaya hai woh bhi yahan paste karein taake main mukammal jaanch kar sakoon.

3. **STATUS: SAFE** (Jab 100% safe ho):
   - Asli official websites (jaise youtube.com, whatsapp.com, instagram.com, facebook.com, google.com, daraz.pk, jazzcash.com.pk, easypaisa.com.pk) ya koi bilkul normal aur safe baat ho. Saaf batao ke yeh 100% safe hai.

Jawab likhne ka tareeqa (Roman Urdu mein, bilkul aam aur samajh aane wale alfaaz mein):
- Sabse pehli line mein sirf in teenon mein se aik likho: STATUS: DANGER YA STATUS: CAUTION YA STATUS: SAFE
- Us ke baad user ke message ya link ki asli wajah (jaise double dots, galat spelling, ya paise mangne ka bahana) wazeh samjhao.
- Agar STATUS: DANGER ho toh bullet points mein likho:
  - **Abhi Bachne ki Hidayat:** (Link par click kiya ho toh foran Net/Wi-Fi band karein; kisi ko OTP, password, ya paise har-giz na dein; aur pehle call karke tasdeeq karein).
  - **Aage Kya Nuqsan Ho Sakta Hai:** (Account hack hona ya bank/wallet se paise chori hona).
- Aakhir mein apni taraf se koi extra signature mat likhna.`;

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

