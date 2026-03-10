
import { GoogleGenAI } from "@google/genai";

// Safe initialization
const getAI = () => {
  const key = process.env.API_KEY;
  if (!key) {
    console.error("API Key missing"); 
    return null;
  }
  return new GoogleGenAI({ apiKey: key });
};

export interface AnalysisResult {
  score: number;
  summary: string;
  skills: { name: string; status: 'Match' | 'Partial' | 'No Match'; reason: string }[];
  gaps: string[];
  interviewQuestions: string[];
}

export const analyzeCandidate = async (jobDescription: string, resumeText: string, language: string): Promise<AnalysisResult> => {
  const ai = getAI();
  if (!ai) throw new Error("API Key is not configured.");

  const prompt = `
    Role: Senior Technical Recruiter.
    Task: Analyze the provided RESUME against the JOB DESCRIPTION.
    Language: Output strictly in ${language}.
    
    Output JSON format:
    {
      "score": number (0-100),
      "summary": "Executive summary of fit (max 50 words)",
      "skills": [
        { "name": "Skill/Requirement", "status": "Match" | "Partial" | "No Match", "reason": "Short evidence" }
      ],
      "gaps": ["List of critical missing qualifications"],
      "interviewQuestions": ["3 hard-hitting technical questions to verify claims"]
    }

    JOB DESCRIPTION:
    ${jobDescription}

    RESUME:
    ${resumeText}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    
    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error("Analysis failed. Please try again.");
  }
};
