/**
 * Conversões temporais determinísticas para o MathLab Motion Lab.
 * O relógio do motor é expresso em segundos; quadros são inteiros.
 */

export function assertPositiveFinite(value, label) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new TypeError(`${label} deve ser um número finito maior que zero.`);
  }
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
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

export function quantizeTime(seconds, fps, duration) {
  if (!Number.isFinite(seconds)) {
    throw new TypeError("O instante deve ser um número finito.");
  }
  assertPositiveFinite(fps, "fps");
  assertPositiveFinite(duration, "duration");
  const bounded = clamp(seconds, 0, duration);
  const frame = Math.min(secondsToFrame(duration, fps), secondsToFrame(bounded, fps));
  return {
    frame,
    time: Math.min(duration, frameToSeconds(frame, fps))
  };
}
