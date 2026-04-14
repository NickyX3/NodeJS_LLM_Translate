const express = require('express');
require('dotenv').config();

const app = express();
app.use(express.json()); // Для парсинга JSON в POST запросах
app.use(express.urlencoded({ extended: true })); // Для парсинга URL-encoded данных

const PORT = process.env.PORT || 5000;
const LM_STUDIO_URL = process.env.LM_STUDIO_URL;
const MODEL_NAME = process.env.MODEL_NAME || 'local-model';

/**
 * Основная логика взаимодействия с LLM (Native Fetch)
 */
async function translateWithLLM(text, sourceLang, targetLang) {
    try {
        const prompt = `Translate the following text from ${sourceLang} to ${targetLang}. 
        Return ONLY the translated text. Do not include any explanations, quotes, or notes. Save possible HTML entities and tags unchanged.
        
        Text: "${text}"`;

        const response = await fetch(LM_STUDIO_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: MODEL_NAME,
                messages: [
                    {
                        role: "system",
                        content: "You are a highly accurate translation engine. You only output the translated text without any preamble or commentary."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                temperature: 0.1,
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`LM Studio error (${response.status}): ${errorText}`);
        }

        const data = await response.json();
        return data.choices[0].message.content.trim();

    } catch (error) {
        console.error('LLM Backend Error:', error.message);
        throw error;
    }
}

/**
 * Единый обработчик для POST и GET запросов
 */
async function translationHandler(req, res) {
    // Используем ?. (Optional Chaining), чтобы избежать ошибки, если req.body или req.query не существуют
    const q = req.body?.q || req.query?.q;
    const source = req.body?.source || req.query?.source;
    const target = req.body?.target || req.query?.target;

    // Проверка на наличие данных (теперь безопасная)
    if (!q || !source || !target) {
        return res.status(400).json({
            error: "Missing parameters. Required: 'q', 'source', and 'target'.",
            received: { q, source, target } // Покажет, что именно пришло (например, undefined)
        });
    }

    try {
        const translatedText = await translateWithLLM(q, source, target);

        res.json({
            translatedText: translatedText,
            chromiumError: null,
            detectedLanguage: source,
            methodUsed: req.method
        });
    } catch (error) {
        res.status(500).json({
            error: "Translation failed",
            details: error.message
        });
    }
}


// Маршруты
app.post('/translate', translationHandler);
app.get('/translate', translationHandler);

app.get('/health', (req, res) => res.send('Translator Proxy is online!'));

app.listen(PORT, () => {
    console.log(`---------------------------------------------------`);
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🔗 Backend: ${LM_STUDIO_URL}`);
    console.log(`🛠  Supports: POST (JSON) and GET (Query Params)`);
    console.log(`---------------------------------------------------`);
});
