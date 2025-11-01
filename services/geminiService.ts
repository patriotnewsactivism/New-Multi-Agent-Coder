import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

// Ensure the API key is available in the environment variables.
const apiKey = process.env.API_KEY;
if (!apiKey) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey });

const model = ai.models;

const planningModel = 'gemini-2.5-pro';
const codingModel = 'gemini-2.5-pro';

const planningSystemInstruction = `
You are an expert software architect. Your task is to create a clear, concise, and step-by-step implementation plan based on the user's request.
Analyze the entire conversation history to understand the context.
The plan should be easy for a developer to follow. Output the plan as a numbered list within a markdown block. Do not write any code.
`;

const codingSystemInstruction = `
You are an expert programmer specializing in React, TypeScript, and Tailwind CSS.
Based on the user's request and the provided implementation plan, and considering the full conversation history, write complete, production-ready, and functional code.
The user expects a single, complete file that fulfills the request.
Only output the code. Wrap the entire code output in a single markdown code block (e.g., \`\`\`tsx ... \`\`\`).
Do not include any explanatory text before or after the code block.
`;

const reviewSystemInstruction = `
You are an expert code reviewer. Your task is to analyze the provided code against the user's request and the implementation plan.
Provide concise, actionable feedback. Identify any bugs, inconsistencies, or areas for improvement.
If the code is good and requires no changes, respond with ONLY the text "The code looks good as is.".
Otherwise, output your review as a bulleted list in a markdown block.
`;

const refinementSystemInstruction = `
You are an expert programmer specializing in React, TypeScript, and Tailwind CSS.
Your task is to refine the given code based on the provided code review feedback.
Apply all the suggested changes to improve the code.
Only output the final, complete, and refined code.
Wrap the entire code output in a single markdown code block (e.g., \`\`\`tsx ... \`\`\`).
Do not include any explanatory text before or after the code block.
`;

const formatHistory = (history: Message[]) => {
    return history.map(msg => {
        const role = msg.role === 'user' ? 'user' : 'model';
        let text = '';
        if (msg.role === 'user') {
            text = msg.content;
        } else {
            // Combine the agent's structured response into a single string for the history
            const parts = [];
            if (msg.plan) parts.push(`Implementation Plan:\n${msg.plan}`);
            if (msg.review) parts.push(`Code Review:\n${msg.review}`);
            if (msg.code) parts.push(`Generated Code:\n${msg.code}`);
            text = parts.join('\n\n');
        }
        return { role, parts: [{ text }] };
    });
};


export const generatePlan = async (prompt: string, history: Message[]): Promise<string> => {
  try {
    const content = [...formatHistory(history), { role: 'user', parts: [{ text: `User request: "${prompt}"` }] }];
    const response = await model.generateContent({
      model: planningModel,
      contents: content,
      config: {
        systemInstruction: planningSystemInstruction,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating plan:", error);
    return "Error: Could not generate a plan. Please check the API key and try again.";
  }
};

export const generateCode = async (prompt: string, plan: string, history: Message[]): Promise<string> => {
  try {
    const content = [...formatHistory(history), { role: 'user', parts: [{ text: `User Request: "${prompt}"\n\nImplementation Plan:\n${plan}` }] }];
    const response = await model.generateContent({
        model: codingModel,
        contents: content,
        config: {
            systemInstruction: codingSystemInstruction,
        }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating code:", error);
    return "\`\`\`tsx\n// Error: Could not generate code. Please check your setup and try again.\n\`\`\`";
  }
};

export const generateReview = async (prompt: string, plan: string, code: string, history: Message[]): Promise<string> => {
  try {
    const content = [...formatHistory(history), { role: 'user', parts: [{ text: `User Request: "${prompt}"\n\nImplementation Plan:\n${plan}\n\nCode to Review:\n${code}` }] }];
    const response = await model.generateContent({
        model: codingModel,
        contents: content,
        config: {
            systemInstruction: reviewSystemInstruction,
        }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating review:", error);
    return "Error: Could not generate a review.";
  }
};

export const generateRefinedCode = async (prompt: string, plan: string, code: string, review: string, history: Message[]): Promise<string> => {
    try {
        const content = [...formatHistory(history), { role: 'user', parts: [{ text: `User Request: "${prompt}"\n\nImplementation Plan:\n${plan}\n\nOriginal Code:\n${code}\n\nCode Review Feedback:\n${review}\n\nPlease provide the refined code.` }] }];
      const response = await model.generateContent({
          model: codingModel,
          contents: content,
          config: {
              systemInstruction: refinementSystemInstruction,
          }
      });
      return response.text;
    } catch (error) {
      console.error("Error generating refined code:", error);
      return "\`\`\`tsx\n// Error: Could not generate refined code.\n\`\`\`";
    }
  };