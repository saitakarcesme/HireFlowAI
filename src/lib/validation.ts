import type { AnalysisResult, AnalyzeFormInput } from "@/lib/types";

export const MIN_INPUT_LENGTH = 60;
export const MAX_INPUT_LENGTH = 12000;

export const ANALYSIS_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    matchOverview: {
      type: "string",
      description:
        "A concise overview of fit, including an overall impression and the strongest evidence from the resume.",
    },
    matchedSkills: {
      type: "array",
      items: {
        type: "string",
      },
      description:
        "Skills or strengths that are clearly supported by the candidate background and relevant to the role.",
    },
    missingSkills: {
      type: "array",
      items: {
        type: "string",
      },
      description:
        "Gaps, weaker areas, or missing requirements. Return an empty array when there are no material gaps.",
    },
    tailoredSummary: {
      type: "string",
      description:
        "An ATS-friendly professional summary tailored to the target role using only truthful details from the input.",
    },
    coverLetter: {
      type: "string",
      description:
        "A short, polished cover letter grounded only in the provided background information.",
    },
  },
  required: [
    "matchOverview",
    "matchedSkills",
    "missingSkills",
    "tailoredSummary",
    "coverLetter",
  ],
} as const;

type ValidationResult =
  | {
      success: true;
      data: AnalyzeFormInput;
    }
  | {
      success: false;
      message: string;
    };

function normalizeText(value: string) {
  return value.replace(/\r\n/g, "\n").trim();
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export function validateAnalyzeInput(payload: unknown): ValidationResult {
  if (!payload || typeof payload !== "object") {
    return {
      success: false,
      message: "Please provide a job description and resume text.",
    };
  }

  const { jobDescription, resumeText } = payload as Partial<AnalyzeFormInput>;

  if (typeof jobDescription !== "string" || typeof resumeText !== "string") {
    return {
      success: false,
      message: "Both inputs must be plain text.",
    };
  }

  const normalizedJobDescription = normalizeText(jobDescription);
  const normalizedResumeText = normalizeText(resumeText);

  if (normalizedJobDescription.length < MIN_INPUT_LENGTH) {
    return {
      success: false,
      message: `The job description should be at least ${MIN_INPUT_LENGTH} characters.`,
    };
  }

  if (normalizedResumeText.length < MIN_INPUT_LENGTH) {
    return {
      success: false,
      message: `The resume or background should be at least ${MIN_INPUT_LENGTH} characters.`,
    };
  }

  if (normalizedJobDescription.length > MAX_INPUT_LENGTH) {
    return {
      success: false,
      message: `The job description cannot exceed ${MAX_INPUT_LENGTH} characters.`,
    };
  }

  if (normalizedResumeText.length > MAX_INPUT_LENGTH) {
    return {
      success: false,
      message: `The resume or background cannot exceed ${MAX_INPUT_LENGTH} characters.`,
    };
  }

  return {
    success: true,
    data: {
      jobDescription: normalizedJobDescription,
      resumeText: normalizedResumeText,
    },
  };
}

export function isAnalysisResult(value: unknown): value is AnalysisResult {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<AnalysisResult>;

  return (
    typeof candidate.matchOverview === "string" &&
    isStringArray(candidate.matchedSkills) &&
    isStringArray(candidate.missingSkills) &&
    typeof candidate.tailoredSummary === "string" &&
    typeof candidate.coverLetter === "string"
  );
}

export function normalizeAnalysisResult(result: AnalysisResult): AnalysisResult {
  return {
    matchOverview: result.matchOverview.trim(),
    matchedSkills: result.matchedSkills
      .map((skill) => skill.trim())
      .filter(Boolean),
    missingSkills: result.missingSkills
      .map((skill) => skill.trim())
      .filter(Boolean),
    tailoredSummary: result.tailoredSummary.trim(),
    coverLetter: result.coverLetter.trim(),
  };
}
