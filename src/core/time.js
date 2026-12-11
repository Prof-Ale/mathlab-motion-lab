import { clamp, assertPositiveFinite } from "./time.js";

/** Resolve an exact time in seconds and its nearest display-frame index. */
export function resolveTime(seconds, fps, duration) {
  if (!Number.isFinite(seconds)) {
    throw new TypeError("O instante deve ser um número finito.");
  }
  assertPositiveFinite(fps, "fps");
  assertPositiveFinite(duration, "duration");
  const time = clamp(seconds, 0, duration);
  return { frame: Math.round(time * fps), time };
}

export function secondsToFrame(seconds, fps) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    throw new TypeError("seconds deve ser finito e não negativo.");
  }
  assertPositiveFinite(fps, "fps");
  return Math.round(seconds * fps);
}

export function frameToSeconds(frame, fps) {
  if (!Number.isInteger(frame) || frame < 0) {
    throw new TypeError("frame deve ser um inteiro não negativo.");
  }
  assertPositiveFinite(fps, "fps");
  return frame / fps;
}
