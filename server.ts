import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with named parameters and custom header for telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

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

    // Call Gemini API using gemini-3.5-flash as the fast, powerful default text model
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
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
    res.status(500).json({
      error: "Failed to generate AI response.",
      details: error.message || String(error),
    });
  }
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
