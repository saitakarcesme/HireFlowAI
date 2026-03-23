"use client";

import { type ChangeEvent, useRef } from "react";
import { MAX_INPUT_LENGTH } from "@/lib/validation";

export type SourceMode = "text" | "pdf";

type DocumentInputProps = {
  eyebrow: string;
  title: string;
  description: string;
  placeholder: string;
  mode: SourceMode;
  value: string;
  ready: boolean;
  fileName: string | null;
  error: string | null;
  isProcessing: boolean;
  disabled: boolean;
  onModeChange: (mode: SourceMode) => void;
  onTextChange: (value: string) => void;
  onFileSelected: (file: File) => void;
  onUseSamplePdf: () => void;
};

function ModeButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3.5 py-2 text-sm ${
        active
          ? "bg-brand text-brand-ink"
          : "text-copy hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function StatusLine({ ready, characters }: { ready: boolean; characters: number }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-copy-soft">
      <span>{characters}/{MAX_INPUT_LENGTH} characters</span>
      <span className="text-muted">/</span>
      <span>{ready ? "Ready to use" : "Needs more detail"}</span>
    </div>
  );
}

export function DocumentInput({
  eyebrow,
  title,
  description,
  placeholder,
  mode,
  value,
  ready,
  fileName,
  error,
  isProcessing,
  disabled,
  onModeChange,
  onTextChange,
  onFileSelected,
  onUseSamplePdf,
}: DocumentInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewText = value.trim();
  const previewLabel = fileName ? `Current file: ${fileName}` : "No PDF selected yet.";

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (file) {
      onFileSelected(file);
    }

    event.target.value = "";
  }

  return (
    <section className="border-t border-rule pt-7 first:border-t-0 first:pt-0">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand">
              {eyebrow}
            </p>
            <h2 className="mt-3 font-display text-[2rem] leading-tight text-foreground">
              {title}
            </h2>
            <p className="measure mt-3 text-base leading-8 text-copy">
              {description}
            </p>
          </div>

          <div className="inline-flex w-fit rounded-full border border-border bg-panel p-1">
            <ModeButton active={mode === "text"} onClick={() => onModeChange("text")}>
              Paste text
            </ModeButton>
            <ModeButton active={mode === "pdf"} onClick={() => onModeChange("pdf")}>
              Upload PDF
            </ModeButton>
          </div>
        </div>

        {mode === "text" ? (
          <div className="rounded-[30px] border border-border bg-panel p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.02)] sm:p-4">
            <textarea
              value={value}
              onChange={(event) => onTextChange(event.target.value)}
              placeholder={placeholder}
              className="min-h-[320px] w-full rounded-[24px] border border-transparent bg-background-soft px-4 py-4 text-[15px] leading-8 text-foreground outline-none placeholder:text-muted focus:border-brand"
              disabled={disabled}
              spellCheck
            />
          </div>
        ) : (
          <div className="rounded-[30px] border border-border bg-panel p-5 sm:p-6">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              onChange={handleFileChange}
            />

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="button-primary"
                disabled={disabled}
              >
                Choose PDF
              </button>
              <button
                type="button"
                onClick={onUseSamplePdf}
                className="button-ghost"
                disabled={disabled}
              >
                Load sample PDF
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-copy">
              <span>{previewLabel}</span>
              <span className="text-muted">/</span>
              <span>PDF only, up to 8 MB. Text is extracted in the browser.</span>
            </div>

            <div className="mt-5 rounded-[24px] bg-background-soft px-4 py-4">
              {isProcessing ? (
                <div className="space-y-3" aria-live="polite">
                  <p className="text-sm font-medium text-foreground">
                    Reading the PDF and extracting text...
                  </p>
                  <div className="space-y-2">
                    <div className="h-3 w-40 animate-pulse rounded-full bg-brand-soft" />
                    <div className="h-3 w-full animate-pulse rounded-full bg-brand-soft" />
                    <div className="h-3 w-11/12 animate-pulse rounded-full bg-brand-soft" />
                    <div className="h-3 w-4/5 animate-pulse rounded-full bg-brand-soft" />
                  </div>
                </div>
              ) : previewText ? (
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-brand">
                    Extracted preview
                  </p>
                  <div className="mt-3 max-h-[260px] overflow-y-auto whitespace-pre-wrap pr-2 text-sm leading-7 text-copy">
                    {previewText}
                  </div>
                </div>
              ) : (
                <div className="max-w-lg">
                  <p className="text-sm font-medium text-foreground">
                    Add a PDF to fill this section.
                  </p>
                  <p className="mt-2 text-sm leading-7 text-copy-soft">
                    Once the text is extracted you can switch back to text mode
                    to review or edit it before generating.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        <StatusLine ready={ready} characters={value.trim().length} />

        {error ? (
          <div className="rounded-[22px] border border-danger-border bg-danger-surface px-4 py-3 text-sm leading-7 text-danger-ink">
            {error}
          </div>
        ) : null}
      </div>
    </section>
  );
}
