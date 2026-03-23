import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const valuePoints = [
  {
    title: "See the fit quickly",
    copy:
      "Bring the brief and your current resume into one place, then get a clear read on what already lines up.",
  },
  {
    title: "Keep the draft honest",
    copy:
      "Everything stays anchored to the material you provide, so the writing sharpens the story without inventing one.",
  },
  {
    title: "Start from something usable",
    copy:
      "You get a cleaner summary, a short letter, and a sensible list of gaps to address before you apply.",
  },
];

const steps = [
  {
    step: "01",
    title: "Bring the brief",
    copy:
      "Paste the role description or upload the PDF you already have, then do the same with your resume.",
  },
  {
    step: "02",
    title: "Make a working draft",
    copy:
      "HireFlowAI compares the role against your experience and writes a clearer first pass for the application.",
  },
  {
    step: "03",
    title: "Edit and export",
    copy:
      "Review the draft, adjust what you need, and export the letter as a tidy PDF.",
  },
];

const previewSections = [
  "A short read on fit",
  "Skills that already show up",
  "Gaps worth addressing",
  "A summary and letter you can edit",
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader current="home" />

      <main>
        <section className="mx-auto grid w-full max-w-[1280px] gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1.02fr)_minmax(380px,0.98fr)] lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-brand">
              Resume tailoring, kept grounded
            </p>
            <h1 className="mt-5 max-w-[12ch] font-display text-5xl font-medium leading-[0.98] tracking-[-0.04em] text-foreground sm:text-6xl lg:text-[5.15rem]">
              A better first draft for the roles you actually want.
            </h1>
            <p className="measure mt-6 text-lg leading-9 text-copy">
              HireFlowAI gives you a calmer way to tailor a resume to the role
              in front of you, with a clearer summary, a more honest fit read,
              and a short cover letter you can still make your own.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/workspace" className="button-primary">
                Open workspace
              </Link>
              <a href="#how-it-works" className="button-ghost">
                See how it works
              </a>
            </div>
          </div>

          <div className="flex items-center">
            <div className="w-full rounded-[34px] border border-border bg-panel p-4 shadow-[0_22px_60px_rgba(0,0,0,0.14)] sm:p-5">
              <div className="rounded-[26px] bg-paper p-5 text-paper-ink shadow-[0_20px_60px_rgba(0,0,0,0.12)] sm:p-6">
                <div className="border-b border-black/10 pb-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand">
                    Workspace preview
                  </p>
                  <h2 className="mt-3 max-w-[16ch] font-display text-3xl leading-tight text-paper-ink">
                    Closer to a writing desk than a stack of widgets.
                  </h2>
                </div>

                <div className="mt-5 grid gap-4 lg:grid-cols-[0.82fr_1.18fr]">
                  <div className="rounded-[22px] border border-black/8 bg-brand-soft p-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand">
                      Source material
                    </p>
                    <div className="mt-4 space-y-3">
                      <div className="rounded-[18px] bg-paper p-3 text-sm leading-7 text-paper-ink">
                        Job brief by text or PDF
                      </div>
                      <div className="rounded-[18px] bg-paper p-3 text-sm leading-7 text-paper-ink">
                        Resume by text or PDF
                      </div>
                      <div className="rounded-[18px] bg-paper p-3 text-sm leading-7 text-paper-ink">
                        Sample files for quick testing
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[22px] border border-black/10 bg-paper p-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand">
                      Draft
                    </p>
                    <div className="mt-4 space-y-4">
                      {previewSections.map((section) => (
                        <div
                          key={section}
                          className="border-t border-black/10 pt-3 first:border-t-0 first:pt-0"
                        >
                          <p className="font-display text-xl text-paper-ink">
                            {section}
                          </p>
                          <p className="mt-2 max-w-[38ch] text-sm leading-7 text-paper-copy">
                            Written to be reviewed, edited, and used.
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-rule">
          <div className="mx-auto grid w-full max-w-[1280px] gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[320px_1fr] lg:px-8 lg:py-16">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand">
                Why it feels different
              </p>
              <h2 className="mt-4 max-w-[12ch] font-display text-4xl text-foreground">
                Built for careful application work, not quick AI theatre.
              </h2>
            </div>

            <div className="grid gap-8 border-t border-rule pt-8 md:grid-cols-3 md:border-t-0 md:pt-0">
              {valuePoints.map((point) => (
                <article
                  key={point.title}
                  className="border-t border-rule pt-5 first:pt-0 md:first:border-t md:first:pt-5"
                >
                  <h3 className="max-w-[10ch] font-display text-2xl text-foreground">
                    {point.title}
                  </h3>
                  <p className="mt-3 max-w-[30ch] text-base leading-8 text-copy">
                    {point.copy}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="mx-auto w-full max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand">
              How it works
            </p>
            <h2 className="mt-4 max-w-[13ch] font-display text-4xl text-foreground">
              A short path from raw material to a cleaner application draft.
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {steps.map((item) => (
              <article key={item.step} className="border-t border-rule pt-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand">
                  {item.step}
                </p>
                <h3 className="mt-4 max-w-[12ch] font-display text-3xl text-foreground">
                  {item.title}
                </h3>
                <p className="mt-3 max-w-[32ch] text-base leading-8 text-copy">
                  {item.copy}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-rule">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-4 py-14 sm:px-6 lg:px-8 lg:py-18">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand">
                A simple split
              </p>
              <h2 className="mt-4 max-w-[15ch] font-display text-4xl text-foreground">
                The product page explains the idea. The workspace does the work.
              </h2>
              <p className="measure mt-4 text-base leading-8 text-copy">
                The landing page keeps the pitch short. The workspace keeps the
                task itself clear: source material on the left, a readable draft
                on the right.
              </p>
            </div>

            <div className="rounded-[34px] border border-border bg-panel-muted p-4 sm:p-6">
              <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="rounded-[24px] border border-border bg-panel p-5">
                  <div className="flex items-center justify-between border-b border-rule pb-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-brand">
                        Workspace
                      </p>
                      <p className="mt-2 text-lg text-foreground">
                        Source material by text or PDF
                      </p>
                    </div>
                    <div className="text-sm text-muted">/workspace</div>
                  </div>
                  <div className="mt-5 space-y-4">
                    <div className="rounded-[20px] bg-background-soft px-4 py-4 text-sm leading-7 text-copy">
                      Paste the brief or upload the file you already have.
                    </div>
                    <div className="rounded-[20px] bg-background-soft px-4 py-4 text-sm leading-7 text-copy">
                      Bring your current resume in the same way.
                    </div>
                    <div className="rounded-[20px] bg-background-soft px-4 py-4 text-sm leading-7 text-copy">
                      Review a clearer summary, gaps, and a short letter draft.
                    </div>
                  </div>
                </div>

                <div className="rounded-[26px] bg-paper p-6 text-paper-ink">
                  <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-brand">
                    Draft
                  </p>
                  <div className="mt-5 space-y-5">
                    <div className="border-t border-black/10 pt-4 first:border-t-0 first:pt-0">
                      <h3 className="font-display text-3xl text-paper-ink">
                        Fit summary
                      </h3>
                      <p className="mt-3 max-w-[34ch] text-sm leading-7 text-paper-copy">
                        A short, readable take on where the experience already
                        fits and where it still feels thin.
                      </p>
                    </div>
                    <div className="border-t border-black/10 pt-4">
                      <h3 className="font-display text-3xl text-paper-ink">
                        Resume summary
                      </h3>
                      <p className="mt-3 max-w-[34ch] text-sm leading-7 text-paper-copy">
                        A tighter opening paragraph for the top of the resume.
                      </p>
                    </div>
                    <div className="border-t border-black/10 pt-4">
                      <h3 className="font-display text-3xl text-paper-ink">
                        Letter export
                      </h3>
                      <p className="mt-3 max-w-[34ch] text-sm leading-7 text-paper-copy">
                        A short cover letter you can edit, then download as a
                        clean PDF.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-6 border-t border-rule pt-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand">
                Ready to try it
              </p>
              <h2 className="mt-4 max-w-[16ch] font-display text-4xl text-foreground">
                Open the workspace and start with sample text or sample PDFs.
              </h2>
            </div>

            <Link href="/workspace" className="button-primary w-fit">
              Open workspace
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
