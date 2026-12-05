import { Wordmark } from "./wordmark";

export function Logo({ className = "", large = false }: { className?: string; large?: boolean }) {
  return (
    <Wordmark
      className={`block ${large ? "" : "text-[26px]"} text-text-strong transition-colors duration-[240ms] [[data-tinted]_&]:text-white ${className}`}
    />
  );
}
