type Props = { size?: number; strokeWidth?: number; handleEnd?: number; className?: string };

export default function SearchIcon({ size = 14, strokeWidth = 1.7, handleEnd = 15, className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="6.5" cy="6.5" r="4.75" />
      <line x1="10.1" y1="10.1" x2={handleEnd} y2={handleEnd} />
    </svg>
  );
}
