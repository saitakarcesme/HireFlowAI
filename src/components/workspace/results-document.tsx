"use client";

import type { ReactNode } from "react";
import type { SourceMode } from "@/components/workspace/document-input";
import {
  splitCoverLetterParagraphs,
  splitReadableParagraphs,
} from "@/lib/text-formatting";
import type { AnalysisResult } from "@/lib/types";

type ResultsDocumentProps = {
  analysis: AnalysisResult | null;
  errorMessage: string | null;
  hasAnyInput: boolean;
  inputReady: boolean;
  isDownloadingPdf: boolean;
  isLoading: boolean;
  jobMode: SourceMode;
  jobReady: boolean;
  onDownloadCoverLetter: () => void;
  resumeMode: SourceMode;
  resumeReady: boolean;
};

function renderParagraphs(paragraphs: string[], className: string) {
  return paragraphs.map((paragraph, index) => (
    <p key={`${index}-${paragraph}`} className={className}>
      {paragraph}
    </p>
  ));
}

function DocumentSection({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-black/10 pt-8 first:border-t-0 first:pt-0">
      <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand">
        {eyebrow}
      </p>
      <h3 className="mt-3 max-w-[15ch] font-display text-[2rem] leading-tight text-paper-ink">
        {title}
      </h3>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

function SkillList({
  items,
  emptyMessage,
  tone,
}: {
  items: string[];
  emptyMessage: string;
  tone: "matched" | "missing";
}) {
  if (items.length === 0) {
    return (
      <p className="max-w-[40ch] text-[15px] leading-8 text-paper-copy">
        {emptyMessage}
      </p>
    );
  }

  const toneClass =
    tone === "matched"
      ? "border-skill-match-border bg-skill-match-bg"
      : "border-skill-gap-border bg-skill-gap-bg";

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className={`rounded-full border px-3 py-2 text-sm leading-5 text-paper-ink ${toneClass}`}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function SourceStatus({
  label,
  mode,
  ready,
}: {
  label: string;
  mode: SourceMode;
  ready: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-black/10 py-4 first:border-t-0 first:pt-0 last:pb-0">
      <div>
        <p className="text-sm font-medium text-paper-ink">{label}</p>
        <p className="mt-1 text-sm text-paper-copy">
          Source mode: {mode === "pdf" ? "PDF" : "Text"}
        </p>
      </div>
      <span
        className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.16em] ${
          ready
            ? "bg-brand-soft text-paper-ink"
            : "bg-paper-muted text-paper-copy"
        }`}
      >
        {ready ? "Ready" : "Pending"}
      </span>
    </div>
  );
}

function LoadingDocument() {
  return (
    <article
      className="rounded-[34px] border border-black/8 bg-paper text-paper-ink shadow-[0_30px_80px_rgba(0,0,0,0.16)]"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="border-b border-black/10 px-6 py-6 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand">
          Draft
        </p>
        <h2 className="mt-3 font-display text-[2.4rem] leading-none text-paper-ink">
          Writing the first pass
        </h2>
        <p className="measure mt-4 text-[15px] leading-8 text-paper-copy">
          HireFlowAI is reading the role against your background and drafting
          the cleanest version it can from the material you supplied.
        </p>
      </div>

      <div className="space-y-8 px-6 py-8 sm:px-8">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="space-y-3 border-t border-black/10 pt-8 first:border-t-0 first:pt-0"
          >
            <div className="h-3 w-24 animate-pulse rounded-full bg-black/8" />
            <div className="h-8 w-56 animate-pulse rounded-full bg-black/10" />
            <div className="h-4 w-full animate-pulse rounded-full bg-black/8" />
            <div className="h-4 w-11/12 animate-pulse rounded-full bg-black/8" />
            <div className="h-4 w-4/5 animate-pulse rounded-full bg-black/8" />
          </div>
        ))}
      </div>
    </article>
  );
}

export function ResultsDocument({
  analysis,
  errorMessage,
  hasAnyInput,
  inputReady,
  isDownloadingPdf,
  isLoading,
  jobMode,
  jobReady,
  onDownloadCoverLetter,
  resumeMode,
  resumeReady,
}: ResultsDocumentProps) {
  if (isLoading) {
    return <LoadingDocument />;
  }

  return (
    <article className="rounded-[34px] border border-black/8 bg-paper text-paper-ink shadow-[0_30px_80px_rgba(0,0,0,0.16)]">
      <div className="border-b border-black/10 px-6 py-6 sm:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand">
              Draft
            </p>
            <h2 className="mt-3 font-display text-[2.4rem] leading-none text-paper-ink">
              {analysis ? "Application draft" : "Waiting on source material"}
            </h2>
            <p className="measure mt-4 text-[15px] leading-8 text-paper-copy">
              {analysis
                ? "A readable first pass built from the role brief and the resume you provided."
                : hasAnyInput
                  ? inputReady
                    ? "Your source material is ready. Generate when you want the first pass to appear here."
                    : "Add a little more detail before generating so the draft has enough to work with."
                  : "This side stays intentionally quiet until you bring in the brief and the resume."}
            </p>
          </div>

          {analysis ? (
            <button
              type="button"
              onClick={onDownloadCoverLetter}
              className="button-primary w-fit"
              disabled={isDownloadingPdf}
            >
              {isDownloadingPdf ? "Preparing PDF..." : "Download letter PDF"}
            </button>
          ) : null}
        </div>
      </div>

      {!analysis ? (
        <div className="space-y-8 px-6 py-8 sm:px-8">
          {errorMessage ? (
            <div className="rounded-[22px] border border-danger-border bg-danger-surface px-4 py-3 text-sm leading-7 text-danger-ink">
              {errorMessage}
            </div>
          ) : null}

          <DocumentSection eyebrow="Status" title="What the draft is waiting for">
            <SourceStatus label="Job brief" mode={jobMode} ready={jobReady} />
            <SourceStatus label="Resume" mode={resumeMode} ready={resumeReady} />
          </DocumentSection>

          <DocumentSection eyebrow="What you will get" title="The shape of the draft">
            <ul className="space-y-4 text-[15px] leading-8 text-paper-copy">
              <li>A short read on fit.</li>
              <li>Skills that already show up.</li>
              <li>Gaps worth tightening before you apply.</li>
              <li>A cleaner summary for the top of the resume.</li>
              <li>A short cover letter you can edit and export.</li>
            </ul>
          </DocumentSection>
        </div>
      ) : (
        <div className="space-y-8 px-6 py-8 sm:px-8">
          <DocumentSection eyebrow="Fit summary" title="How the role lines up">
            {renderParagraphs(
              splitReadableParagraphs(analysis.matchOverview),
              "measure text-[15px] leading-8 text-paper-copy"
            )}
          </DocumentSection>

          <DocumentSection eyebrow="Skills read" title="What already fits, and what does not">
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-brand">
                  Already showing up
                </p>
                <div className="mt-4">
                  <SkillList
                    items={analysis.matchedSkills}
                    emptyMessage="Nothing strong came through from the current material yet."
                    tone="matched"
                  />
                </div>
              </div>

              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-brand">
                  Still missing
                </p>
                <div className="mt-4">
                  <SkillList
                    items={analysis.missingSkills}
                    emptyMessage="No major gaps were obvious from what you supplied."
                    tone="missing"
                  />
                </div>
              </div>
            </div>
          </DocumentSection>

          <DocumentSection eyebrow="Resume summary" title="A tighter opening paragraph">
            {renderParagraphs(
              splitReadableParagraphs(analysis.tailoredSummary),
              "measure text-[15px] leading-8 text-paper-copy"
            )}
          </DocumentSection>

          <DocumentSection eyebrow="Cover letter" title="A short letter to revise">
            {renderParagraphs(
              splitCoverLetterParagraphs(analysis.coverLetter),
              "measure text-[15px] leading-8 text-paper-copy"
            )}
          </DocumentSection>
        </div>
      )}
    </article>
  );
}
