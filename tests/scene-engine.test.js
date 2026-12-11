import test from "node:test";
import assert from "node:assert/strict";
import { createSceneEngine, validateScenes } from "../src/scene-engine.js";
import { frameToSeconds, secondsToFrame, quantizeTime } from "../src/core/time.js";

const scenes = [
  { id: "expression", start: 0, end: 2, data: { title: "Expressão" } },
  { id: "roots", start: 2, end: 4, data: { title: "Raízes" } },
  { id: "overlay", start: 1, end: 3 }
];

test("converte segundos e quadros sem depender do relógio do sistema", () => {
  assert.equal(secondsToFrame(1, 30), 30);
  assert.equal(frameToSeconds(30, 30), 1);
  assert.deepEqual(quantizeTime(1.01, 30, 5), { frame: 30, time: 1 });
});

test("ordena cenas e preserva sobreposição intencional", () => {
  const engine = createSceneEngine({ fps: 30, duration: 4, scenes });
  assert.deepEqual(engine.scenes.map((scene) => scene.id), ["expression", "overlay", "roots"]);
  assert.deepEqual(engine.renderAt(1.5).activeScenes.map((scene) => scene.id), ["expression", "overlay"]);
});

test("usa início inclusivo e fim exclusivo", () => {
  const engine = createSceneEngine({ fps: 30, duration: 4, scenes });
  assert.deepEqual(engine.renderAt(2).activeScenes.map((scene) => scene.id), ["overlay", "roots"]);
  assert.deepEqual(engine.renderAt(4).activeScenes, []);
});

test("busca temporal é reproduzível em qualquer ordem", () => {
  const engine = createSceneEngine({ fps: 30, duration: 4, scenes });
  const a = engine.renderAt(2.4);
  engine.renderAt(0.2);
  engine.renderAt(3.8);
  const b = engine.renderAt(2.4);
  assert.deepEqual(a, b);
});

test("limita instantes fora do intervalo do filme", () => {
  const engine = createSceneEngine({ fps: 30, duration: 4, scenes });
  assert.equal(engine.renderAt(-10).time, 0);
  assert.equal(engine.renderAt(99).time, 4);
});

test("rejeita identificadores duplicados", () => {
  assert.throws(
    () => validateScenes([{ id: "x", start: 0, end: 1 }, { id: "x", start: 1, end: 2 }], 2),
    /duplicado/
  );
});

test("rejeita intervalos inválidos ou além da duração", () => {
  assert.throws(() => validateScenes([{ id: "bad", start: 2, end: 1 }], 3), /Intervalo inválido/);
  assert.throws(() => validateScenes([{ id: "late", start: 1, end: 4 }], 3), /após a duração/);
});

test("rejeita fps e duração inválidos", () => {
  assert.throws(() => createSceneEngine({ fps: 0, duration: 2 }), /fps/);
  assert.throws(() => createSceneEngine({ fps: 30, duration: 0 }), /duration/);
});
