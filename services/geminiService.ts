
import { GoogleGenAI, Type } from "@google/genai";
import { Competency, LogEntry } from '../types';
import { COMPETENCIES } from '../constants';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("API_KEY environment variable not set.");
  // In a real app, you might want to handle this more gracefully.
  // For this example, we'll proceed and let the API calls fail if the key is missing at runtime.
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

interface AnalyzedNote {
  competency: Competency;
  level: number;
  isPositive: boolean;
  reasoning: string;
}

export const analyzeLogEntryNote = async (note: string): Promise<AnalyzedNote | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze the following employee performance note. Classify it into one of the provided competency categories. Determine the performance level from 1 (poor) to 5 (excellent) demonstrated in the note. Decide if the note describes a positive or negative event. Provide a brief reasoning. Note: "${note}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            competency: {
              type: Type.STRING,
              description: 'The most relevant competency category.',
              enum: COMPETENCIES,
            },
            level: {
              type: Type.INTEGER,
              description: 'The performance level from 1 to 5.',
            },
            isPositive: {
              type: Type.BOOLEAN,
              description: 'True if the event is positive/achievement, false if negative/violation.',
            },
            reasoning: {
                type: Type.STRING,
                description: 'A brief explanation for the classification.'
            }
          },
          required: ["competency", "level", "isPositive", "reasoning"]
        },
      },
    });

    const jsonText = response.text.trim();
    const parsed = JSON.parse(jsonText);
    
    // Validate the competency returned by the AI
    if (!COMPETENCIES.includes(parsed.competency as Competency)) {
        console.warn(`AI returned an invalid competency: ${parsed.competency}. Falling back.`);
        return null;
    }

    return parsed as AnalyzedNote;
  } catch (error) {
    console.error("Error analyzing log entry with Gemini API:", error);
    return null;
  }
};

interface FinalAnalysis {
    strengths: string;
    weaknesses: string;
    feedback: string;
}

export const generateFinalAnalysis = async (logs: LogEntry[]): Promise<FinalAnalysis | null> => {
    if (logs.length === 0) {
        return {
            strengths: "Not enough data for analysis.",
            weaknesses: "Not enough data for analysis.",
            feedback: "No performance logs were entered during this period. Please ensure regular feedback is provided."
        };
    }

    const logSummary = logs.map(log => 
        `- ${log.date}: [${log.isPositive ? 'Positive' : 'Negative'}] Level ${log.level} in ${log.competency}. Notes: ${log.notes}`
    ).join('\n');

    const prompt = `Based on the following year-long performance logs for an employee, generate a concise summary of their key strengths, areas for improvement (weaknesses), and constructive overall feedback.
    
    Performance Logs:
    ${logSummary}
    
    Provide the output in JSON format with keys "strengths", "weaknesses", and "feedback".`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        strengths: { type: Type.STRING },
                        weaknesses: { type: Type.STRING },
                        feedback: { type: Type.STRING },
                    },
                    required: ["strengths", "weaknesses", "feedback"]
                }
            }
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as FinalAnalysis;

    } catch (error) {
        console.error("Error generating final analysis with Gemini API:", error);
        return null;
    }
};
