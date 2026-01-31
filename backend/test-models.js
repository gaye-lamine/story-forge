import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        console.log("Listing models...");
        // There isn't a direct listModels in the high-level SDK usually, 
        // but we can try to fetch a model info or just try a different name.
        // Actually, let's just try gemini-1.5-flash-latest or gemini-1.5-flash-8b

        const testModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
        const result = await testModel.generateContent("Say hello");
        console.log("Success with gemini-1.5-flash-latest:", result.response.text());
    } catch (error) {
        console.error("Error listing/testing models:", error);
    }
}

listModels();
