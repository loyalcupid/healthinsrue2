
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, FileData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    health: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER },
        summary: { type: Type.STRING },
        metrics: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              value: { type: Type.STRING },
              status: { type: Type.STRING },
              description: { type: Type.STRING }
            }
          }
        },
        predictions: { type: Type.ARRAY, items: { type: Type.STRING } },
        precautions: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    },
    insurance: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        currentCoverageScore: { type: Type.NUMBER },
        missingCoverages: { type: Type.ARRAY, items: { type: Type.STRING } },
        gaps: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              currentStatus: { type: Type.STRING },
              recommendation: { type: Type.STRING },
              priority: { type: Type.STRING }
            }
          }
        },
        recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    }
  },
  required: ["health", "insurance"]
};

export const analyzeReports = async (
  healthFiles: FileData[],
  insuranceFiles: FileData[]
): Promise<AnalysisResult> => {
  const model = "gemini-3-pro-preview";

  const parts: any[] = [
    { text: "Analyze the following health checkup results and insurance reports (which may be provided as images or PDF documents). If a report is missing, provide a generic but cautious evaluation based on the available one. Focus on: 1. Health evaluation, risks, and 10-year predictions. 2. Insurance coverage review vs health risks. 3. Specific insurance gaps and recommendations. Use Korean for the final response." }
  ];

  healthFiles.forEach(f => {
    parts.push({
      inlineData: { data: f.base64, mimeType: f.type }
    });
  });

  insuranceFiles.forEach(f => {
    parts.push({
      inlineData: { data: f.base64, mimeType: f.type }
    });
  });

  const response = await ai.models.generateContent({
    model,
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
      thinkingConfig: { thinkingBudget: 15000 }
    }
  });

  if (!response.text) {
    throw new Error("No response from AI");
  }

  return JSON.parse(response.text) as AnalysisResult;
};
