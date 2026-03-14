export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { result, advice } = req.body;
    const apiKey = process.env.GEMINI_API_KEY; // 这里会安全地读取环境变量

    if (!apiKey) {
        return res.status(500).json({ error: 'API Key not configured' });
    }

    const systemPrompt = `你是一位精通潮汕文化、民间信仰与现代心理辅导的“神明代理人”。你的任务是根据用户的占卜结果提供智慧且宽慰的解析。风格：富有禅意、温和、亲切、使用古风雅句。限制：解析需控制在 150 字以内。`; [cite: 176]

    const userPrompt = `用户占卜结果：${result}。黄历建议：${advice}。请以此为基础解惑。`; [cite: 225]

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: userPrompt }] }],
                systemInstruction: { parts: [{ text: systemPrompt }] }
            })
        });

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "天机不可泄露，请稍后再试。";
        
        res.status(200).json({ text });
    } catch (error) {
        res.status(500).json({ error: "Failed to connect to divine realm" });
    }
}