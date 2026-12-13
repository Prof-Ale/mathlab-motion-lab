const STATUSES = new Set(["draft", "validating", "approved", "rejected", "needs-review"]);
const CHECK_STATUSES = new Set(["passed", "failed", "not-run", "not-applicable"]);
const ASSET_KINDS = new Set(["image", "audio", "video", "font", "data", "other"]);

function isObject(value) { return value !== null && typeof value === "object" && !Array.isArray(value); }
function nonEmpty(value) { return typeof value === "string" && value.trim().length > 0; }
function finitePositive(value) { return typeof value === "number" && Number.isFinite(value) && value > 0; }
function validUri(value, { absolute = false } = {}) {
  if (typeof value !== "string" || value.trim() === "") return false;
  if (absolute && !/^[A-Za-z][A-Za-z0-9+.-]*:/.test(value)) return false;
  try {
    const parsed = new URL(value, "https://motion-lab.invalid/base/");
    return !absolute || Boolean(parsed.protocol);
  } catch { return false; }
}
function validDate(value, dateTime = false) {
  if (typeof value !== "string") return false;
  if (dateTime) return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value));
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value));
}

/** Validate JSON Schema 0.1.0 constraints plus documented cross-field rules. */
export function validateAnimationProject(project) {
  const errors = [];
  const add = (path, message) => errors.push({ path, message });
  const object = (value, path, allowed) => {
    if (!isObject(value)) { add(path, "deve ser um objeto."); return false; }
    if (allowed) for (const key of Object.keys(value)) if (!allowed.includes(key)) add(path + "." + key, "propriedade não permitida pelo contrato 0.1.0.");
    return true;
  };
  const string = (value, path) => { if (!nonEmpty(value)) add(path, "deve ser uma string não vazia."); };
  const array = (value, path, min = 0) => {
    if (!Array.isArray(value)) { add(path, "deve ser um array."); return false; }
    if (value.length < min) add(path, \`deve conter pelo menos \${min} item(ns).\`);
    return true;
  };

  if (!object(project, "$", ["contractVersion","projectId","metadata","learning","content","film","scenes","assets","accessibility","validation"])) return { valid: false, errors };
  if (project.contractVersion !== "0.1.0") add("$.contractVersion", "versão incompatível; esperado 0.1.0.");
  if (typeof project.projectId !== "string" || !/^[a-z0-9][a-z0-9._-]*$/.test(project.projectId)) add("$.projectId", "use identificador minúsculo com letras, números, ponto, sublinhado ou hífen.");

  if (object(project.metadata, "$.metadata", ["title","language","author","projectVersion","description","createdAt"])) {
    for (const key of ["title","author","description"]) string(project.metadata[key], \`$.metadata.\${key}\`);
    if (project.metadata.language !== "pt-BR") add("$.metadata.language", "deve ser pt-BR.");
    if (typeof project.metadata.projectVersion !== "string" || !/^\\d+\\.\\d+\\.\\d+$/.test(project.metadata.projectVersion)) add("$.metadata.projectVersion", "deve seguir MAJOR.MINOR.PATCH.");
    if (project.metadata.createdAt !== undefined && !validDate(project.metadata.createdAt, true)) add("$.metadata.createdAt", "deve ser data e hora ISO 8601 válida.");
  }

  if (object(project.learning, "$.learning", ["stage","audience","objective","priorKnowledge"])) {
    for (const key of ["stage","audience","objective"]) string(project.learning[key], \`$.learning.\${key}\`);
    if (array(project.learning.priorKnowledge, "$.learning.priorKnowledge")) project.learning.priorKnowledge.forEach((v,i)=>string(v,\`$.learning.priorKnowledge[\${i}]\`));
  }

  if (object(project.content, "$.content", ["domain","concepts","definitions","formulas","sources"])) {
    string(project.content.domain, "$.content.domain");
    if (array(project.content.concepts, "$.content.concepts", 1)) project.content.concepts.forEach((v,i)=>string(v,\`$.content.concepts[\${i}]\`));
    for (const key of ["definitions","formulas","sources"]) if (project.content[key] !== undefined && !Array.isArray(project.content[key])) add(\`$.content.\${key}\`, "deve ser um array.");
    if (Array.isArray(project.content.definitions)) project.content.definitions.forEach((v,i)=>{
      const p=\`$.content.definitions[\${i}]\`;
      if(object(v,p,["term","meaning"])){string(v.term,p+".term");string(v.meaning,p+".meaning");}
    });
    if (Array.isArray(project.content.formulas)) project.content.formulas.forEach((v,i)=>{
      const p=\`$.content.formulas[\${i}]\`;
      if(object(v,p,["expression","meaning"])){string(v.expression,p+".expression");string(v.meaning,p+".meaning");}
    });
    if (Array.isArray(project.content.sources)) project.content.sources.forEach((v,i)=>{
      const p=\`$.content.sources[\${i}]\`;
      if(object(v,p,["title","uri","accessedAt"])){
        string(v.title,p+".title");
        if(!validUri(v.uri,{absolute:true})) add(p+".uri","deve ser URI absoluta válida.");
        if(v.accessedAt!==undefined&&!validDate(v.accessedAt)) add(p+".accessedAt","deve ser data ISO 8601 válida.");
      }
    });
  }

  if (object(project.film, "$.film", ["width","height","fps","duration"])) {
    if (!Number.isInteger(project.film.width) || project.film.width < 1 || project.film.width > 7680) add("$.film.width","deve ser inteiro entre 1 e 7680.");
    if (!Number.isInteger(project.film.height) || project.film.height < 1 || project.film.height > 4320) add("$.film.height","deve ser inteiro entre 1 e 4320.");
    if (!finitePositive(project.film.fps) || project.film.fps > 120) add("$.film.fps","deve ser maior que zero e no máximo 120.");
    if (!finitePositive(project.film.duration)) add("$.film.duration","deve ser duração positiva.");
  }

  if (array(project.scenes, "$.scenes", 1)) {
    const ids = new Set();
    project.scenes.forEach((scene,i)=>{
      const p=\`$.scenes[\${i}]\`;
      if(!object(scene,p,["id","start","end","pedagogicalPurpose","content","visual","textEquivalent","data"])) return;
      string(scene.id,p+".id");
      if(nonEmpty(scene.id)){if(ids.has(scene.id))add(p+".id","identificador de cena duplicado.");ids.add(scene.id);}
      if(typeof scene.start!=="number"||!Number.isFinite(scene.start)||scene.start<0)add(p+".start","deve ser número finito não negativo.");
      if(typeof scene.end!=="number"||!Number.isFinite(scene.end)||scene.end<=0)add(p+".end","deve ser número finito maior que zero.");
      if(typeof scene.start==="number"&&typeof scene.end==="number"&&Number.isFinite(scene.start)&&Number.isFinite(scene.end)&&scene.end<=scene.start)add(p+".end","deve ser maior que start.");
      if(isObject(project.film)&&finitePositive(project.film.duration)&&Number.isFinite(scene.end)&&scene.end>project.film.duration)add(p+".end","não pode ultrapassar a duração do filme.");
      string(scene.pedagogicalPurpose,p+".pedagogicalPurpose");
      if(array(scene.content,p+".content"))scene.content.forEach((v,j)=>string(v,\`\${p}.content[\${j}]\`));
      if(object(scene.visual,p+".visual",["description","motion","emphasis"])){
        string(scene.visual.description,p+".visual.description");
        if(scene.visual.motion!==undefined&&typeof scene.visual.motion!=="string")add(p+".visual.motion","deve ser string.");
        if(scene.visual.emphasis!==undefined&&array(scene.visual.emphasis,p+".visual.emphasis"))scene.visual.emphasis.forEach((v,j)=>string(v,\`\${p}.visual.emphasis[\${j}]\`));
      }
      string(scene.textEquivalent,p+".textEquivalent");
      if(scene.data!==undefined&&!object(scene.data,p+".data")){}
    });
  }

  if(array(project.assets,"$.assets"))project.assets.forEach((asset,i)=>{
    const p=\`$.assets[\${i}]\`;
    if(!object(asset,p,["id","kind","uri","license","description","source"]))return;
    for(const key of ["id","license","description"])string(asset[key],p+"."+key);
    if(!ASSET_KINDS.has(asset.kind))add(p+".kind","tipo de recurso inválido.");
    if(!validUri(asset.uri))add(p+".uri","deve ser URI ou URI relativa válida.");
    if(asset.source!==undefined&&typeof asset.source!=="string")add(p+".source","deve ser string.");
  });

  if(object(project.accessibility,"$.accessibility",["essentialInformationHasTextEquivalent","colorNotSoleCarrier","audioNotRequired","keyboardReviewRequired","notes"])){
    for(const key of ["essentialInformationHasTextEquivalent","colorNotSoleCarrier","audioNotRequired"])if(project.accessibility[key]!==true)add("$.accessibility."+key,"deve ser true.");
    if(typeof project.accessibility.keyboardReviewRequired!=="boolean")add("$.accessibility.keyboardReviewRequired","deve ser boolean.");
    if(project.accessibility.notes!==undefined&&array(project.accessibility.notes,"$.accessibility.notes"))project.accessibility.notes.forEach((v,i)=>string(v,\`$.accessibility.notes[\${i}]\`));
  }

  if(object(project.validation,"$.validation",["status","checks","limitations","reviewedAt","reviewer"])){
    const v=project.validation;
    if(!STATUSES.has(v.status))add("$.validation.status","estado de validação inválido.");
    if(array(v.checks,"$.validation.checks"))v.checks.forEach((check,i)=>{
      const p=\`$.validation.checks[\${i}]\`;
      if(!object(check,p,["name","status","evidence","tool"]))return;
      string(check.name,p+".name");
      if(!CHECK_STATUSES.has(check.status))add(p+".status","estado de verificação inválido.");
      if(typeof check.evidence!=="string")add(p+".evidence","deve ser string.");
      if(check.tool!==undefined&&typeof check.tool!=="string")add(p+".tool","deve ser string.");
    });
    if(array(v.limitations,"$.validation.limitations"))v.limitations.forEach((x,i)=>string(x,\`$.validation.limitations[\${i}]\`));
    if(v.reviewedAt!==undefined&&!validDate(v.reviewedAt,true))add("$.validation.reviewedAt","deve ser data e hora ISO 8601 válida.");
    if(v.reviewer!==undefined&&typeof v.reviewer!=="string")add("$.validation.reviewer","deve ser string.");
    if(v.status==="approved"){
      if(!Array.isArray(v.checks)||v.checks.length===0)add("$.validation.status","approved exige ao menos uma verificação registrada.");
      else v.checks.forEach((c,i)=>{
        if(!isObject(c)||!["passed","not-applicable"].includes(c.status))add(\`$.validation.checks[\${i}].status\`,"approved exige que todas as verificações estejam passed ou not-applicable.");
        if(c?.status==="passed"&&!nonEmpty(c.evidence))add(\`$.validation.checks[\${i}].evidence\`,"verificação aprovada exige evidência não vazia.");
      });
      if(!nonEmpty(v.reviewer))add("$.validation.reviewer","approved exige identificação do responsável pela revisão.");
      if(!validDate(v.reviewedAt,true))add("$.validation.reviewedAt","approved exige data e hora da revisão.");
    }
  }

  return { valid: errors.length===0, errors };
}

export function assertValidAnimationProject(project) {
  const result=validateAnimationProject(project);
  if(!result.valid){
    const detail=result.errors.map(e=>\`\${e.path}: \${e.message}\`).join("\\n");
    throw new TypeError(\`Projeto MathLab Motion Lab inválido:\\n\${detail}\`);
  }
  return project;
}
