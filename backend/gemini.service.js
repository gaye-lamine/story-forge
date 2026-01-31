import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import crypto from "crypto";
import * as db from "./db.js";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const getHash = (text) => {
    return crypto.createHash('md5').update(text).digest('hex');
};

const delay = (ms) => new Promise(res => setTimeout(res, ms));

/**
 * Robust content generation with retries and fallback models.
 */
async function generateWithFallback(prompt, primaryModel = "gemini-3-flash-preview") {
    const fallbacks = ["gemini-2.0-flash", "gemini-1.5-flash-latest", "gemini-pro-latest"];
    const allModels = [primaryModel, ...fallbacks];

    let lastError = null;

    for (const modelName of allModels) {
        let retries = 2;
        while (retries > 0) {
            try {
                console.log(`Trying model: ${modelName} (Retries left: ${retries - 1})`);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent(prompt);
                const response = await result.response;
                return response.text();
            } catch (error) {
                lastError = error;
                const isOverloaded = error.message?.includes("503") || error.message?.includes("overloaded");

                if (isOverloaded) {
                    console.warn(`Model ${modelName} is overloaded. Retrying...`);
                    retries--;
                    if (retries > 0) await delay(2000);
                    continue;
                }
                console.error(`Error with model ${modelName}:`, error.message);
                break;
            }
        }
    }

    throw lastError || new Error("All models failed to generate content");
}

/**
 * Step 1: Generate Lore (Scenario)
 */
export const generateLore = async (userPrompt) => {
    const promptHash = getHash(userPrompt);
    const cached = await db.getCachedPrompt(promptHash);
    if (cached) {
        console.log("Serving lore from cache");
        return cached;
    }

    const prompt = `
    You are a professional Game Designer. Based on the following world description, generate an initial RPG scenario.
    World Description: "${userPrompt}"

    The JSON must follow this structure exactly:
    {
      "title": "A catchy name for the universe",
      "description": "A rich description of the setting and initial scenario"
    }
    
    Return ONLY the JSON.
  `;

    const text = await generateWithFallback(prompt);

    try {
        const jsonStr = text.match(/\{[\s\S]*\}/)?.[0] || text;
        const loreData = JSON.parse(jsonStr);
        await db.saveCachedPrompt(promptHash, loreData);
        return loreData;
    } catch (error) {
        console.error("Failed to parse lore response:", text);
        throw new Error("Invalid response format from AI");
    }
};

/**
 * Step 1.5: Generate Lore (Stream for UI feedback)
 */
export const generateLoreStream = async (userPrompt, onChunk) => {
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
    const prompt = `
    You are a professional Game Designer. Based on the following world description, generate an initial RPG scenario.
    World Description: "${userPrompt}"

    The JSON must follow this structure exactly:
    {
      "title": "A catchy name for the universe",
      "description": "A rich description of the setting and initial scenario"
    }
    
    Return ONLY the JSON.
  `;

    try {
        const result = await model.generateContentStream(prompt);
        let fullText = "";
        for await (const chunk of result.stream) {
            const chunkText = chunk.text();
            fullText += chunkText;
            onChunk(chunkText);
        }

        // Final parsing and caching
        const jsonStr = fullText.match(/\{[\s\S]*\}/)?.[0] || fullText;
        const loreData = JSON.parse(jsonStr);
        const promptHash = getHash(userPrompt);
        await db.saveCachedPrompt(promptHash, loreData);
        return loreData;
    } catch (error) {
        console.error("Streaming error:", error);
        // Fallback to non-streaming if streaming fails or is not supported
        return generateLore(userPrompt);
    }
};

/**
 * Step 2: Generate Characters
 */
export const generateCharacters = async (universeLore) => {
    const promptHash = getHash(`chars_${universeLore}`);
    const cached = await db.getCachedPrompt(promptHash);
    if (cached) {
        console.log("Serving characters from cache");
        return cached;
    }

    const prompt = `
    Based on this universe lore: "${universeLore}", generate 3 unique and important characters.
    
    JSON format:
    [
      { "name": "Name", "role": "Role", "traits": ["Trait1", "Trait2"], "bio": "Short biography" }
    ]
    Return ONLY JSON.
  `;

    const text = await generateWithFallback(prompt);

    try {
        const jsonStr = text.match(/\[[\s\S]*\]/)?.[0] || text;
        const characters = JSON.parse(jsonStr);
        const result = characters.map(char => ({
            ...char,
            avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(char.name)}`
        }));
        await db.saveCachedPrompt(promptHash, result);
        return result;
    } catch (error) {
        console.error("Failed to parse characters response:", text);
        return [];
    }
};

/**
 * Step 3: Generate Images (Visuals)
 */
export const generateImagePrompts = async (universeContext) => {
    const promptHash = getHash(`images_${universeContext}`);
    const cached = await db.getCachedPrompt(promptHash);
    if (cached) {
        console.log("Serving images from cache");
        return cached;
    }

    const prompt = `
    Based on this universe: "${universeContext}", generate 3 highly descriptive image prompts for RPG scenes.
    JSON format:
    [
      { "prompt_used": "Full descriptive prompt for an AI image generator", "caption": "Short caption for the scene" }
    ]
    Return ONLY JSON.
  `;

    const text = await generateWithFallback(prompt);

    try {
        const jsonStr = text.match(/\[[\s\S]*\]/)?.[0] || text;
        const prompts = JSON.parse(jsonStr);
        const result = prompts.map(item => ({
            ...item,
            temp_url: `https://image.pollinations.ai/prompt/${encodeURIComponent(item.prompt_used)}?width=1024&height=1024&nologo=true`
        }));
        await db.saveCachedPrompt(promptHash, result);
        return result;
    } catch (error) {
        console.error("Failed to parse image prompts:", text);
        return [];
    }
};

/**
 * Step 4: Generate Dialogues
 */
export const generateDialogues = async (characterName, universeLore) => {
    const promptHash = getHash(`dialogue_${characterName}_${universeLore}`);
    const cached = await db.getCachedPrompt(promptHash);
    if (cached) {
        console.log("Serving dialogue from cache");
        return cached;
    }

    const prompt = `
    Generate an interactive dialogue for the character "${characterName}" in this universe: "${universeLore}".
    The dialogue should have choices that branch.
    
    JSON format:
    {
      "character": "${characterName}",
      "text": "Initial greeting or opening line",
      "choices": [
        { "text": "Friendly choice", "response": "Response if friendly" },
        { "text": "Aggressive or suspicious choice", "response": "Response if aggressive" }
      ]
    }
    Return ONLY JSON.
  `;

    const text = await generateWithFallback(prompt);

    try {
        const jsonStr = text.match(/\{[\s\S]*\}/)?.[0] || text;
        const result = JSON.parse(jsonStr);
        await db.saveCachedPrompt(promptHash, result);
        return result;
    } catch (error) {
        console.error("Failed to parse dialogue:", text);
        return null;
    }
};

/**
 * Step 6: Generate Audio for Dialogue
 */
export const generateAudio = async (text) => {
    const modelName = "gemini-2.5-flash-preview-tts";
    let retries = 3;

    while (retries > 0) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent(text);
            const response = await result.response;
            const audioPart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.mimeType?.startsWith('audio/'));

            if (audioPart && audioPart.inlineData) {
                return Buffer.from(audioPart.inlineData.data, 'base64');
            }
            throw new Error("No audio data returned from Gemini TTS");
        } catch (error) {
            retries--;
            const isOverloaded = error.message?.includes("503") || error.message?.includes("overloaded");
            if (isOverloaded && retries > 0) {
                console.warn(`TTS Model ${modelName} is overloaded. Retrying in 3s...`);
                await delay(3000);
                continue;
            }
            throw error;
        }
    }
};
