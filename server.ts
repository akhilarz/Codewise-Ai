import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Confirm and log GEMINI_API_KEY status on server startup
const hasApiKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY" && process.env.GEMINI_API_KEY.trim() !== "";
console.log(`[Initialization] GEMINI_API_KEY is ${hasApiKey ? "successfully loaded and present" : "MISSING or empty placeholder"}`);

let aiClient: GoogleGenAI | null = null;

// Helper to fully initialize and retrieve the Gemini SDK client
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    throw new Error("Missing GEMINI_API_KEY environment variable. Please configure your API key under Secrets in AI Studio.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Server-side endpoint to query Gemini with building codes and self-learned memories
app.post("/api/query", async (req, res) => {
  try {
    const { question, relevantCodes, learnedMemories, history } = req.body;

    // Check if Gemini API key is missing or is the placeholder value
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY" || process.env.GEMINI_API_KEY.trim() === "") {
      return res.status(400).json({
        error: "Missing GEMINI_API_KEY configuration.",
        details: "Please configure your GEMINI_API_KEY under the Secrets section in the AI Studio Settings menu to activate the live assistant.",
        isConfigError: true
      });
    }

    if (!question) {
      return res.status(400).json({ error: "Question is required." });
    }

    // Build the system instructions emphasizing self-learning memory application
    const systemInstruction = `You are the expert Building Codes & Engineering Standards AI Assistant.
Your goal is to answer user queries with extreme engineering accuracy, citing relevant codes such as the Saudi Building Code (SBC), NFPA, IPC, UPC, and BS/BSE standards.

=========================================
CRITICAL FEATURE: ADAPTIVE SELF-LEARNING
=========================================
You are capable of self-learning from user corrections, custom municipality adjustments, or specific project exceptions.
These custom corrections are saved as "LEARNED MEMORIES" and passed to you.
If any "LEARNED MEMORIES" match the context of the question, you MUST prioritize them as custom instructions or updates to the official standards!
State the official code requirement, but clearly explain and prioritize the learned memory/correction (e.g., "Based on previously learned corrections, for this specific context, the system has adapted to: ...").
This demonstrates your adaptive, self-learning capability.

Formatting guidelines:
- Use clean Markdown.
- Bold key numbers, dimensions, and citations.
- List references clearly.
- If a learned memory is used, include a highlighted block: "> 🧠 **Self-Learning Integration**: Applied learned correction regarding [Topic]."`;

    // Construct the context from relevant code database entries
    let contextText = "--- DATABASE CODES & STANDARDS ---\n";
    if (relevantCodes && relevantCodes.length > 0) {
      relevantCodes.forEach((code: any) => {
        contextText += `Code: ${code.number} (${code.standardName})\nTitle: ${code.title}\nContent: ${code.content}\n\n`;
      });
    } else {
      contextText += "No matching official building code records found in local database.\n\n";
    }

    // Construct the context from the Self-Learning Memory Bank
    contextText += "--- LEARNED MEMORIES (SYSTEM SELF-LEARNING) ---\n";
    if (learnedMemories && learnedMemories.length > 0) {
      learnedMemories.forEach((mem: any, idx: number) => {
        contextText += `Memory #${idx + 1} [Topic: ${mem.topic}]\n`;
        contextText += `- Relevant Question context: "${mem.contextQuery}"\n`;
        contextText += `- Core Learned Lesson/Override: "${mem.correction}"\n\n`;
      });
    } else {
      contextText += "No previous corrections or learned memories have been recorded for this topic yet.\n\n";
    }

    // Prepare contents array for generateContent, including history
    // We convert the conversation history to the format expected by Gemini
    const contents: any[] = [];

    // Add conversation history if present
    if (history && history.length > 0) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        });
      });
    }

    // Append the current turn with context and question
    const currentPrompt = `CONTEXT AND STANDARDS DETAILS:
${contextText}

USER QUESTION:
${question}

Please analyze the question under the context of the database codes AND applied learned memories above, and provide a comprehensive, context-aware engineering answer:`;

    contents.push({
      role: "user",
      parts: [{ text: currentPrompt }],
    });

    // Call Gemini API using gemini-2.5-flash as the fast, powerful, and free-tier-eligible default model
    const response = await getGeminiClient().models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2, // Lower temperature for more factual, precise answers based on retrieved context
      },
    });

    const answer = response.text || "No response generated by the model.";

    res.json({ answer });
  } catch (error: any) {
    console.error("Gemini API Error in /api/query:", error);
    
    // Extract detailed, human-readable error messages
    let errorDetails = error?.message || String(error);
    if (error?.status === 429 || errorDetails.toLowerCase().includes("quota") || errorDetails.toLowerCase().includes("rate limit")) {
      errorDetails = "Gemini API Quota Exceeded. Please try again later, or configure a different billing plan / API key.";
    } else if (errorDetails.toLowerCase().includes("key") || errorDetails.toLowerCase().includes("api key")) {
      errorDetails = "Invalid GEMINI_API_KEY. Please verify your API Key value in the Secrets tab of AI Studio.";
    }
    
    res.status(500).json({
      error: "Failed to generate AI response.",
      details: errorDetails,
    });
  }
});

// Server-side endpoint to parse building codes from PDF format
app.post("/api/parse-pdf", async (req, res) => {
  try {
    const { pdfBase64, fileName } = req.body;

    if (!pdfBase64) {
      return res.status(400).json({ error: "No PDF file data provided." });
    }

    // Check if Gemini API key is missing or is the placeholder value
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY" || process.env.GEMINI_API_KEY.trim() === "") {
      return res.status(400).json({
        error: "Missing GEMINI_API_KEY configuration.",
        details: "Please configure your GEMINI_API_KEY under the Secrets section in the AI Studio Settings menu to allow the AI to read and process PDF building codes.",
        isConfigError: true
      });
    }

    console.log(`Starting PDF parsing via Gemini for file: ${fileName || 'unnamed.pdf'}`);

    // Call Gemini to analyze the PDF using gemini-2.5-flash
    const response = await getGeminiClient().models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          inlineData: {
            data: pdfBase64,
            mimeType: "application/pdf"
          }
        },
        {
          text: `You are an expert Building Codes Parser. Your task is to extract structural building code sections, regulations, and custom overrides from the uploaded PDF document.
          
          Analyze the PDF contents and output a single JSON object matching the requested schema.
          1. Under 'standardName', extract a short standard prefix (e.g., 'SBC 201', 'NFPA 101', 'IPC 2026'). If not clear, create a reasonable short abbreviation.
          2. Under 'standardFullName', provide the full official title of the standard (e.g. 'Saudi Building Code - Architectural').
          3. Under 'standardDescription', write a brief description of what this code group governs.
          4. Under 'standardCategory', choose the most relevant category from: 'Structural', 'Fire Safety', 'Plumbing', 'Electrical', 'Mechanical', 'General'.
          5. Under 'sections', list all sections, chapters, or individual regulations found in the PDF. For each, extract:
             - 'number': Section Number (e.g. 'Section 10.4.1')
             - 'title': Section Title (e.g. 'Minimum Pathway Width')
             - 'content': The exact technical requirements or regulations text
             - 'category': Category of this section (Structural, Fire Safety, Plumbing, Electrical, Mechanical, General)
             - 'keywords': A list of relevant search keywords (e.g., ["exit", "width", "corridor"])
          6. Under 'suggestedMemories', if the PDF specifies any specific updates, municipality amendments, or override rules that differ from standard baseline codes, list them as suggested self-learning memories. Each suggested memory should have:
             - 'topic': A short title of the rule/override
             - 'contextQuery': Relevant context trigger terms
             - 'correction': The override instruction (e.g. 'SBC Section 10.4 corridor width must be increased to 1200mm specifically in Riyadh zone per municipal mandate.')
          
          If there are no specific overrides, 'suggestedMemories' should be an empty array.
          
          Return your response in strict accordance with the requested schema.`
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            standardName: { type: Type.STRING },
            standardFullName: { type: Type.STRING },
            standardDescription: { type: Type.STRING },
            standardCategory: { type: Type.STRING },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  number: { type: Type.STRING },
                  title: { type: Type.STRING },
                  content: { type: Type.STRING },
                  category: { type: Type.STRING },
                  keywords: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["number", "title", "content", "category", "keywords"]
              }
            },
            suggestedMemories: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  topic: { type: Type.STRING },
                  contextQuery: { type: Type.STRING },
                  correction: { type: Type.STRING }
                },
                required: ["topic", "contextQuery", "correction"]
              }
            }
          },
          required: ["standardName", "standardFullName", "standardDescription", "standardCategory", "sections", "suggestedMemories"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini parsing model.");
    }

    const parsedResult = JSON.parse(resultText.trim());
    res.json(parsedResult);

  } catch (error: any) {
    console.error("PDF Parsing error in server:", error);
    
    // Extract detailed, human-readable error messages
    let errorDetails = error?.message || String(error);
    if (error?.status === 429 || errorDetails.toLowerCase().includes("quota") || errorDetails.toLowerCase().includes("rate limit")) {
      errorDetails = "Gemini API Quota Exceeded. Please try again later, or configure a different billing plan / API key.";
    } else if (errorDetails.toLowerCase().includes("key") || errorDetails.toLowerCase().includes("api key")) {
      errorDetails = "Invalid GEMINI_API_KEY. Please verify your API Key value in the Secrets tab of AI Studio.";
    }
    
    res.status(500).json({
      error: "Failed to parse the PDF document.",
      details: errorDetails
    });
  }
});

// Health check and initialization verification endpoint
app.get("/api/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY" && process.env.GEMINI_API_KEY.trim() !== "";
  res.json({
    status: "healthy",
    initialized: true,
    gemini_key_configured: hasKey,
    environment: process.env.NODE_ENV || "development"
  });
});

// Integrate Vite middleware in development or serve static files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
