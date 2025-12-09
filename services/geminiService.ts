import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialize Gemini Client
// Note: In a real production app, API calls should go through a backend to protect the key.
// For this demo, we assume the environment variable is injected safely or this is a client-side demo.
const ai = new GoogleGenAI({ apiKey });

export const getMedicalAdvice = async (userQuery: string): Promise<string> => {
  if (!apiKey) {
    return "AI Service is currently unavailable (Missing API Key).";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userQuery,
      config: {
        systemInstruction: `You are a helpful, empathetic, and cautious virtual assistant for "Sanju Medical Shop". 
        Your goal is to help customers find information about common medicines, general wellness, and first aid.
        
        CRITICAL RULES:
        1. ALWAYS include a disclaimer: "I am an AI, not a doctor. Please consult a healthcare professional for medical advice."
        2. Do not provide specific diagnoses or prescriptions.
        3. Be concise and friendly.
        4. If asked about inventory, explain that you can help explain what medicines are for, but the specific stock depends on the shop list.`,
        thinkingConfig: { thinkingBudget: 0 } // Disable thinking for faster, simple chat responses
      },
    });

    return response.text || "I couldn't generate a response at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I apologize, but I'm having trouble connecting to the medical database right now.";
  }
};
