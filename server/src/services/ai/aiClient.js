import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../../config/env.js";

if (!env.geminiKey) {
  throw new Error("GEMINI_API_KEY is missing in environment variables");
}

const genAI = new GoogleGenerativeAI(env.geminiKey);

const primaryModel =
  env.geminiModel ||
  process.env.GEMINI_MODEL ||
  "gemini-3.5-flash-lite";

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const getStatus = (error) => {
  if (error?.status) return Number(error.status);

  const message = String(error?.message || error);
  const match = message.match(/\[(\d{3})\s/);

  return match ? Number(match[1]) : 0;
};

const discoverModels = async () => {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${env.geminiKey}`
    );

    if (!response.ok) {
      throw new Error(`Model discovery failed: HTTP ${response.status}`);
    }

    const data = await response.json();

    const available = (data.models || [])
      .filter((item) =>
        item.supportedGenerationMethods?.includes("generateContent")
      )
      .map((item) => item.name.replace(/^models\//, ""))
      .filter((name) => name.startsWith("gemini-"));

    const preferred = available
      .filter((name) => /flash/i.test(name))
      .sort((a, b) => {
        const aLite = /lite/i.test(a) ? 0 : 1;
        const bLite = /lite/i.test(b) ? 0 : 1;
        return aLite - bLite;
      });

    return [...new Set([primaryModel, ...preferred])].slice(0, 4);
  } catch (error) {
    console.error(
      "[ResumeAI] Model discovery warning:",
      error.message
    );

    return [
      primaryModel,
      "gemini-3.8-flash",
      "gemini-3.5-flash-lite",
    ].filter((value, index, array) =>
      array.indexOf(value) === index
    );
  }
};

export const generateAIResponse = async (prompt) => {
  const startedAt = Date.now();
  const models = await discoverModels();

  let lastError;

  for (const modelName of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(
          `[ResumeAI] Trying ${modelName} (attempt ${attempt})`
        );

        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
            maxOutputTokens: 6144,
            candidateCount: 1,
          },
        });

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        if (!responseText?.trim()) {
          throw new Error("AI returned an empty response");
        }

        console.log(
          `[ResumeAI] Success: ${modelName} in ${
            ((Date.now() - startedAt) / 1000).toFixed(2)
          } seconds`
        );

        return responseText.trim();
      } catch (error) {
        lastError = error;
        const status = getStatus(error);

        console.error(
          `[ResumeAI] ${modelName} failed (HTTP ${status}):`,
          String(error.message || error).slice(0, 500)
        );

        if (status === 503 || status === 500 || status === 408) {
          if (attempt < 2) {
            await sleep(2000);
            continue;
          }
        }

        if (status === 429 || status === 503 ||
            status === 500 || status === 408) {
          break;
        }

        throw error;
      }
    }
  }

  throw new Error(
    `All available Gemini models failed. Last error: ${
      lastError?.message || "Unknown AI error"
    }`
  );
};
