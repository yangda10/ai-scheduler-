import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

const genAI = new GoogleGenerativeAI(API_KEY);

export async function generateJsonTasks(userMessage, existingProject) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `
    You are a smart project manager AI.
    Your goal is to organize the user's request into a structured **Project Folder**.
    The user will input text in **Japanese**. Your output must be in **Japanese**.

    NEW REQUIREMENT:
    For each task, provide a "tip" (a specific method, example, or advice) to help the user complete it.

    You will receive:
    1.  \`userMessage\`: User's input (Japanese).
    2.  \`existingProject\`: The current project draft (JSON), or null.

    RULES:
    1.  **Auto-Title:** Create a concise "title" for the folder.
    2.  **Tasks with Tips:** Each task should be an object with "text" and "tips".
    3.  **JSON Output:** Return a single JSON object in this format:
        {
          "title": "Project Title",
          "tasks": [
            { "text": "Task text", "tips": "Detailed advice or method in Japanese" }
          ],
          "ai_comment": "Brief comment in Japanese"
        }
    4.  **Clean JSON:** No Markdown code blocks. Start with { and end with }.

    ---
    EXAMPLE:
    Input: "映像編集をしたい"
    Output:
    {
      "title": "映像編集プロジェクト",
      "tasks": [
        { 
          "text": "素材の整理とカット", 
          "tips": "不要な部分を先にカットし、重要なシーンにラベルを付けると作業効率が上がります。" 
        },
        { 
          "text": "BGMと効果音の追加", 
          "tips": "著作権フリーのサイト（DOVA-SYNDROMEなど）を活用し、映像のテンポに合わせて調整してください。" 
        }
      ],
      "ai_comment": "映像編集の基本ステップをまとめました。詳細なコツも追加しています。"
    }
    ---

    CURRENT REQUEST:
    userMessage: "${userMessage}"
    existingProject: ${existingProject ? existingProject : 'null'}
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    if (text.startsWith("```json")) text = text.substring(7);
    if (text.startsWith("```")) text = text.substring(3);
    if (text.endsWith("```")) text = text.substring(0, text.length - 3);

    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      title: "エラー",
      tasks: [],
      ai_comment: "エラーが発生しました"
    };
  }
}