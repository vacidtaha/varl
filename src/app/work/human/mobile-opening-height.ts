type OpeningScreen = {
  layoutWidth: number;
  screenWidth: number;
  screenHeight: number;
  scale: number;
  touch: boolean;
};

/**
 * A full-width touch browser can expose less than the physical screen through
 * viewport units (Safari's floating browser controls). Only use the screen as a
 * height floor when its width matches the document: never stretch a desktop or
 * split-screen window to the size of a monitor, or recalculate during pinch zoom.
 */
export function mobileOpeningHeight({ layoutWidth, screenWidth, screenHeight, scale, touch }: OpeningScreen): number | null {
  if (!touch || layoutWidth > 767 || Math.abs(scale - 1) > 0.01) return null;
  if (![layoutWidth, screenWidth, screenHeight].every(value => Number.isFinite(value) && value > 0)) return null;
  if (Math.abs(layoutWidth - screenWidth) <= 2) return screenHeight;
  if (Math.abs(layoutWidth - screenHeight) <= 2) return screenWidth;
  return null;
}
