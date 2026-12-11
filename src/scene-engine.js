import { clamp, quantizeTime, assertPositiveFinite } from "./core/time.js";

/**
 * Valida e ordena uma lista de cenas.
 * Intervalos são [start, end): início inclusivo e fim exclusivo.
 * Sobreposições são permitidas para composições em camadas.
 */
export function validateScenes(scenes, duration) {
  assertPositiveFinite(duration, "duration");
  if (!Array.isArray(scenes)) {
    throw new TypeError("scenes deve ser um array.");
  }

  const ids = new Set();
  const normalized = scenes.map((scene, index) => {
    if (!scene || typeof scene !== "object") {
      throw new TypeError(`Cena na posição ${index} deve ser um objeto.`);
    }
    const { id, start, end } = scene;
    if (typeof id !== "string" || id.trim() === "") {
      throw new TypeError(`Cena na posição ${index} precisa de um id não vazio.`);
    }
    if (ids.has(id)) {
      throw new Error(`Identificador de cena duplicado: ${id}`);
    }
    ids.add(id);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) {
      throw new RangeError(`Intervalo inválido na cena "${id}".`);
    }
    if (end > duration) {
      throw new RangeError(`A cena "${id}" termina após a duração do filme.`);
    }
    return Object.freeze({ ...scene });
  });

  return Object.freeze(
    normalized.sort((a, b) => a.start - b.start || a.end - b.end || a.id.localeCompare(b.id))
  );
}

/**
 * Resolve as cenas ativas em um instante quantizado ao quadro mais próximo.
 * O resultado é puro: não lê relógio do sistema nem altera estado global.
 */
export function resolveScenesAt(scenes, seconds, fps, duration) {
  const { frame, time } = quantizeTime(seconds, fps, duration);
  const activeScenes = scenes
    .filter((scene) => time >= scene.start && time < scene.end)
    .map((scene) => Object.freeze({
      id: scene.id,
      start: scene.start,
      end: scene.end,
      localTime: time - scene.start,
      progress: clamp((time - scene.start) / (scene.end - scene.start), 0, 1),
      data: scene.data ?? null
    }));

  return Object.freeze({
    time,
    frame,
    fps,
    duration,
    activeScenes: Object.freeze(activeScenes)
  });
}

/**
 * Cria o núcleo temporal do filme.
 * renderAt() retorna o estado temporal; a camada visual decide como desenhá-lo.
 */
export function createSceneEngine({ fps = 30, duration, scenes = [] } = {}) {
  assertPositiveFinite(fps, "fps");
  assertPositiveFinite(duration, "duration");
  const validatedScenes = validateScenes(scenes, duration);

  return Object.freeze({
    fps,
    duration,
    totalFrames: Math.ceil(duration * fps),
    scenes: validatedScenes,
    renderAt(seconds) {
      return resolveScenesAt(validatedScenes, seconds, fps, duration);
    }
  });
}
