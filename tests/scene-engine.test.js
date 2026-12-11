import test from "node:test";
import assert from "node:assert/strict";
import { createSceneEngine, validateScenes } from "../src/scene-engine.js";
import { frameToSeconds, secondsToFrame, resolveTime } from "../src/core/time.js";

const scenes = [
  { id: "expression", start: 0, end: 2, data: { title: "Expressão" } },
  { id: "roots", start: 2, end: 4, data: { title: "Raízes" } },
  { id: "overlay", start: 1, end: 3 }
];

test("converte segundos e quadros", () => {
  assert.equal(secondsToFrame(1, 30), 30);
  assert.equal(frameToSeconds(30, 30), 1);
  assert.deepEqual(resolveTime(1.01, 30, 5), { frame: 30, time: 1.01 });
});

test("ordena cenas e preserva sobreposição", () => {
  const engine = createSceneEngine({ fps: 30, duration: 4, scenes });
  assert.deepEqual(engine.scenes.map(s => s.id), ["expression", "overlay", "roots"]);
  assert.deepEqual(engine.renderAt(1.5).activeScenes.map(s => s.id), ["expression", "overlay"]);
});

test("usa início inclusivo e fim exclusivo", () => {
  const engine = createSceneEngine({ fps: 30, duration: 4, scenes });
  assert.deepEqual(engine.renderAt(2).activeScenes.map(s => s.id), ["overlay", "roots"]);
  assert.deepEqual(engine.renderAt(4).activeScenes, []);
});

test("preserva o instante exato de busca", () => {
  const engine = createSceneEngine({ fps: 30, duration: 4, scenes });
  const state = engine.renderAt(1.013);
  assert.equal(state.time, 1.013);
  assert.equal(state.activeScenes[0].localTime, 1.013);
});

test("busca temporal é reproduzível em qualquer ordem", () => {
  const engine = createSceneEngine({ fps: 30, duration: 4, scenes });
  const first = engine.renderAt(2.4);
  engine.renderAt(0.2);
  engine.renderAt(3.8);
  assert.deepEqual(first, engine.renderAt(2.4));
});

test("limita instantes ao intervalo do filme", () => {
  const engine = createSceneEngine({ fps: 30, duration: 4, scenes });
  assert.equal(engine.renderAt(-10).time, 0);
  assert.equal(engine.renderAt(99).time, 4);
});

test("rejeita identificadores duplicados", () => {
  assert.throws(() => validateScenes([
    { id: "x", start: 0, end: 1 }, { id: "x", start: 1, end: 2 }
  ], 2), /duplicado/);
});

test("rejeita intervalos inválidos ou além da duração", () => {
  assert.throws(() => validateScenes([{ id: "bad", start: 2, end: 1 }], 3), /Intervalo inválido/);
  assert.throws(() => validateScenes([{ id: "late", start: 1, end: 4 }], 3), /após a duração/);
});

test("rejeita fps e duração inválidos", () => {
  assert.throws(() => createSceneEngine({ fps: 0, duration: 2 }), /fps/);
  assert.throws(() => createSceneEngine({ fps: 30, duration: 0 }), /duration/);
});
