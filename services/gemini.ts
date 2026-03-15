
import { GoogleGenAI } from "@google/genai";

export async function generateMarketingCopy(storeName: string, context: string): Promise<string | undefined> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { 
        parts: [{ 
          text: `Create a professional, high-converting header text for a checkout form for a store named "${storeName}". 
                 Context: ${context}. 
                 It should be polite, instructional, and create a slight sense of urgency. 
                 Keep it under 15 words. Example: "Please fill in the form with correct details for priority delivery."` 
        }] 
      },
      config: {
        temperature: 0.7,
        topP: 0.8,
      }
    });

    const text = response.text;
    return text?.trim();
  } catch (error) {
    console.error("Gemini Marketing Copy Error:", error);
    return undefined;
  }
}
