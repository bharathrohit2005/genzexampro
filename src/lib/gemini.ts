import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export async function generateMockTest(subject: string, chapter: string, difficulty: string) {
  if (!apiKey) {
    console.warn("GEMINI_API_KEY not found. Falling back to mock data.");
    return getMockQuestions(subject, chapter, difficulty);
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a mock test for ${subject} ${chapter ? `(Chapter: ${chapter})` : ""} at a ${difficulty} difficulty level. 
      Return exactly 25 multiple choice questions. 
      Each question should have 4 options and one correct answer.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswer: { type: Type.STRING }
            },
            required: ["question", "options", "correctAnswer"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    return getMockQuestions(subject, chapter, difficulty);
  }
}

function getMockQuestions(subject: string, chapter: string, difficulty: string) {
  const templates = [
    {
      question: `What is a fundamental concept in ${subject} related to ${chapter || 'general topics'}?`,
      options: ["Option A: The first theory", "Option B: The second theory", "Option C: The third theory", "Option D: None of the above"],
      correctAnswer: "Option A: The first theory"
    },
    {
      question: `Which of these is a key characteristic of ${subject} at a ${difficulty} level?`,
      options: ["Complexity", "Simplicity", "Ambiguity", "Clarity"],
      correctAnswer: "Complexity"
    },
    {
      question: `In the context of ${chapter || subject}, what does 'X' typically represent?`,
      options: ["A variable", "A constant", "An unknown", "A result"],
      correctAnswer: "A variable"
    },
    {
      question: `How would you describe the ${difficulty} level of ${subject} exams?`,
      options: ["Challenging", "Manageable", "Intense", "Straightforward"],
      correctAnswer: "Challenging"
    },
    {
      question: `What is the primary goal of studying ${subject}?`,
      options: ["To gain knowledge", "To pass exams", "To build a career", "All of the above"],
      correctAnswer: "All of the above"
    }
  ];

  // duplicate them to reach 25
  return Array.from({ length: 25 }, (_, i) => ({
    ...templates[i % templates.length],
    question: `[Q${i + 1}] ` + templates[i % templates.length].question
  }));
}

export async function findSimilarQuestions(question: string) {
  if (!apiKey) return ["How does this relate to the core principles of the subject?"];
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Given this question: "${question}", suggest 3 similar or related questions that a student should study.`,
    });
    return response.text?.split("\n").filter(line => line.trim()) || [];
  } catch (error) {
    console.error("Gemini API Error:", error);
    return ["How does this relate to the core principles of the subject?"];
  }
}


export async function generateFlashcards(topic: string, count: number = 5) {
  if (!apiKey) {
    return Array.from({ length: count }, (_, i) => ({
      front: `${topic} Concept ${i + 1}`,
      back: `Definition or explanation of ${topic} concept ${i + 1}.`,
    }));
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate ${count} educational flashcards about ${topic}. Return exactly ${count} flashcards.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              front: { type: Type.STRING },
              back: { type: Type.STRING }
            },
            required: ["front", "back"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    return Array.from({ length: count }, (_, i) => ({
      front: `${topic} Concept ${i + 1}`,
      back: `Definition or explanation of ${topic} concept ${i + 1}.`,
    }));
  }
}
