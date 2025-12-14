import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const identifyShard = async (base64Image: string): Promise<AnalysisResult> => {
  // Remove data URL prefix if present
  const cleanBase64 = base64Image.replace(/^data:image\/(png|jpg|jpeg);base64,/, "");

  const prompt = `
    你是一位專精於台灣史前考古的專家。
    請分析這張陶片影像，並辨識其特徵。
    1. 辨識可能的歷史時期（例如：舊石器時代、大坌坑文化、圓山文化、卑南文化、十三行文化等）。
    2. 根據弧度或口緣特徵，推測其所屬的器型（例如：陶罐、陶缽、陶壺）。
    3. 提供關於紋飾或質地的簡短描述（例如：繩紋、圈印紋、櫛點紋、素面）。
    4. 提供一個信心指數 (0-100)。
    
    請務必以繁體中文 (Traditional Chinese) 回傳 JSON 格式結果。
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            period: { type: Type.STRING, description: "歷史時期" },
            culture: { type: Type.STRING, description: "文化類型" },
            estimatedVessel: { type: Type.STRING, description: "推測器型" },
            confidence: { type: Type.NUMBER, description: "信心指數 0-100" },
            description: { type: Type.STRING, description: "外觀與紋飾描述" },
          },
          required: ["period", "culture", "estimatedVessel", "confidence", "description"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Fallback for demo purposes if API fails or quota exceeded
    return {
      period: "未知 (分析失敗)",
      culture: "無法判定",
      estimatedVessel: "殘片",
      confidence: 0,
      description: "無法分析影像，請檢查網路連線或稍後再試。",
    };
  }
};

export const generatePrintableModel = async (shardDescription: string): Promise<string> => {
  // In a real app, this might generate a point cloud or geometry script.
  // Here we ask Gemini to conceptualize the 3D structure description (conceptually).
  // For the actual file export, we will use Three.js exporters in the frontend.
  // This function is kept for potential metadata generation.
  return "Model generation meta-data ready.";
};