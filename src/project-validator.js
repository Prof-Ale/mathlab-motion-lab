const STATUSES = new Set(["draft", "validating", "approved", "rejected", "needs-review"]);
const CHECK_STATUSES = new Set(["passed", "failed", "not-run", "not-applicable"]);
const ASSET_KINDS = new Set(["image", "audio", "video", "font", "data", "other"]);

function isObject(value) { return value !== null && typeof value === "object" && !Array.isArray(value); }
function nonEmpty(value) { return typeof value === "string" && value.trim().length > 0; }
function finitePositive(value) { return typeof value === "number" && Number.isFinite(value) && value > 0; }
function uriLike(value) {
  if (typeof value !== "string" || value.trim() === "") return false;
  try { new URL(value, "https://motion-lab.invalid/"); return true; } catch { return false; }
}

/** Validate the 0.1.0 interchange contract and its cross-field constraints. */
export function validateAnimationProject(project) {
  const errors = [];
  const add = (path, message) => errors.push({ path, message });
  const object = (value, path) => { if (!isObject(value)) { add(path, "deve ser um objeto."); return false; } return true; };
  const string = (value, path) => { if (!nonEmpty(value)) add(path, "deve ser uma string não vazia."); };
  const array = (value, path, min = 0) => { if (!Array.isArray(value) || value.length < min) { add(path, `deve ser um array com pelo menos ${min} item(ns).`); return false; } return true; };

  if (!object(project, "$")) return { valid: false, errors };
  if (project.contractVersion !== "0.1.0") add("$.contractVersion", "versão incompatível; esperado 0.1.0.");
  if (!nonEmpty(project.projectId) || !/^[a-z0-9][a-z0-9._-]*$/.test(project.projectId)) add("$.projectId", "use identificador minúsculo com letras, números, ponto, sublinhado ou hífen.");

  const metadata = project.metadata;
  if (object(metadata, "$.metadata")) {
    for (const key of ["title", "author", "description"]) string(metadata[key], `$.metadata.${key}`);
    if (metadata.language !== "pt-BR") add("$.metadata.language", "deve ser pt-BR.");
    if (typeof metadata.projectVersion !== "string" || !/^\\d+\\.\\d+\\.\\d+$/.test(metadata.projectVersion)) add("$.metadata.projectVersion", "deve seguir MAJOR.MINOR.PATCH.");
  }

  const learning = project.learning;
  if (object(learning, "$.learning")) {
    for (const key of ["stage", "audience", "objective"]) string(learning[key], `$.learning.${key}`);
    if (array(learning.priorKnowledge, "$.learning.priorKnowledge")) learning.priorKnowledge.forEach((v, i) => string(v, `$.learning.priorKnowledge[${i}]`));
  }

  const content = project.content;
  if (object(content, "$.content")) {
    string(content.domain, "$.content.domain");
    if (array(content.concepts, "$.content.concepts", 1)) content.concepts.forEach((v, i) => string(v, `$.content.concepts[${i}]`));
    for (const key of ["definitions", "formulas", "sources"]) {
      if (content[key] !== undefined && !Array.isArray(content[key])) add(`$.content.${key}`, "deve ser um array.");
    }
    (content.definitions ?? []).forEach((v, i) => { if (object(v, `$.content.definitions[${i}]`)) { string(v.term, `$.content.definitions[${i}].term`); string(v.meaning, `$.content.definitions[${i}].meaning`); } });
    (content.formulas ?? []).forEach((v, i) => { if (object(v, `$.content.formulas[${i}]`)) { string(v.expression, `$.content.formulas[${i}].expression`); string(v.meaning, `$.content.formulas[${i}].meaning`); } });
    (content.sources ?? []).forEach((v, i) => { if (object(v, `$.content.sources[${i}]`)) { string(v.title, `$.content.sources[${i}].title`); if (!uriLike(v.uri)) add(`$.content.sources[${i}].uri`, "deve ser URI válida."); } });
  }

  const film = project.film;
  if (object(film, "$.film")) {
    for (const key of ["width", "height"]) if (!Number.isInteger(film[key]) || film[key] <= 0) add(`$.film.${key}`, "deve ser inteiro positivo.");
    if (!finitePositive(film.fps) || film.fps > 120) add("$.film.fps", "deve ser maior que zero e no máximo 120.");
    if (!finitePositive(film.duration)) add("$.film.duration", "deve ser duração positiva.");
  }

  const scenesValid = array(project.scenes, "$.scenes", 1);
  if (scenesValid) {
    const ids = new Set();
    project.scenes.forEach((scene, i) => {
      const path = `$.scenes[${i}]`;
      if (!object(scene, path)) return;
      string(scene.id, `${path}.id`);
      if (nonEmpty(scene.id)) { if (ids.has(scene.id)) add(`${path}.id`, "identificador de cena duplicado."); ids.add(scene.id); }
      if (!Number.isFinite(scene.start) || scene.start < 0) add(`${path}.start`, "deve ser número finito não negativo.");
      if (!Number.isFinite(scene.end) || scene.end <= scene.start) add(`${path}.end`, "deve ser maior que start.");
      if (finitePositive(film?.duration) && Number.isFinite(scene.end) && scene.end > film.duration) add(`${path}.end`, "não pode ultrapassar a duração do filme.");
      string(scene.pedagogicalPurpose, `${path}.pedagogicalPurpose`);
      if (array(scene.content, `${path}.content`)) scene.content.forEach((v, j) => string(v, `${path}.content[${j}]`));
      if (object(scene.visual, `${path}.visual`)) string(scene.visual.description, `${path}.visual.description`);
      string(scene.textEquivalent, `${path}.textEquivalent`);
      if (scene.data !== undefined && !isObject(scene.data)) add(`${path}.data`, "deve ser objeto quando informado.");
    });
  }

  if (array(project.assets, "$.assets")) project.assets.forEach((asset, i) => {
    const path = `$.assets[${i}]`;
    if (!object(asset, path)) return;
    for (const key of ["id", "license", "description"]) string(asset[key], `${path}.${key}`);
    if (!ASSET_KINDS.has(asset.kind)) add(`${path}.kind`, "tipo de recurso inválido.");
    if (!uriLike(asset.uri)) add(`${path}.uri`, "deve ser URI ou URI relativa válida.");
  });

  const accessibility = project.accessibility;
  if (object(accessibility, "$.accessibility")) {
    for (const key of ["essentialInformationHasTextEquivalent", "colorNotSoleCarrier", "audioNotRequired"]) if (accessibility[key] !== true) add(`$.accessibility.${key}`, "deve ser true.");
    if (typeof accessibility.keyboardReviewRequired !== "boolean") add("$.accessibility.keyboardReviewRequired", "deve ser boolean.");
    if (accessibility.notes !== undefined && !Array.isArray(accessibility.notes)) add("$.accessibility.notes", "deve ser array.");
  }

  const validation = project.validation;
  if (object(validation, "$.validation")) {
    if (!STATUSES.has(validation.status)) add("$.validation.status", "estado de validação inválido.");
    if (array(validation.checks, "$.validation.checks")) validation.checks.forEach((check, i) => {
      const path = `$.validation.checks[${i}]`;
      if (!object(check, path)) return;
      string(check.name, `${path}.name`);
      if (!CHECK_STATUSES.has(check.status)) add(`${path}.status`, "estado de verificação inválido.");
      if (typeof check.evidence !== "string") add(`${path}.evidence`, "deve ser string.");
    });
    if (array(validation.limitations, "$.validation.limitations")) validation.limitations.forEach((v, i) => string(v, `$.validation.limitations[${i}]`));
    if (validation.status === "approved" && (validation.checks ?? []).some(c => c.status === "failed" || c.status === "not-run")) add("$.validation.status", "approved não pode conter verificações failed ou not-run.");
  }

  return { valid: errors.length === 0, errors };
}

export function assertValidAnimationProject(project) {
  const result = validateAnimationProject(project);
  if (!result.valid) {
    const detail = result.errors.map(e => `${e.path}: ${e.message}`).join("\\n");
    throw new TypeError(`Projeto MathLab Motion Lab inválido:\\n${detail}`);
  }
  return project;
}
