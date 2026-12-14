// Only these small events ever leave the browser. No video, no images.
export type FocusEventType = "drowsy" | "phone" | "away" | "distracted";

export type FocusEvent = { type: FocusEventType; at: number }; // at = Date.now() when the state started

export type SessionSummary = {
  startedAt: number;      // ms since epoch
  endedAt: number;        // ms since epoch
  cameraUsed: boolean;    // false = the student studied without the camera
  trackedSeconds: number; // seconds the camera was actually analysing a frame
  focusSeconds: number;   // seconds of tracked time judged focused (0 when cameraUsed is false)
  phoneCount: number;
  drowsyCount: number;
  awayCount: number;
  distractedCount: number; // focus model: distracted for most of the last 10 s
};

export function summarize(
  startedAt: number,
  endedAt: number,
  cameraUsed: boolean,
  trackedMs: number,
  focusMs: number,
  events: FocusEvent[],
): SessionSummary {
  const n = (t: FocusEventType) => events.filter((e) => e.type === t).length;
  return {
    startedAt,
    endedAt,
    cameraUsed,
    trackedSeconds: Math.round(trackedMs / 1000),
    focusSeconds: cameraUsed ? Math.round(focusMs / 1000) : 0,
    phoneCount: n("phone"),
    drowsyCount: n("drowsy"),
    awayCount: n("away"),
    distractedCount: n("distracted"),
  };
}
