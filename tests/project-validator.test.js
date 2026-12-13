import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateAnimationProject, assertValidAnimationProject } from "../src/project-validator.js";

const validProject = JSON.parse(await readFile(new URL("../examples/contract/valid-project.json", import.meta.url), "utf8"));
const quadraticPilot = JSON.parse(await readFile(new URL("../examples/contract/funcao-quadratica-project.json", import.meta.url), "utf8"));

test("aceita projeto válido conforme contrato 0.1.0", () => {
  const result=validateAnimationProject(validProject);
  assert.deepEqual(result,{valid:true,errors:[]});
  assert.equal(assertValidAnimationProject(validProject),validProject);
});

test("aceita o piloto de função quadrática no contrato 0.1.0",()=>{
  assert.deepEqual(validateAnimationProject(quadraticPilot),{valid:true,errors:[]});
  assert.equal(quadraticPilot.scenes.length,6);
  assert.equal(quadraticPilot.film.duration,45);
});

test("rejeita versão de contrato incompatível",()=>{
  const p=structuredClone(validProject);p.contractVersion="0.2.0";
  assert.ok(validateAnimationProject(p).errors.some(e=>e.path==="$.contractVersion"));
});

test("rejeita propriedades adicionais na raiz e em objetos aninhados",()=>{
  const root=structuredClone(validProject);root.unexpected=true;
  assert.ok(validateAnimationProject(root).errors.some(e=>e.path==="$.unexpected"));
  const nested=structuredClone(validProject);nested.metadata.internal=true;
  assert.ok(validateAnimationProject(nested).errors.some(e=>e.path==="$.metadata.internal"));
});

test("rejeita dimensões acima dos limites do schema",()=>{
  const p=structuredClone(validProject);p.film.width=7681;
  assert.ok(validateAnimationProject(p).errors.some(e=>e.path==="$.film.width"));
  p.film.width=1920;p.film.height=4321;
  assert.ok(validateAnimationProject(p).errors.some(e=>e.path==="$.film.height"));
});

test("rejeita fonte sem URI absoluta",()=>{
  const p=structuredClone(validProject);p.content.sources=[{title:"Fonte",uri:"/referencia"}];
  assert.ok(validateAnimationProject(p).errors.some(e=>e.path==="$.content.sources[0].uri"));
});

test("aceita URI relativa para asset conforme uri-reference",()=>{
  const p=structuredClone(validProject);
  p.assets=[{id:"asset-1",kind:"image",uri:"./assets/figura.svg",license:"CC BY 4.0",description:"Figura didática"}];
  assert.deepEqual(validateAnimationProject(p),{valid:true,errors:[]});
});

test("rejeita cenas duplicadas, invertidas ou além da duração",()=>{
  const duplicate=structuredClone(validProject);duplicate.scenes[1].id=duplicate.scenes[0].id;
  assert.ok(validateAnimationProject(duplicate).errors.some(e=>e.message.includes("duplicado")));
  const inverted=structuredClone(validProject);inverted.scenes[0].end=inverted.scenes[0].start;
  assert.ok(validateAnimationProject(inverted).errors.some(e=>e.path==="$.scenes[0].end"));
  const overflow=structuredClone(validProject);overflow.scenes[1].end=46;
  assert.ok(validateAnimationProject(overflow).errors.some(e=>e.path==="$.scenes[1].end"));
});

test("malformações de arrays retornam erros em vez de lançar exceções",()=>{
  for(const mutate of [
    p=>{p.content.definitions={};},
    p=>{p.content.formulas=null;},
    p=>{p.content.sources="fonte";},
    p=>{p.scenes[0].content=null;},
    p=>{p.assets=[null];},
    p=>{p.validation.checks=[null];}
  ]){
    const p=structuredClone(validProject);mutate(p);
    assert.doesNotThrow(()=>validateAnimationProject(p));
    assert.equal(validateAnimationProject(p).valid,false);
  }
});

test("approved exige verificações, evidências, responsável e data",()=>{
  const p=structuredClone(validProject);p.validation.status="approved";
  assert.ok(validateAnimationProject(p).errors.some(e=>e.path==="$.validation.status"));
  p.validation.checks=[{name:"Teste automatizado",status:"passed",evidence:"42 testes executados"}];
  p.validation.reviewer="Equipe MathLab";p.validation.reviewedAt="2026-12-12T20:00:00Z";
  assert.deepEqual(validateAnimationProject(p),{valid:true,errors:[]});
  p.validation.checks[0].evidence="";
  assert.ok(validateAnimationProject(p).errors.some(e=>e.path==="$.validation.checks[0].evidence"));
});

test("assertValidAnimationProject apresenta erros com caminhos",()=>{
  const p=structuredClone(validProject);p.projectId="ID inválido";
  assert.throws(()=>assertValidAnimationProject(p),/projectId/);
});
