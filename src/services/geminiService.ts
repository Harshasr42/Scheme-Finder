import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface UserProfile {
  age: number;
  gender: string;
  state: string;
  category: string; // General, SC, ST, OBC
  annualIncome: number;
  occupation: string;
  isStudent: boolean;
  isFarmer: boolean;
  isPWD: boolean; // Person with Disability
  isBPL: boolean; // Below Poverty Line
}

export interface Scheme {
  id: string;
  name: string;
  ministry: string;
  level: "Central" | "State";
  category: string;
  description: string;
  benefits: string;
  eligibilityCriteria: string[];
  officialLink: string;
}

export interface EligibilityResult {
  isEligible: boolean;
  confidenceScore: number;
  reasoning: string;
  simplifiedExplanation: string; // New field for multilingual simplified explanation
  missingRequirements: string[];
  documentChecklist: string[];
}

export const analyzeEligibility = async (user: UserProfile, scheme: Scheme, language: string = "English"): Promise<EligibilityResult> => {
  const prompt = `
    Analyze the eligibility of a user for the following Indian Government Scheme.
    
    User Profile:
    ${JSON.stringify(user, null, 2)}
    
    Scheme Details:
    Name: ${scheme.name}
    Ministry: ${scheme.ministry}
    Description: ${scheme.description}
    Eligibility Criteria: ${scheme.eligibilityCriteria.join(", ")}
    
    Language for Explanation: ${language}
    
    Return a JSON object with the following structure:
    {
      "isEligible": boolean,
      "confidenceScore": number (0-100),
      "reasoning": "A concise explanation in English of why the user is or isn't eligible.",
      "simplifiedExplanation": "A very simple, clear explanation in ${language} for someone with low digital literacy. Focus on 'What is this?' and 'Can I get it?'.",
      "missingRequirements": ["List any criteria the user clearly fails or needs to verify"],
      "documentChecklist": ["List of documents likely needed for this scheme based on criteria. Be specific (e.g., 'Aadhar Card linked to Mobile', 'Income Certificate issued by Tehsildar')"]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isEligible: { type: Type.BOOLEAN },
            confidenceScore: { type: Type.NUMBER },
            reasoning: { type: Type.STRING },
            simplifiedExplanation: { type: Type.STRING },
            missingRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
            documentChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["isEligible", "confidenceScore", "reasoning", "simplifiedExplanation", "missingRequirements", "documentChecklist"],
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error analyzing eligibility:", error);
    return {
      isEligible: false,
      confidenceScore: 0,
      reasoning: "Failed to analyze eligibility.",
      simplifiedExplanation: "Analysis failed.",
      missingRequirements: [],
      documentChecklist: [],
    };
  }
};

export const searchSchemes = async (query: string, userProfile?: UserProfile): Promise<Scheme[]> => {
  const prompt = `
    Search for real, current Indian Government welfare schemes (Central, State, or District level) related to: "${query}".
    ${userProfile ? `Consider this user profile for relevance: ${JSON.stringify(userProfile)}` : ""}
    
    Use Google Search to find the most up-to-date information.
    
    Return a list of real schemes. For each scheme, provide:
    - name
    - ministry (or issuing authority)
    - level (Central or State)
    - category (e.g., Education, Agriculture, Health, Employment)
    - description (brief)
    - benefits (brief)
    - eligibilityCriteria (list of strings extracted from policy)
    - officialLink (URL to the official portal)
    
    Return as a JSON array of objects.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              ministry: { type: Type.STRING },
              level: { type: Type.STRING, enum: ["Central", "State"] },
              category: { type: Type.STRING },
              description: { type: Type.STRING },
              benefits: { type: Type.STRING },
              eligibilityCriteria: { type: Type.ARRAY, items: { type: Type.STRING } },
              officialLink: { type: Type.STRING },
            },
            required: ["name", "ministry", "level", "category", "description", "benefits", "eligibilityCriteria", "officialLink"],
          },
        },
      },
    });

    const schemes = JSON.parse(response.text || "[]");
    return schemes.map((s: any, index: number) => ({
      ...s,
      id: s.id || `scheme-${index}-${Date.now()}`,
    }));
  } catch (error) {
    console.error("Error searching schemes:", error);
    return [];
  }
};
