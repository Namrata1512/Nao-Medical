import { NextResponse } from 'next/server';
import OpenAI from 'openai';

// 1. Initialize inside the POST or ensure it handles a missing key gracefully
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || ''
});

export async function POST(req: Request) {
    const IS_DEV_MODE = true;
    try {
        const { text, targetLang = 'English', mode = 'translate' } = await req.json();

        const systemPrompt = `You are a Medical Translation Assistant for Nao Medical.
            1. Transcribe correctly: If you see phonetic errors (e.g., "am-oxy-cill-in"), correct them to standard medical terms ("Amoxicillin").
            2. Contextual Translation: Translate from the patient's language to the provider's ${targetLang} while preserving clinical intent.
            3. Safety: If the input sounds like a life-threatening emergency, add a [URGENT] prefix to the translation.
            Return ONLY a JSON object: { "original": "corrected text", "translation": "translated text" }`;

        if (IS_DEV_MODE) {
            await new Promise(resolve => setTimeout(resolve, 1000));

            return NextResponse.json({
                original: text,
                translation: `[MOCK ${targetLang}]: ${text} (AI is currently offline)`
            });
        }
        const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: text }
            ],
            response_format: { type: "json_object" }
        });

        const content = response.choices[0].message.content;

        return NextResponse.json(JSON.parse(content || "{}"));

    } catch (error: any) {
        const isAuthError = error.message?.includes('401');
        const isQuotaError = error.message?.includes('429');

        console.error(`🔥 [Server]: ${isAuthError ? 'AUTH ERROR' : isQuotaError ? 'QUOTA EXCEEDED' : 'GENERIC ERROR'}:`, error.message);

        return NextResponse.json(
            { error: "AI Processing Failed", details: error.message },
            { status: error.status || 500 }
        );
    }
}