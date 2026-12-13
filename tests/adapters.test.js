import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const chat=await readFile(new URL("../skills/chatgpt/SKILL.md",import.meta.url),"utf8");
const gem=await readFile(new URL("../skills/gemini/GEM.md",import.meta.url),"utf8");
const integration=await readFile(new URL("../integration/mathlab-aulas-visuais/README.md",import.meta.url),"utf8");
const architecture=await readFile(new URL("../docs/arquitetura-multiplataforma.md",import.meta.url),"utf8");
const shared=await readFile(new URL("../skills/shared/PROJECT-GENERATION.md",import.meta.url),"utf8");
const chatSetup=await readFile(new URL("../skills/chatgpt/SETUP.md",import.meta.url),"utf8");
const gemSetup=await readFile(new URL("../skills/gemini/SETUP.md",import.meta.url),"utf8");

test("adaptadores ChatGPT e Gemini usam o contrato 0.1.0 e as mesmas regras críticas",()=>{
  for(const [name,text] of [["ChatGPT",chat],["Gemini",gem]]){
    assert.match(text,/animation-project-0\.1\.0\.schema\.json/);
    assert.match(text,/content\.sources/);
    assert.match(text,/validation\.status/);
    assert.match(text,/needs-review/);
    assert.match(text,/Biblioteca MRD/);
    assert.match(text,/showRoots/);
    assert.match(text,/showAxisOfSymmetry/);
    assert.match(text,/Criar/);
    assert.doesNotMatch(text,/importador do MathLab Aulas Visuais ainda não foi implementado/i);
    assert.ok(name.length>0);
  }
});

test("ambos os adaptadores proíbem aprovação sem evidência e código executável em scene.data",()=>{
  for(const text of [chat,gem]){
    assert.match(text,/Não use.*approved|Nunca use.*approved|Não declare.*approved/i);
    assert.match(text,/HTML|JavaScript/);
    assert.match(text,/equivalente textual/i);
  }
});

test("padrão compartilhado define arrays obrigatórios, renderização declarativa e auditoria",()=>{
  assert.match(shared,/content\.sources/);
  assert.match(shared,/assets/);
  assert.match(shared,/polyline/);
  assert.match(shared,/showVertex/);
  assert.match(shared,/Draft 2020-12/);
  assert.match(shared,/evidências/);
});

test("setup docs distinguish ready instructions from manual account installation",()=>{
  assert.match(chatSetup,/ação.*manual|realizada na conta/i);
  assert.match(gemSetup,/ação manual|dependem de ação manual/i);
  assert.match(chatSetup,/animation-project-0\.1\.0\.schema\.json/);
  assert.match(gemSetup,/animation-project-0\.1\.0\.schema\.json/);
});

test("documentação descreve a integração entregue e usa o identificador real do contrato",()=>{
  assert.match(gem,/contractVersion: "0\.1\.0"/);
  assert.doesNotMatch(gem,/mathlab\.motion-project\/0\.1\.0/);
  assert.match(integration,/Estúdio Motion Lab/);
  assert.match(integration,/PowerPoint/);
  assert.doesNotMatch(integration,/Ainda não existe aqui um importador funcional/);
  assert.match(architecture,/prévia Canvas 2D/);
  assert.doesNotMatch(architecture,/importador no MathLab Aulas Visuais/);
});
