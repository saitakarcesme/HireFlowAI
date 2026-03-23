import type { AnalyzeFormInput } from "@/lib/types";
import { ANALYSIS_JSON_SCHEMA } from "@/lib/validation";

type GeminiErrorResponse = {
  error?: {
    code?: number;
    message?: string;
    status?: string;
    details?: Array<{
      reason?: string;
    }>;
  };
};

type GeminiSuccessResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
};

const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

export class GeminiApiError extends Error {
  constructor(
    message: string,
    readonly status?: string,
    readonly reason?: string
  ) {
    super(message);
    this.name = "GeminiApiError";
  }
}

function getGeminiApiKey() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY.");
  }

  return apiKey;
}

function buildPrompt({ jobDescription, resumeText }: AnalyzeFormInput) {
  return [
    "You are HireFlowAI, an expert resume strategist for job applications.",
    "Analyze the candidate background against the job description and return only valid JSON that matches the provided schema.",
    "Do not invent companies, timelines, degrees, certifications, or tools that are not supported by the input.",
    "Use direct, professional language that feels appropriate for a real hiring product.",
    "The tailoredSummary must be ATS-friendly and written as the top-of-resume professional summary.",
    "The coverLetter should be concise, polished, and grounded in the candidate's actual experience.",
    "Format long-form string fields as short readable paragraphs, using blank lines between paragraphs when natural.",
    "If the input is incomplete, acknowledge uncertainty in the matchOverview instead of fabricating details.",
    "Keep arrays concise and useful. Return an empty array for missingSkills only when there are no meaningful gaps.",
    "",
    "Job Description:",
    jobDescription,
    "",
    "Candidate Resume / Background:",
    resumeText,
  ].join("\n");
}

export async function generateHireFlowAnalysis(input: AnalyzeFormInput) {
  const apiKey = getGeminiApiKey();
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${DEFAULT_GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      cache: "no-store",
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: buildPrompt(input),
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          responseJsonSchema: ANALYSIS_JSON_SCHEMA,
        },
      }),
    }
  );

  const data = (await response.json()) as GeminiSuccessResponse &
    GeminiErrorResponse;

  if (!response.ok) {
    throw new GeminiApiError(
      data.error?.message ?? "Gemini request failed.",
      data.error?.status,
      data.error?.details?.find((detail) => detail.reason)?.reason
    );
  }

  const text = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return JSON.parse(text) as unknown;
}
