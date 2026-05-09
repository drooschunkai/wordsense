import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface UnscrambledResult {
  words: string[];
  letters: string;
}

export async function unscrambleLetters(letters: string): Promise<UnscrambledResult> {
  if (!letters || letters.trim().length === 0) {
    return { words: [], letters };
  }

  const prompt = `You are a professional word unscrambler and linguist. 
Given the following letters: "${letters}", find ALL valid, real English words that can be formed using ONLY these letters.
- Each letter can only be used as many times as it appears in the input.
- Valid words must be at least 2 letters long.
- Include common English words and valid dictionary words.
- Exclude obscure abbreviations (unless common) or symbols.
- Sort the words by length (longest first) and then alphabetically.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            words: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "The list of valid English words found.",
            },
          },
          required: ["words"],
        },
      },
    });

    const result = JSON.parse(response.text || '{"words": []}');
    return {
      words: result.words || [],
      letters: letters.toLowerCase(),
    };
  } catch (error) {
    console.error("Error unscrambling words:", error);
    throw new Error("Failed to unscramble words. Please check your connection and try again.");
  }
}
