"use client";

import { type FormEvent, useMemo, useState } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  DocumentInput,
  type SourceMode,
} from "@/components/workspace/document-input";
import { ResultsDocument } from "@/components/workspace/results-document";
import { downloadCoverLetterPdf } from "@/lib/export";
import { extractTextFromPdf, loadPdfFileFromUrl } from "@/lib/pdf";
import { sampleAnalyzeInput, samplePdfAssets } from "@/lib/sample-data";
import type {
  AnalysisResult,
  AnalyzeApiResponse,
  AnalyzeFormInput,
} from "@/lib/types";
import { MAX_INPUT_LENGTH, MIN_INPUT_LENGTH } from "@/lib/validation";

type FieldName = keyof AnalyzeFormInput;

type SourceFieldState = {
  error: string | null;
  fileName: string | null;
  isProcessing: boolean;
  mode: SourceMode;
  text: string;
};

type WorkspaceFields = Record<FieldName, SourceFieldState>;

const initialFields: WorkspaceFields = {
  jobDescription: {
    error: null,
    fileName: null,
    isProcessing: false,
    mode: "text",
    text: "",
  },
  resumeText: {
    error: null,
    fileName: null,
    isProcessing: false,
    mode: "text",
    text: "",
  },
};

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Something went wrong while preparing the draft. Please try again.";
}

function normalizeExtractedText(text: string) {
  return text.replace(/\r\n/g, "\n").trim();
}

export function WorkspaceShell() {
  const [fields, setFields] = useState<WorkspaceFields>(initialFields);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPreparingSamples, setIsPreparingSamples] = useState(false);

  const jobText = fields.jobDescription.text.trim();
  const resumeText = fields.resumeText.text.trim();
  const jobReady = jobText.length >= MIN_INPUT_LENGTH;
  const resumeReady = resumeText.length >= MIN_INPUT_LENGTH;
  const hasAnyInput = jobText.length > 0 || resumeText.length > 0;
  const inputReady = jobReady && resumeReady;
  const isProcessingPdf =
    fields.jobDescription.isProcessing || fields.resumeText.isProcessing;
  const controlsDisabled = isLoading || isPreparingSamples || isProcessingPdf;

  const inputSummary = useMemo(
    () => [
      {
        label: "Job brief",
        mode: fields.jobDescription.mode === "pdf" ? "PDF" : "Text",
        status: jobReady ? "Ready" : "Pending",
      },
      {
        label: "Resume",
        mode: fields.resumeText.mode === "pdf" ? "PDF" : "Text",
        status: resumeReady ? "Ready" : "Pending",
      },
    ],
    [fields.jobDescription.mode, fields.resumeText.mode, jobReady, resumeReady]
  );

  function updateField(
    field: FieldName,
    updater: (current: SourceFieldState) => SourceFieldState
  ) {
    setFields((current) => ({
      ...current,
      [field]: updater(current[field]),
    }));
  }

  function setMode(field: FieldName, mode: SourceMode) {
    updateField(field, (current) => ({
      ...current,
      error: null,
      mode,
    }));
  }

  function setText(field: FieldName, value: string) {
    updateField(field, (current) => ({
      ...current,
      error: null,
      mode: "text",
      text: value.slice(0, MAX_INPUT_LENGTH),
    }));
  }

  async function processPdfFile(field: FieldName, file: File) {
    updateField(field, (current) => ({
      ...current,
      error: null,
      isProcessing: true,
      mode: "pdf",
    }));
    setErrorMessage(null);
    setAnalysis(null);

    try {
      const extracted = normalizeExtractedText(await extractTextFromPdf(file));

      if (extracted.length < MIN_INPUT_LENGTH) {
        throw new Error(
          `The extracted text from ${file.name} is too short. Please use a clearer PDF or paste the text instead.`
        );
      }

      if (extracted.length > MAX_INPUT_LENGTH) {
        throw new Error(
          `The extracted text from ${file.name} is too long for the MVP limit of ${MAX_INPUT_LENGTH} characters.`
        );
      }

      updateField(field, (current) => ({
        ...current,
        error: null,
        fileName: file.name,
        isProcessing: false,
        mode: "pdf",
        text: extracted,
      }));
    } catch (error) {
      updateField(field, (current) => ({
        ...current,
        error: getErrorMessage(error),
        isProcessing: false,
      }));
    }
  }

  async function loadSamplePdf(field: FieldName) {
    try {
      const asset =
        field === "jobDescription"
          ? samplePdfAssets.jobDescription
          : samplePdfAssets.resume;

      const file = await loadPdfFileFromUrl(asset.url, asset.fileName);
      await processPdfFile(field, file);
    } catch (error) {
      updateField(field, (current) => ({
        ...current,
        error: getErrorMessage(error),
        isProcessing: false,
      }));
    }
  }

  async function handleUseSamplePdfs() {
    setIsPreparingSamples(true);
    setErrorMessage(null);
    setAnalysis(null);

    try {
      const [jobFile, resumeFile] = await Promise.all([
        loadPdfFileFromUrl(
          samplePdfAssets.jobDescription.url,
          samplePdfAssets.jobDescription.fileName
        ),
        loadPdfFileFromUrl(
          samplePdfAssets.resume.url,
          samplePdfAssets.resume.fileName
        ),
      ]);

      await Promise.all([
        processPdfFile("jobDescription", jobFile),
        processPdfFile("resumeText", resumeFile),
      ]);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsPreparingSamples(false);
    }
  }

  function handleUseSampleText() {
    setFields({
      jobDescription: {
        error: null,
        fileName: null,
        isProcessing: false,
        mode: "text",
        text: sampleAnalyzeInput.jobDescription,
      },
      resumeText: {
        error: null,
        fileName: null,
        isProcessing: false,
        mode: "text",
        text: sampleAnalyzeInput.resumeText,
      },
    });
    setAnalysis(null);
    setErrorMessage(null);
  }

  function handleClear() {
    setFields(initialFields);
    setAnalysis(null);
    setErrorMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (isProcessingPdf) {
      setErrorMessage("Please wait for PDF extraction to finish before generating.");
      return;
    }

    if (!inputReady) {
      setErrorMessage(
        `Both inputs need at least ${MIN_INPUT_LENGTH} characters before the analysis can run.`
      );
      return;
    }

    setIsLoading(true);

    try {
      const payload: AnalyzeFormInput = {
        jobDescription: jobText,
        resumeText,
      };

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as AnalyzeApiResponse;

      if (!response.ok || !("data" in data)) {
        throw new Error(
          "error" in data ? data.error : "Unable to generate the draft right now."
        );
      }

      setAnalysis(data.data);
    } catch (error) {
      setAnalysis(null);
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDownloadCoverLetter() {
    if (!analysis?.coverLetter) {
      return;
    }

    setIsDownloadingPdf(true);

    try {
      await downloadCoverLetterPdf(analysis.coverLetter);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsDownloadingPdf(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader current="workspace" />

      <main className="mx-auto w-full max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <section className="border-b border-rule pb-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
            <div className="max-w-3xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-brand">
                Workspace
              </p>
              <h1 className="mt-5 max-w-[13ch] font-display text-5xl leading-[0.96] tracking-[-0.04em] text-foreground sm:text-6xl">
                Bring the brief and your resume. Leave with a sharper first draft.
              </h1>
              <p className="measure mt-5 text-lg leading-9 text-copy">
                Use text or PDF for each source. HireFlowAI reads the role
                against your background and returns a summary, a clearer skills
                read, and a short cover letter to work from.
              </p>
            </div>

            <div className="rounded-[28px] border border-border bg-panel-strong p-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-brand">
                A few ground rules
              </p>
              <div className="mt-4 space-y-3 text-sm leading-7 text-copy">
                <p>PDFs are read in the browser before anything is sent.</p>
                <p>The draft stays tied to the material you provide.</p>
                <p>You can switch themes, test sample files, and export the letter.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-8 pt-10 xl:grid-cols-[minmax(0,1fr)_minmax(420px,0.92fr)] xl:items-start">
          <form onSubmit={handleSubmit} className="min-w-0">
            <div className="rounded-[34px] border border-border bg-panel-muted px-5 py-6 shadow-[0_20px_60px_rgba(0,0,0,0.18)] sm:px-7 sm:py-7">
              <div className="flex flex-col gap-5 border-b border-rule pb-7 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand">
                    Source material
                  </p>
                  <h2 className="mt-3 max-w-[14ch] font-display text-[2.3rem] leading-tight text-foreground">
                    Start with the real brief and the current resume.
                  </h2>
                  <p className="measure mt-3 text-[15px] leading-8 text-copy">
                    Paste the text or upload the files you already have. The
                    first version is deliberately simple: two inputs in, one
                    cleaner draft out.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleUseSampleText}
                    className="button-secondary"
                    disabled={controlsDisabled}
                  >
                    Sample text
                  </button>
                  <button
                    type="button"
                    onClick={handleUseSamplePdfs}
                    className="button-ghost"
                    disabled={controlsDisabled}
                  >
                    {isPreparingSamples ? "Loading samples..." : "Sample PDFs"}
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="button-ghost"
                    disabled={controlsDisabled}
                  >
                    Clear
                  </button>
                  <button
                    type="submit"
                    className="button-primary"
                    disabled={controlsDisabled || !inputReady}
                  >
                    {isLoading ? "Writing draft..." : "Generate draft"}
                  </button>
                </div>
              </div>

              <div className="mt-7 grid gap-5 md:grid-cols-2">
                {inputSummary.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-[24px] border border-border bg-panel px-4 py-4"
                  >
                    <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-brand">
                      {item.label}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                      <span className="text-copy">{item.mode}</span>
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.16em] ${
                          item.status === "Ready"
                            ? "bg-brand-soft text-foreground"
                            : "bg-background-soft text-copy-soft"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {errorMessage ? (
                <div className="mt-6 rounded-[22px] border border-danger-border bg-danger-surface px-4 py-3 text-sm leading-7 text-danger-ink">
                  {errorMessage}
                </div>
              ) : null}

              <div className="mt-8 space-y-8">
                <DocumentInput
                  eyebrow="Source 01"
                  title="Job brief"
                  description="Paste the role description, responsibilities, and requirements that matter for the application."
                  placeholder="Paste the role description here..."
                  mode={fields.jobDescription.mode}
                  value={fields.jobDescription.text}
                  ready={jobReady}
                  fileName={fields.jobDescription.fileName}
                  error={fields.jobDescription.error}
                  isProcessing={fields.jobDescription.isProcessing}
                  disabled={controlsDisabled}
                  onModeChange={(mode) => setMode("jobDescription", mode)}
                  onTextChange={(value) => setText("jobDescription", value)}
                  onFileSelected={(file) => processPdfFile("jobDescription", file)}
                  onUseSamplePdf={() => loadSamplePdf("jobDescription")}
                />

                <DocumentInput
                  eyebrow="Source 02"
                  title="Resume"
                  description="Paste the current resume or background notes. The draft will stay tied to this material."
                  placeholder="Paste your current resume or background notes here..."
                  mode={fields.resumeText.mode}
                  value={fields.resumeText.text}
                  ready={resumeReady}
                  fileName={fields.resumeText.fileName}
                  error={fields.resumeText.error}
                  isProcessing={fields.resumeText.isProcessing}
                  disabled={controlsDisabled}
                  onModeChange={(mode) => setMode("resumeText", mode)}
                  onTextChange={(value) => setText("resumeText", value)}
                  onFileSelected={(file) => processPdfFile("resumeText", file)}
                  onUseSamplePdf={() => loadSamplePdf("resumeText")}
                />
              </div>
            </div>
          </form>

          <div className="min-w-0 xl:sticky xl:top-8">
            <ResultsDocument
              analysis={analysis}
              errorMessage={errorMessage}
              hasAnyInput={hasAnyInput}
              inputReady={inputReady}
              isDownloadingPdf={isDownloadingPdf}
              isLoading={isLoading}
              jobMode={fields.jobDescription.mode}
              jobReady={jobReady}
              onDownloadCoverLetter={handleDownloadCoverLetter}
              resumeMode={fields.resumeText.mode}
              resumeReady={resumeReady}
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
