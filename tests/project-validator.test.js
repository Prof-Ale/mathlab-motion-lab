import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateAnimationProject, assertValidAnimationProject } from "../src/project-validator.js";

const validProject = JSON.parse(await readFile(new URL("../examples/contract/valid-project.json", import.meta.url), "utf8"));
const quadraticPilot = JSON.parse(await readFile(new URL("../examples/contract/funcao-quadratica-project.json", import.meta.url), "utf8"));

test("aceita projeto válido conforme contrato 0.1.0", () => {
  const result = validateAnimationProject(validProject);
  assert.deepEqual(result, { valid: true, errors: [] });
  assert.equal(assertValidAnimationProject(validProject), validProject);
});

test("aceita o piloto de função quadrática no contrato 0.1.0", () => {
  const result = validateAnimationProject(quadraticPilot);
  assert.deepEqual(result, { valid: true, errors: [] });
  assert.equal(quadraticPilot.scenes.length, 6);
  assert.equal(quadraticPilot.film.duration, 45);
});

test("rejeita versão de contrato incompatível", () => {
  const project = structuredClone(validProject);
  project.contractVersion = "0.2.0";
  assert.ok(validateAnimationProject(project).errors.some(e => e.path === "$.contractVersion"));
});

test("rejeita identificadores de cena duplicados", () => {
  const project = structuredClone(validProject);
  project.scenes[1].id = project.scenes[0].id;
  assert.ok(validateAnimationProject(project).errors.some(e => e.message.includes("duplicado")));
});

test("rejeita cena que ultrapassa duração do filme", () => {
  const project = structuredClone(validProject);
  project.scenes[1].end = 46;
  assert.ok(validateAnimationProject(project).errors.some(e => e.path === "$.scenes[1].end"));
});

test("rejeita cena com intervalo vazio ou invertido", () => {
  const project = structuredClone(validProject);
  project.scenes[0].end = project.scenes[0].start;
  assert.ok(validateAnimationProject(project).errors.some(e => e.path === "$.scenes[0].end"));
});

test("rejeita projeto aprovado com verificação não executada", () => {
  const project = structuredClone(validProject);
  project.validation.status = "approved";
  assert.ok(validateAnimationProject(project).errors.some(e => e.path === "$.validation.status"));
});

test("assertValidAnimationProject apresenta erros com caminhos", () => {
  const project = structuredClone(validProject);
  project.projectId = "ID inválido";
  assert.throws(() => assertValidAnimationProject(project), /projectId/);
});
