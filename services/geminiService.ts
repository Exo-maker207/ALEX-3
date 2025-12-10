
import { GoogleGenAI, Type } from "@google/genai";
import { Question } from '../types';

const MAX_QUESTIONS = 50;

export const generateQuizQuestions = async (subject: string, level: string, lessonUnit: string, lessonContent: string, moduleUrl?: string): Promise<Question[]> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    let promptContext = "";
    if (lessonContent && lessonContent.trim().length > 0) {
        promptContext = `**Lesson Content:**
---
${lessonContent}
---`;
    } else {
        // Fallback for when no content is provided (e.g. Primary 1-6 auto-generation)
        // Explicitly reference the Rwanda CBC and the specific module URL if available
        promptContext = `Note: No specific lesson text was provided. 
        
        **CRITICAL INSTRUCTION:** 
        You are acting as an expert tutor in the **Rwanda Basic Education Board (REB) Competence Based Curriculum (CBC)**.
        Generate questions strictly based on the standard competency expectations for **${subject}** at **${level}** level regarding the topic "**${lessonUnit}**".
        
        ${moduleUrl ? `**Reference Module Context:** Please align the difficulty and scope with the Teacher's Guide found at this location: ${moduleUrl}` : ''}
        
        **Competency Guidelines:**
        1. Ensure questions are "competent" and age-appropriate for ${level}.
        2. Use Bloom's Taxonomy: Include a mix of Lower Order Thinking Skills (Recall, Understanding) and Higher Order Thinking Skills (Application) appropriate for this primary level.
        3. Do not ask questions that are outside the standard curriculum for ${level}.`;
    }

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `You are an assistant creating a quiz for a ${level} ${subject} class.
Your task is to generate ${MAX_QUESTIONS} multiple-choice questions based on the provided lesson material or topic.

**Lesson Unit:** "${lessonUnit}"

${promptContext}

**Requirements for each question:**
1.  The question must be simple, clear, and suitable for a ${level} student.
2.  There must be exactly four multiple-choice options.
3.  One option must be clearly the correct answer.
4.  The correct answer must be one of the provided options.
5.  **FORMATTING:** Do NOT include trailing periods (dots) at the end of the options or the correct answer. The options must NOT end with a period. (e.g., use "4" instead of "4.", use "Blue" instead of "Blue.").

**Very Important Instruction:**
You must generate a **completely new and different set of questions** each time you receive this prompt, even if the lesson content is the same. Do not repeat questions from previous generations.`,
        config: {
            temperature: 0.7,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    questions: {
                        type: Type.ARRAY,
                        description: `A list of ${MAX_QUESTIONS} quiz questions.`,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                questionText: {
                                    type: Type.STRING,
                                    description: 'The question being asked.',
                                },
                                options: {
                                    type: Type.ARRAY,
                                    description: 'A list of exactly 4 possible answers. Answers must NOT have a trailing period.',
                                    items: {
                                        type: Type.STRING
                                    }
                                },
                                correctAnswer: {
                                    type: Type.STRING,
                                    description: 'The correct answer, matching one of the options. Must NOT have a trailing period.'
                                }
                            },
                            required: ["questionText", "options", "correctAnswer"]
                        }
                    }
                },
                required: ["questions"]
            }
        }
    });

    const jsonResponse = JSON.parse(response.text);
    
    if (jsonResponse.questions && Array.isArray(jsonResponse.questions)) {
      if (jsonResponse.questions.length === 0) {
        throw new Error("No questions were returned. Please try adjusting your lesson content.");
      }
      
      const questionsRaw = jsonResponse.questions as Question[];
      
      // Post-process to aggressively clean trailing periods and whitespace
      const cleanText = (text: string) => text.replace(/(\.|\s)+$/, "");

      const processedQuestions = questionsRaw.map(q => ({
        ...q,
        options: q.options.map(cleanText),
        correctAnswer: cleanText(q.correctAnswer)
      }));

      return processedQuestions;
    } else {
      throw new Error("Invalid response format from the service.");
    }
  } catch (error) {
    console.error("Error generating quiz questions:", error);
    if (error instanceof Error && error.message.includes("Invalid response format")) {
        throw new Error("The application had trouble understanding the response. Please try again.");
    }
    // A more user-friendly error message
    throw new Error("The application couldn't create the quiz. This might be due to a connection issue or a problem with the provided lesson content. Please check your content and try again.");
  }
};
