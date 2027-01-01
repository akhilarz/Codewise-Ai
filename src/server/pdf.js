
import { FREE_MODEL } from './chat.js';
export async function pdfHandler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).json({ error: 'Use POST.' });
    const pdf = req.body?.pdfBase64;
    if (typeof pdf !== 'string' || !pdf)
        return res.status(400).json({ error: 'Choose a PDF first.' });
    if (pdf.length > 4_000_000)
        return res.status(413).json({ error: 'Please use a PDF smaller than 3 MB.' });
    const key = process.env.GEMINI_API_KEY?.trim();
    if (!key || key === 'MY_GEMINI_API_KEY')
        return res.status(503).json({ error: 'PDF import requires the free-tier Gemini API key.', isConfigError: true });
    try {
        const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: key });
        const result = await ai.models.generateContent({
            model: FREE_MODEL,
            contents: [{ role: 'user', parts: [
                        { inlineData: { mimeType: 'application/pdf', data: pdf } },
                        { text: 'Extract the supplied building-code document into JSON. Use keys standardName, standardFullName, standardDescription, standardCategory, sections and suggestedMemories. Each section has number, title, content, category and keywords (string array). Categories are Structural, Fire Safety, Plumbing, Electrical, Mechanical or General. Only extract what appears in the document. If nothing can be extracted return an empty sections array. Set suggestedMemories to [].' }
                    ] }],
            config: { responseMimeType: 'application/json', temperature: 0.1 }
        });
        const data = JSON.parse(result.text || '{}');
        if (!data.standardName || !Array.isArray(data.sections))
            throw new Error('Invalid response');
        return res.json({ ...data, suggestedMemories: [] });
    }
    catch {
        return res.status(502).json({ error: 'PDF import failed. Try a smaller document or try again later.' });
    }
}
