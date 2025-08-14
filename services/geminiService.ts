import { GoogleGenAI, Type } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";
import type { AnalysisResult, PolicyBriefing } from '../types';

if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const analysisSchema = {
    type: Type.OBJECT,
    properties: {
        feasibilityScore: {
            type: Type.INTEGER,
            description: "A score from 0 to 100 on the technical and financial feasibility of the proposal. 100 is most feasible."
        },
        potentialImpact: {
            type: Type.STRING,
            description: "A summary of the potential positive impact on space debris mitigation."
        },
        risks: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of potential risks or downsides of this approach."
        },
        recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of recommendations to improve the proposal."
        },
        summary: {
            type: Type.STRING,
            description: "A concise, one-paragraph overall summary of the analysis."
        }
    },
    required: ["feasibilityScore", "potentialImpact", "risks", "recommendations", "summary"]
};

export const analyzeProposal = async (proposalText: string): Promise<AnalysisResult> => {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Analyze the following space debris mitigation proposal: "${proposalText}"`,
            config: {
                systemInstruction: "You are an expert in aerospace engineering, orbital mechanics, and international space policy. Analyze the user's proposal for mitigating space debris. Provide a critical but constructive assessment based on the requested JSON schema.",
                responseMimeType: "application/json",
                responseSchema: analysisSchema,
                temperature: 0.5,
            },
        });

        const jsonText = response.text.trim();
        const result: AnalysisResult = JSON.parse(jsonText);
        return result;

    } catch (error) {
        console.error("Error analyzing proposal:", error);
        throw new Error("Failed to get analysis from Gemini API.");
    }
};


export const getPolicyBriefing = async (): Promise<PolicyBriefing> => {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: "Provide a summary of the latest developments, news, and international agreements concerning space debris mitigation. Focus on key policy changes, technological advancements, and collaborative efforts between space agencies like NASA, ESA, Roscosmos, and JAXA.",
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        const summary = response.text;
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        
        const sources = groundingChunks
            .map((chunk: any) => chunk.web)
            .filter((web: any) => web && web.uri && web.title)
            .reduce((acc: any[], current: any) => {
                // Deduplicate sources based on URI
                if (!acc.some(item => item.uri === current.uri)) {
                    acc.push(current);
                }
                return acc;
            }, []);

        return { summary, sources };
    } catch (error) {
        console.error("Error getting policy briefing:", error);
        throw new Error("Failed to get policy briefing from Gemini API.");
    }
};
