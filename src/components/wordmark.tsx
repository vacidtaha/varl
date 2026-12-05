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
      {/* Switzer Extrabold outlines, with a narrow V–A gap and a closed-base A. */}
      <g transform="translate(0 840) scale(1 -1)">
        <path d="M198 680L4 680L248 0L463 0L708 680L524 680L382 261L361 174L340 261Z" />
        <path
          transform="translate(510 0)"
          fillRule="evenodd"
          d="M4 0H708L465 680H247ZM330 419L351 498L372 419L464 148H238Z"
        />
        <path transform="translate(1172 0)" d="M55 0L238 0L238 241L331 241C381 241 398 229 409 176L445 0L634 0L584 209C573 255 555 288 526 311C579 343 608 396 608 469C608 599 508 680 344 680L55 680ZM340 536C394 536 421 506 421 459C421 413 395 381 336 381L238 381L238 536Z" />
        <path transform="translate(1779 0)" d="M55 0L522 0L522 148L238 148L238 680L55 680Z" />
      </g>
    </svg>
  );
}
