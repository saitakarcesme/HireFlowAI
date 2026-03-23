type BrandLogoProps = {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "lg";
};

const sizeStyles = {
  sm: {
    gap: "gap-3",
    mark: "h-11 w-11",
    wordmark: "text-[2rem]",
    h: "text-[2.35rem]",
    ai: "right-0.5 top-0.5 text-[9px]",
    bracket: "h-3.5 w-3.5",
  },
  lg: {
    gap: "gap-4",
    mark: "h-14 w-14",
    wordmark: "text-[2.9rem]",
    h: "text-[3rem]",
    ai: "right-1 top-1 text-[10px]",
    bracket: "h-4.5 w-4.5",
  },
} as const;

export function BrandLogo({
  className = "",
  showWordmark = true,
  size = "sm",
}: BrandLogoProps) {
  const styles = sizeStyles[size];

  return (
    <div
      className={`flex items-center ${styles.gap} ${className}`.trim()}
      aria-label="HireFlowAI"
    >
      <span className={`relative flex shrink-0 items-center justify-center ${styles.mark}`}>
        <span className={`absolute left-0 top-0 border-l-[1.8px] border-t-[1.8px] border-brand ${styles.bracket}`} />
        <span className={`absolute left-0 bottom-0 border-b-[1.8px] border-l-[1.8px] border-brand ${styles.bracket}`} />
        <span className={`absolute right-0 top-0 border-r-[1.8px] border-t-[1.8px] border-brand ${styles.bracket}`} />
        <span className={`absolute bottom-0 right-0 border-b-[1.8px] border-r-[1.8px] border-brand ${styles.bracket}`} />
        <span className={`font-display leading-none tracking-[-0.08em] text-foreground ${styles.h}`}>
          H
        </span>
        <span
          className={`absolute font-mono uppercase tracking-[0.2em] text-brand ${styles.ai}`}
        >
          AI
        </span>
      </span>

      {showWordmark ? (
        <span
          className={`font-display leading-none tracking-[-0.055em] text-foreground ${styles.wordmark}`}
        >
          HireFlowAI
        </span>
      ) : null}
    </div>
  );
}
