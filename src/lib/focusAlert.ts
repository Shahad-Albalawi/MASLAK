// Alert after the student has not been focusing for a while (no camera data leaves the browser).
// Pure logic, no browser APIs, so it can be tested on its own.

export const FOCUS_RESET_MS = 5_000;   // 5 s of focus in a row restarts the timer
export const BREAK_MS = 5 * 60_000;    // "take a break" pauses alerts for 5 minutes

/**
 * What the alert timer sees for the state shown on screen: true = not focusing, false = focusing,
 * null = not counted (no face yet, or only hands that are not writing).
 * The alert follows the SHOWN state, so it can never ring while the screen says "focused".
 */
export function countsAsNotFocused(state: string): boolean | null {
  if (state === "noFace" || state === "handsOnly") return null;
  return state !== "focus";
}

export class FocusAlert {
  private since: number | null = null;       // start of the current not-focused stretch
  private focusSince: number | null = null;  // start of the current focused stretch
  breakUntil = 0;
  prompt = false;                            // waiting for the student's answer

  delayMs: number;

  constructor(delayMs: number) {
    this.delayMs = delayMs;
  }

  onBreak(now: number) {
    return now < this.breakUntil;
  }

  unfocusedMs(now: number) {
    return this.since === null ? 0 : now - this.since;
  }

  /** Feed one observation. Returns true exactly when a new alert should fire (play one sound). */
  update(now: number, notFocused: boolean): boolean {
    if (this.prompt || this.onBreak(now)) return false;
    if (notFocused) {
      this.focusSince = null;
      if (this.since === null) this.since = now;
      if (now - this.since >= this.delayMs) {
        this.prompt = true;
        return true;
      }
    } else {
      if (this.focusSince === null) this.focusSince = now;
      if (now - this.focusSince >= FOCUS_RESET_MS) this.since = null;
    }
    return false;
  }

  backToStudy() {
    this.prompt = false;
    this.since = null;
    this.focusSince = null;
  }

  takeBreak(now: number) {
    this.backToStudy();
    this.breakUntil = now + BREAK_MS;
  }
}
