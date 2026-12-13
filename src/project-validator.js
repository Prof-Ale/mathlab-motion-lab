import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const schemaUrl = new URL("../schemas/animation-project-0.1.0.schema.json", import.meta.url);
const schema = JSON.parse(readFileSync(fileURLToPath(schemaUrl), "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: true, validateFormats: true });
addFormats(ajv, { mode: "full" });
const validateSchema = ajv.compile(schema);

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function nonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function pointerToPath(pointer) {
  if (!pointer) return "$";
  return "$" + pointer.split("/").slice(1).map((part) => {
    const key = part.replace(/~1/g, "/").replace(/~0/g, "~");
    return /^\d+$/.test(key) ? "[" + key + "]" : "." + key;
  }).join("");
}

/**
 * Valida o contrato normativo com JSON Schema Draft 2020-12 e acrescenta
 * somente regras semânticas entre campos que o schema não expressa.
 *
 * Regras adicionais:
 * - IDs de cena são únicos.
 * - Cada cena termina depois de começar e dentro da duração do filme.
 * - O estado approved exige checks executados, evidências, revisor e data.
 */
export function validateAnimationProject(project) {
  const errors = [];
  const add = (path, message) => errors.push({ path, message });

  const structurallyValid = validateSchema(project);
  if (!structurallyValid) {
    for (const error of validateSchema.errors || []) {
      const path = pointerToPath(error.instancePath);
      const suffix = error.params?.missingProperty ? "." + error.params.missingProperty : error.params?.additionalProperty ? "." + error.params.additionalProperty : "";
      add(path + suffix, error.message || "não atende ao JSON Schema 0.1.0.");
    }
  }

  if (!isObject(project)) return { valid: false, errors };

  if (Array.isArray(project.scenes)) {
    const ids = new Set();
    project.scenes.forEach((scene, index) => {
      if (!isObject(scene)) return;
      const path = "$.scenes[" + index + "]";
      if (typeof scene.id === "string" && scene.id.length > 0) {
        if (ids.has(scene.id)) add(path + ".id", "identificador de cena duplicado.");
        ids.add(scene.id);
      }
      if (typeof scene.start === "number" && Number.isFinite(scene.start) &&
          typeof scene.end === "number" && Number.isFinite(scene.end)) {
        if (scene.end <= scene.start) add(path + ".end", "deve ser maior que start.");
        if (isObject(project.film) && typeof project.film.duration === "number" &&
            Number.isFinite(project.film.duration) && scene.end > project.film.duration) {
          add(path + ".end", "não pode ultrapassar a duração do filme.");
        }
      }
    });
  }

  if (isObject(project.validation) && project.validation.status === "approved") {
    const validation = project.validation;
    if (!Array.isArray(validation.checks) || validation.checks.length === 0) {
      add("$.validation.checks", "approved exige ao menos uma verificação registrada.");
    } else {
      validation.checks.forEach((check, index) => {
        if (!isObject(check)) return;
        if (!["passed", "not-applicable"].includes(check.status)) {
          add("$.validation.checks[" + index + "].status", "approved exige que todas as verificações estejam passed ou not-applicable.");
        }
        if (check.status === "passed" && !nonEmpty(check.evidence)) {
          add("$.validation.checks[" + index + "].evidence", "verificação aprovada exige evidência não vazia.");
        }
      });
    }
    if (!nonEmpty(validation.reviewer)) {
      add("$.validation.reviewer", "approved exige identificação do responsável pela revisão.");
    }
    if (!nonEmpty(validation.reviewedAt) || !Number.isFinite(Date.parse(validation.reviewedAt))) {
      add("$.validation.reviewedAt", "approved exige data e hora válida da revisão.");
    }
  }

  return { valid: structurallyValid && errors.length === 0, errors };
}

export function assertValidAnimationProject(project) {
  const result = validateAnimationProject(project);
  if (!result.valid) {
    const detail = result.errors.map((error) => error.path + ": " + error.message).join("\n");
    throw new TypeError("Projeto MathLab Motion Lab inválido:\n" + detail);
  }
  return project;
}
