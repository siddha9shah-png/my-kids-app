
import { GoogleGenAI, Type } from "@google/genai";
import { Subject, Challenge } from "../types";

const API_KEY = process.env.API_KEY || "";

export const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: API_KEY });
};

export const generateChallenge = async (subject: Subject, level: number): Promise<Challenge> => {
  const ai = getGeminiClient();
  
  const difficultyContext = level <= 3 ? "Basics and Identification" : 
                            level <= 7 ? "Operations and Logic" : 
                            "Complex Reasoning and Application";

  const prompt = `Act as an expert child educator. Generate a ${subject} challenge for a child at Level ${level}.
  Context for this level is: ${difficultyContext}.
  
  1. Choose a fun sub-topic appropriate for this level (e.g., for Level 1 Math: 'Counting Stars', for Level 8 Math: 'Multiplication Adventure').
  2. The question should be challenging but encouraging.
  3. Provide the response in JSON format.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          subTopic: { type: Type.STRING, description: "The specific sub-topic title" },
          question: { type: Type.STRING, description: "The educational question" },
          options: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "4 multiple choice options" 
          },
          correctAnswer: { type: Type.STRING, description: "The correct option text" },
          explanation: { type: Type.STRING, description: "A simple explanation of why it's correct" },
          hint: { type: Type.STRING, description: "A helpful hint if they get stuck" }
        },
        required: ["subTopic", "question", "options", "correctAnswer", "explanation", "hint"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text || "{}");
    return data as Challenge;
  } catch (e) {
    console.error("Failed to parse challenge", e);
    throw e;
  }
};

export const generateBadgeImage = async (subject: Subject): Promise<string> => {
  const ai = getGeminiClient();
  const prompt = `A cute, colorful, high-quality 3D digital art badge for a child who mastered ${subject}. 
  Include a happy ${subject === Subject.MATH ? 'calculator' : subject === Subject.SCIENCE ? 'planet' : 'pencil'} character. White background.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: prompt }] },
    config: {
      imageConfig: { aspectRatio: "1:1" }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return "https://picsum.photos/400/400"; // Fallback
};
