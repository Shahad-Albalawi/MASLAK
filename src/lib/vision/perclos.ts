// Time-weighted PERCLOS, the same as TimeWeightedPerclos in webcam_drowsiness.py (times in seconds).
// Values chosen on our own webcam recordings (8 people, leave-one-person-out), the same as
// webcam_drowsiness.py: see drowsiness_model/evaluation/results_threshold_calibration.md in the models repo.

export const PERCLOS_WINDOW_S = 30;
export const PERCLOS_ALERT_LEVEL = 0.2;
export const PERCLOS_MIN_S = 20;

export type PerclosState = { perclos: number; observedSeconds: number; ready: boolean; drowsy: boolean };

export class TimeWeightedPerclos {
  private events: [number, number, boolean][] = []; // (interval end, duration, closed during it)
  private lastTime: number | null = null;
  private lastClosed = false;

  private windowS: number;
  private alertLevel: number;
  private minS: number;

  constructor(windowS = PERCLOS_WINDOW_S, alertLevel = PERCLOS_ALERT_LEVEL, minS = PERCLOS_MIN_S) {
    this.windowS = windowS;
    this.alertLevel = alertLevel;
    this.minS = minS;
  }

  reset() {
    this.events = [];
    this.lastTime = null;
    this.lastClosed = false;
  }

  update(closed: boolean, now: number): PerclosState {
    if (this.lastTime !== null) {
      const elapsed = now - this.lastTime;
      if (elapsed > 0 && elapsed <= 0.5) this.events.push([now, Math.min(elapsed, 0.1), this.lastClosed]);
      else if (elapsed > 0.5) this.events = []; // a long gap = missing observations
    }
    this.lastTime = now;
    this.lastClosed = closed;

    const cutoff = now - this.windowS;
    while (this.events.length && this.events[0][0] - this.events[0][1] < cutoff) this.events.shift();
    let observed = 0, closedS = 0;
    for (const [end, dur, was] of this.events) {
      const overlap = Math.max(0, end - Math.max(end - dur, cutoff));
      observed += overlap;
      if (was) closedS += overlap;
    }
    const perclos = observed > 0 ? closedS / observed : 0;
    const ready = observed >= this.minS;
    return { perclos, observedSeconds: observed, ready, drowsy: ready && perclos >= this.alertLevel };
  }
}
