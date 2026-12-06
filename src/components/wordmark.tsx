export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-varl-wordmark=""
      viewBox="0 0 2316 1000"
      width="2.316em"
      height="1em"
      fill="currentColor"
      className={className}
    >
      {/* Reference-aligned outlines: closed-base A and a straight, angular R leg. */}
      <g transform="translate(2.915825 160) scale(2.28956229) translate(-124 -479.5)" fillRule="evenodd">
        <path d="M124 479.5H209.4L278.8 699.5L349 479.5H430.7L322.6 776.5H230Z" />
        <path d="M454.4 479.5H548L649.8 776.5H344.8ZM498.6 558.5L449.6 711H547.1Z" />
        <path d="M660.54 479.5H793.16C843.77 479.5 901 505.62 901 573C901 592.25 894.42 627.31 858.5 649.4L915 776.5H833.3L783.5 670.2H740.12V776.5H660.54ZM740.12 541.5H782.16C812.34 541.5 818.9 559.82 818.9 575C818.9 582.58 815.8 608.7 782.72 608.7H740.12Z" />
        <path d="M928.2 479.5H1009.75V711.5H1133V776.5H928.2Z" />
      </g>
    </svg>
  );
}
