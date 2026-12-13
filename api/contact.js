// Backend: POST /api/contact  ->  emails the message to you using Resend
export default async function handler(req, res) {
    if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

    const { name, email, message } = req.body || {};
    const valid =
        typeof name === "string" && name.trim() && name.length <= 80 &&
        typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 120 &&
        typeof message === "string" && message.trim() && message.length <= 2000;
    if (!valid) return res.status(400).json({ error: "Please fill in all fields correctly" });

    if (!process.env.RESEND_API_KEY) return res.status(500).json({ error: "RESEND_API_KEY is not set" });

    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from: "Portfolio <onboarding@resend.dev>",
            to: "kltiwari7675@gmail.com",
            reply_to: email,
            subject: `Portfolio message from ${name}`,
            text: `${message}\n\nFrom: ${name} <${email}>`,
        }),
    });

    if (!response.ok) return res.status(502).json({ error: "Email service failed" });
    return res.status(200).json({ ok: true });
}