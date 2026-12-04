import type { CSSProperties } from "react";

// Header uses a plain VARL wordmark. The large Company signature is preserved.
const LARGE = "url(/photos/vacid-wordmark.png)";

const mask = (url: string): CSSProperties => ({
  WebkitMaskImage: url,
  maskImage: url,
  WebkitMaskSize: "contain",
  maskSize: "contain",
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
  WebkitMaskPosition: "center",
  maskPosition: "center",
});

export function Logo({ className = "", large = false }: { className?: string; large?: boolean }) {
  if (!large) {
    return (
      <span
        aria-hidden="true"
        className={`block text-[26px] font-semibold leading-none tracking-[-0.065em] text-text-strong transition-colors duration-[240ms] [[data-tinted]_&]:text-white ${className}`}
      >
        VARL
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`block bg-text-strong transition-colors duration-[240ms] [[data-tinted]_&]:bg-white ${className}`}
      style={mask(LARGE)}
    />
  );
}
