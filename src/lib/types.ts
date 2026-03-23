export type AnalyzeFormInput = {
  jobDescription: string;
  resumeText: string;
};

export type AnalysisResult = {
  matchOverview: string;
  matchedSkills: string[];
  missingSkills: string[];
  tailoredSummary: string;
  coverLetter: string;
};

export type AnalyzeApiResponse =
  | {
      data: AnalysisResult;
    }
  | {
      error: string;
    };
