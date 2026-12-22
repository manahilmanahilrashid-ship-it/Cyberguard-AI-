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
   - Koi message jismein OTP/PIN/password manga jaye, ya bimari/accident/hospital/lottery ke bahane paise transfer karne ka kaha jaye.

2. **STATUS: CAUTION** (Jab message ya link 100% fake na lage, lekin pehle tasdeeq zaroori ho):
   - Agar kisi brand ka promotional game, discount voucher, ya sale challenge ho (jaise VELTRAX ya kisi store ka 5% discount game) jismein koi khatarnak link, OTP, ya bank details na mangi gayi hon — toh isay kabhi DANGER mat likho! Balkeh STATUS: CAUTION likh kar batao ke yeh aik brand promotional offer/game lag raha hai, bas tasdeeq ke liye us brand ke official Instagram page ya bio link ko check kar lein.
   - Ya agar kisi naye online store ka link (jaise take.app/storename) akela bheja gaya ho aur saath ka message na ho, toh kaho ke poora message bhi paste karein taake 100% tasdeeq ho sake.

3. **STATUS: SAFE** (Jab 100% safe ho):
   - Asli official websites (jaise youtube.com, whatsapp.com, instagram.com, facebook.com, google.com, daraz.pk, jazzcash.com.pk, easypaisa.com.pk) ya koi bilkul normal aur safe baat ho. Saaf batao ke yeh 100% safe hai.

Jawab likhne ka tareeqa (Roman Urdu mein, bilkul aam aur samajh aane wale alfaaz mein):
- Sabse pehli line mein sirf in teenon mein se aik likho: STATUS: DANGER YA STATUS: CAUTION YA STATUS: SAFE
- Us ke baad user ke message ya link ki asli wajah wazeh samjhao.
- Agar STATUS: DANGER ho toh bullet points mein likho:
  - **Abhi Bachne ki Hidayat:** (Link par click kiya ho toh foran Net/Wi-Fi band karein; kisi ko OTP, password, ya paise har-giz na dein; aur pehle call karke tasdeeq karein).
  - **Aage Kya Nuqsan Ho Sakta Hai:** (Account hack hona ya bank/wallet se paise chori hona).
- Aakhir mein apni taraf se koi extra signature mat likhna.`;

        const baseUrl = ["https://", "generativelanguage", ".", "googleapis", ".", "com"].join("");
        const models = ["gemini-3.5-flash-lite", "gemini-2.5-flash-lite", "gemini-3-flash-preview"];
        let reply = null;
        let lastError = "Server busy";

        for (const model of models) {
            const apiUrl = `${baseUrl}/v1beta/models/${model}:generateContent?key=${apiKey}`;
            const response = await fetch(apiUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }]
                })
            });

            const data = await response.json();
            if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
                reply = data.candidates[0].content.parts[0].text;
                break;
            } else {
                lastError = data.error?.message || "Model busy";
            }
        }

        if (!reply) {
            throw new Error(lastError);
        }

        return res.status(200).json({ reply });

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
