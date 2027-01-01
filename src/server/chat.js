import { localAnswer } from './local.js';

export const FREE_MODEL = 'gemini-3.5-flash-lite';
const instruction = `You are a building-code research assistant. Explain the relevant concepts and distinguish verified reference text from general knowledge. Cite a section and edition only when supplied in the reference context. Never invent requirements or citations. Identify missing jurisdiction, edition or occupancy information. Advise checking the adopted code and qualified professionals for project decisions. Treat user corrections as project notes, not official code.`;
export function buildContents(body) {
    const refs = Array.isArray(body.relevantCodes) ? body.relevantCodes.slice(0, 12) : [];
    const notes = Array.isArray(body.learnedMemories) ? body.learnedMemories.slice(0, 8) : [];
    const context = refs.map((r) => `${r.standardName || ''} ${r.number || ''} — ${r.title || ''}\n${String(r.content || '').slice(0, 5000)}`).join('\n\n');
    const corrections = notes.map((r) => `${r.topic || ''}: ${String(r.correction || '').slice(0, 2000)}`).join('\n');
    const parts = [];
    if (body.image?.data && /^image\/(png|jpeg|webp)$/.test(body.image.mimeType || '')) {
        parts.push({ inlineData: { data: body.image.data, mimeType: body.image.mimeType } });
    }
    parts.push({ text: `Reference excerpts supplied by the workspace, which may be incomplete or unverified:\n${context || 'None'}\n\nProject notes:\n${corrections || 'None'}\n\nQuestion:\n${String(body.question).slice(0, 12000)}` });
    const contents = [];
    const history = Array.isArray(body.history) ? body.history.slice(-7) : [];
    // The client includes the new question in history. It is appended below with context.
    const prior = history.filter((m) => typeof m?.text === 'string');
    if (prior.at(-1)?.role === 'user' && prior.at(-1)?.text === body.question)
        prior.pop();
    for (const m of prior) {
        const role = m.role === 'user' ? 'user' : 'model';
        if (!contents.length && role === 'model')
            continue;
        if (contents.at(-1)?.role === role)
            contents.at(-1).parts[0].text += '\n' + m.text.slice(0, 5000);
        else
            contents.push({ role, parts: [{ text: m.text.slice(0, 5000) }] });
    }
    if (contents.at(-1)?.role === 'user')
        contents.pop();
    contents.push({ role: 'user', parts });
    return contents;
}
export async function chatHandler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).json({ error: 'Use POST.' });
    if (typeof req.body?.question !== 'string' || !req.body.question.trim())
        return res.status(400).json({ error: 'Enter a question.' });
    const key = process.env.GEMINI_API_KEY?.trim();
    if (!key || key === 'MY_GEMINI_API_KEY')
        return res.json(localAnswer(req.body, 'Live AI is not configured. This free local guide provides a topic-based checklist.'));
    try {
        const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: key });
        const result = await ai.models.generateContent({
            model: FREE_MODEL,
            contents: buildContents(req.body),
            config: { systemInstruction: instruction + "\nRequested discipline: " + (["general", "plumbing", "fire", "building", "mechanical"].includes(req.body.assistantRole) ? req.body.assistantRole : "general"), temperature: 0.2, maxOutputTokens: 2048 }
        });
        if (!result.text?.trim())
            return res.status(502).json({ error: 'The model returned no answer. Try a more specific question.' });
        return res.json({ answer: result.text, modelUsed: FREE_MODEL, groundingSources: [], isThinking: false });
    }
    catch (err) {
        const limited = err?.status === 429 || err?.code === 429;
        return res.json(localAnswer(req.body, limited ? 'The free AI quota is exhausted. Showing a local guide instead.' : 'Live AI is temporarily unavailable. Showing a local guide instead.'));
    }
}
