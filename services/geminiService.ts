
import { GoogleGenAI, Type } from "@google/genai";
import { ExtractionResult, SalesScript } from "../types";

// 마크다운 코드 블록 제거 및 JSON 파싱 유틸리티
const parseGeminiResponse = (text: string) => {
  try {
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("JSON Parsing Error:", e, "Raw text:", text);
    return null;
  }
};

export const extractSalesIntelligence = async (transcript: string): Promise<ExtractionResult> => {
  // Initialize GoogleGenAI with the required named parameter and direct environment variable
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following customer conversation transcript and extract key sales intelligence:
    
    TRANSCRIPT:
    ${transcript}
    
    Return the result in JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          budgetSignals: { type: Type.ARRAY, items: { type: Type.STRING } },
          decisionCriteria: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["painPoints", "budgetSignals", "decisionCriteria"]
      }
    }
  });

  const parsed = parseGeminiResponse(response.text || '{}');
  return {
    painPoints: parsed?.painPoints || [],
    budgetSignals: parsed?.budgetSignals || [],
    decisionCriteria: parsed?.decisionCriteria || []
  };
};

export const generateUpsellScript = async (intel: ExtractionResult): Promise<SalesScript> => {
  // Initialize GoogleGenAI with the required named parameter and direct environment variable
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Generate a high-converting 3-step B2B upselling script based on these intelligence points:
    
    PAIN POINTS: ${intel.painPoints.join(", ")}
    BUDGET SIGNALS: ${intel.budgetSignals.join(", ")}
    DECISION CRITERIA: ${intel.decisionCriteria.join(", ")}
    
    Structure the script with a Hook, Value Prop, and Closing call-to-action focused on upselling a premium solution.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          hook: { type: Type.STRING },
          valueProp: { type: Type.STRING },
          closing: { type: Type.STRING },
          upsellOpportunity: { type: Type.STRING },
          confidence: { type: Type.NUMBER }
        },
        required: ["title", "hook", "valueProp", "closing", "upsellOpportunity", "confidence"]
      }
    }
  });

  const raw = parseGeminiResponse(response.text || '{}');
  return {
    title: raw?.title || "Sales Strategy",
    hook: raw?.hook || "Hi there,",
    valueProp: raw?.valueProp || "We have a solution...",
    closing: raw?.closing || "Let's connect.",
    upsellOpportunity: raw?.upsellOpportunity || "Premium Upgrade",
    confidence: raw?.confidence || 0.8,
    id: Math.random().toString(36).slice(2, 11),
    status: 'draft',
    useCount: 0,
    rating: 0
  };
};
