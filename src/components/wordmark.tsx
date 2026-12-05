export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-varl-wordmark=""
      viewBox="0 0 2288 1000"
      width="2.288em"
      height="1em"
      fill="currentColor"
      className={className}
    >
      {/* Switzer Medium outlines, with the original spacing and a closed-base A. */}
      <g transform="translate(0 840) scale(1 -1)">
        <path d="M134 680L16 680L279 0L409 0L671 680L560 680L367 174L347 106L327 174Z" />
        <path
          transform="translate(540 0)"
          fillRule="evenodd"
          d="M16 0H671L409 680H278ZM321 506L341 572L361 506L519 91H163Z"
        />
        <path transform="translate(1178 0)" d="M73 0L185 0L185 275L318 275C393 275 423 260 441 182L482 0L600 0L549 204C534 265 512 302 472 323C533 353 568 407 568 484C568 604 475 680 328 680L73 680ZM325 590C406 590 453 546 453 478C453 409 406 365 323 365L185 365L185 590Z" />
        <path transform="translate(1758 0)" d="M73 0L514 0L514 91L185 91L185 680L73 680Z" />
      </g>
    </svg>
  );
}
