import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { validateAnimationProject } from "../src/project-validator.js";

const schema = JSON.parse(await readFile(new URL("../schemas/animation-project-0.1.0.schema.json", import.meta.url), "utf8"));
const validProject = JSON.parse(await readFile(new URL("../examples/contract/valid-project.json", import.meta.url), "utf8"));
const quadraticPilot = JSON.parse(await readFile(new URL("../examples/contract/funcao-quadratica-project.json", import.meta.url), "utf8"));

const ajv = new Ajv2020({ allErrors: true, strict: true, validateFormats: true });
addFormats(ajv, { mode: "full" });
const validate = ajv.compile(schema);

test("validador independente executa JSON Schema Draft 2020-12 com formatos habilitados", () => {
  assert.equal(validate(validProject), true, JSON.stringify(validate.errors));
  assert.equal(validate(quadraticPilot), true, JSON.stringify(validate.errors));
});

test("schema e validador JavaScript concordam nos fixtures válidos", () => {
  for (const project of [validProject, quadraticPilot]) {
    assert.equal(validate(project), validateAnimationProject(project).valid);
  }
});

test("schema rejeita propriedades obrigatórias ausentes em objetos aninhados", () => {
  const cases = [
    (p) => { delete p.content.sources; },
    (p) => { delete p.learning.priorKnowledge; },
    (p) => { delete p.scenes[0].visual.description; },
    (p) => { delete p.validation.checks[0].evidence; }
  ];
  for (const mutate of cases) {
    const project = structuredClone(validProject);
    mutate(project);
    assert.equal(validate(project), false);
    assert.equal(validateAnimationProject(project).valid, false);
  }
});

test("formatos date, date-time e uri são verificados em modo completo", () => {
  const invalidDateTime = structuredClone(validProject);
  invalidDateTime.metadata.createdAt = "2026-02-30T10:00:00Z";
  assert.equal(validate(invalidDateTime), false);
  assert.equal(validateAnimationProject(invalidDateTime).valid, false);

  const invalidDate = structuredClone(validProject);
  invalidDate.content.sources = [{ title: "Fonte", uri: "https://example.org/ref", accessedAt: "2026-02-30" }];
  assert.equal(validate(invalidDate), false);
  assert.equal(validateAnimationProject(invalidDate).valid, false);

  const invalidUri = structuredClone(validProject);
  invalidUri.content.sources = [{ title: "Fonte", uri: "não é URI" }];
  assert.equal(validate(invalidUri), false);
  assert.equal(validateAnimationProject(invalidUri).valid, false);
});

test("formato uri-reference aceita caminho relativo válido para assets", () => {
  const project = structuredClone(validProject);
  project.assets = [{
    id: "asset-figura",
    kind: "image",
    uri: "./assets/figura.svg",
    license: "CC BY 4.0",
    description: "Figura didática"
  }];
  assert.equal(validate(project), true, JSON.stringify(validate.errors));
  assert.equal(validateAnimationProject(project).valid, true);
});

test("concordância estrutural cobre tipos, limites e propriedades adicionais", () => {
  const mutations = [
    (p) => { p.film.width = 7681; },
    (p) => { p.film.fps = 121; },
    (p) => { p.metadata.extra = true; },
    (p) => { p.scenes[0].visual.emphasis = [""]; },
    (p) => { p.assets = [{ id: "a", kind: "image", uri: "%ZZ", license: "MIT", description: "Imagem" }]; },
    (p) => { p.content.sources = [{ title: "Fonte", uri: "/relative" }]; }
  ];
  for (const mutate of mutations) {
    const project = structuredClone(validProject);
    mutate(project);
    assert.equal(validate(project), validateAnimationProject(project).valid);
  }
});

test("regras semânticas adicionais permanecem separadas do schema", () => {
  const duplicate = structuredClone(validProject);
  duplicate.scenes[1] = structuredClone(duplicate.scenes[0]);
  assert.equal(validate(duplicate), true, "duplicidade de IDs não é expressa pelo schema");
  assert.equal(validateAnimationProject(duplicate).valid, false);

  const approved = structuredClone(validProject);
  approved.validation.status = "approved";
  assert.equal(validate(approved), true, "aprovação é uma regra semântica adicional");
  assert.equal(validateAnimationProject(approved).valid, false);
});
