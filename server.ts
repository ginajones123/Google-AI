import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Lazy/safe initialization for Gemini AI client
function getGeminiClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
  });
});

// AI Dataset Insights Endpoint
app.post("/api/gemini/insights", async (req, res) => {
  try {
    const { datasetSummary, sampleRows, columnDetails } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(200).json({
        success: false,
        message: "Gemini API key is not configured in environment.",
        insights: null,
      });
    }

    const prompt = `You are a Principal Data Scientist and Business Intelligence Analyst.
Analyze the following dataset structure, statistical summaries, and sample rows.
Generate a concise, high-value executive intelligence report.

DATASET SUMMARY:
${JSON.stringify(datasetSummary, null, 2)}

COLUMNS & TYPES:
${JSON.stringify(columnDetails, null, 2)}

SAMPLE DATA (first rows):
${JSON.stringify(sampleRows, null, 2)}

Please return a JSON object with this exact schema:
{
  "datasetTitle": "A descriptive, professional title for this dataset",
  "domain": "Domain/Industry (e.g., E-commerce, Finance, Healthcare, Logistics, etc.)",
  "executiveSummary": "2-3 sentences summarizing the purpose and core metrics of this data.",
  "keyTakeaways": [
    "Key actionable takeaway 1 with specific metrics if visible",
    "Key actionable takeaway 2",
    "Key actionable takeaway 3",
    "Key actionable takeaway 4"
  ],
  "anomalyOrRisks": [
    "Potential data quality note, outlier observation, or business risk 1",
    "Potential observation 2"
  ],
  "recommendedActionItems": [
    "Strategic recommendation 1",
    "Strategic recommendation 2"
  ],
  "suggestedQuestions": [
    "Question user can ask about this data 1",
    "Question 2",
    "Question 3"
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const text = response.text || "{}";
    const parsed = JSON.parse(text);
    return res.json({ success: true, insights: parsed });
  } catch (error: any) {
    console.error("Error generating insights:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to generate AI insights.",
    });
  }
});

// AI "Ask Your Data" Natural Language Query Endpoint
app.post("/api/gemini/query", async (req, res) => {
  try {
    const { question, datasetSummary, columnDetails, sampleRows, aggregatedStats } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(200).json({
        success: false,
        message: "Gemini API key is not configured.",
      });
    }

    const prompt = `You are an expert Data Analyst assistant helping a user explore their dataset.
Answer the user's question accurately based on the provided dataset statistics, columns, and sample records.

USER QUESTION: "${question}"

DATASET SUMMARY:
${JSON.stringify(datasetSummary, null, 2)}

COLUMN STATS & PROFILES:
${JSON.stringify(columnDetails, null, 2)}

AGGREGATED METRICS:
${JSON.stringify(aggregatedStats || {}, null, 2)}

SAMPLE ROWS:
${JSON.stringify(sampleRows, null, 2)}

Provide a direct, helpful, and data-backed response.
Return a JSON object:
{
  "answer": "Clear, markdown-formatted answer directly answering the question with quantitative numbers and facts where possible.",
  "keyMetrics": [
    { "label": "Metric Name", "value": "Metric Value" }
  ],
  "chartRecommendation": {
    "recommended": true/false,
    "chartType": "bar" | "line" | "pie" | "scatter" | "none",
    "xAxis": "column_name",
    "yAxis": "column_name",
    "description": "Why this chart answers the query"
  }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const text = response.text || "{}";
    const parsed = JSON.parse(text);
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Error answering query:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to answer query.",
    });
  }
});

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
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CSV Dashboard Studio Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
