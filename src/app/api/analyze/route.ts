import { NextResponse } from "next/server";
import { GeminiApiError, generateHireFlowAnalysis } from "@/lib/gemini";
import {
  isAnalysisResult,
  normalizeAnalysisResult,
  validateAnalyzeInput,
} from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = validateAnalyzeInput(await request.json());

    if (!payload.success) {
      return NextResponse.json({ error: payload.message }, { status: 400 });
    }

    const parsed = await generateHireFlowAnalysis(payload.data);

    if (!isAnalysisResult(parsed)) {
      throw new Error("The model returned an invalid result shape.");
    }

    return NextResponse.json({
      data: normalizeAnalysisResult(parsed),
    });
  } catch (error) {
    console.error("HireFlowAI analyze route failed:", error);

    const message = (() => {
      if (error instanceof Error && error.message === "Missing GEMINI_API_KEY.") {
        return "GEMINI_API_KEY is not configured. Add it to your environment before generating results.";
      }

      if (
        error instanceof GeminiApiError &&
        (error.reason === "API_KEY_INVALID" ||
          error.message.includes("API key not valid"))
      ) {
        return "The configured Gemini API key is invalid. Replace GEMINI_API_KEY in .env.local with a valid key from Google AI Studio, then restart the app.";
      }

      if (error instanceof GeminiApiError && error.message) {
        return `Gemini API error: ${error.message}`;
      }

      return "We couldn't generate the tailored draft right now. Please try again.";
    })();

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
