import {readFileSync} from "node:fs";
import test from "node:test";import assert from "node:assert/strict";
import {createViewport} from "../src/core/geometry.js";
import {chooseCandidate,countCollisions,rectsOverlap,segmentIntersectsRect,textRect,wrapText} from "../src/core/labels.js";
import {createAnimationEngine} from "../src/animation-engine.js";
import {createSceneEngine} from "../src/scene-engine.js";
import {scenes,quadratic} from "../examples/funcao-quadratica/model.js";
import {renderQuadraticScene} from "../examples/funcao-quadratica/render.js";
import {drawPoint} from "../src/canvas2d.js";
import {FILM_UNIT,PLOT_ASPECT,WORLD,createQuadraticLayout,fitQuadraticLayout,typeScale} from "../examples/funcao-quadratica/layout.js";

// Larguras de desenho que correspondem aos cinco viewports validados (largura útil do canvas).
const WIDTHS=[364,703,925,976,1198];
const approx=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,`${a} difere de ${b}`);
const allRects=L=>[...L.xTicks,...L.yTicks,L.xName,L.yName,...Object.values(L.pointLabels)].map(l=>l.rect);

test("viewport aceita margens distintas e mantém ida e volta exata",()=>{
 const v=createViewport({width:800,height:500,xMin:-1,xMax:5,yMin:-2,yMax:5,padding:{left:40,right:90,top:60,bottom:30}});
 assert.equal(v.plot.width,670);assert.equal(v.plot.height,410);
 assert.deepEqual(v.toScreen(-1,5),{x:40,y:60});assert.deepEqual(v.toScreen(5,-2),{x:710,y:470});
 const w=v.toWorld(...Object.values(v.toScreen(2,-1)));approx(w.x,2,1e-12);approx(w.y,-1,1e-12);
 assert.throws(()=>createViewport({width:100,height:100,xMin:0,xMax:1,yMin:0,yMax:1,padding:{left:60,right:60,top:1,bottom:1}}),/inválidos/);
});

test("engine redimensiona o bitmap por pixelRatio sem mudar as unidades de desenho",()=>{
 let transform=null;const ctx={save(){},restore(){},fillRect(){},setTransform(...a){transform=a;}};
 const canvas={width:0,height:0,getContext:()=>ctx};
 const e=createAnimationEngine({canvas,sceneEngine:createSceneEngine({fps:30,duration:45,scenes}),renderScene(){},logicalWidth:400,logicalHeight:300,pixelRatio:2});
 assert.deepEqual([canvas.width,canvas.height],[800,600]);
 e.renderAt(1);assert.deepEqual(transform,[2,0,0,2,0,0]);
 e.resize(364,370.6,3);assert.deepEqual([canvas.width,canvas.height],[1092,1112]);assert.equal(e.width,364);
 assert.throws(()=>e.resize(0,10),/inválida/);
});

test("rótulos: quebra de linha, interseção e escolha de candidato",()=>{
 assert.deepEqual(wrapText("uma expressão uma curva",70,t=>t.length*10),["uma","expressão","uma","curva"]);
 assert.ok(segmentIntersectsRect({x:0,y:0},{x:10,y:10},{x0:4,y0:4,x1:6,y1:6}));
 assert.ok(!segmentIntersectsRect({x:0,y:0},{x:10,y:0},{x0:4,y0:4,x1:6,y1:6}));
 const seg=[[{x:0,y:5},{x:100,y:5}]];
 const pick=chooseCandidate([{rect:textRect(50,5,20,10,"center","middle")},{rect:textRect(50,30,20,10,"center","middle")}],{segments:seg});
 assert.equal(pick.index,1);assert.equal(pick.collisions,0);
 assert.ok(countCollisions({x0:-5,y0:0,x1:5,y1:5},{bounds:{x0:0,y0:0,x1:10,y1:10}})>=100);
});

test("a razão de escala x:y de 7:3 e a janela do plano valem em todos os tamanhos",()=>{
 approx(PLOT_ASPECT,0.5);
 for(const w of [...WIDTHS,1920]){
  const L=createQuadraticLayout({width:w,scenes}),v=L.viewport;
  const unitX=v.plot.width/(WORLD.xMax-WORLD.xMin),unitY=v.plot.height/(WORLD.yMax-WORLD.yMin);
  approx(unitX/unitY,FILM_UNIT.x/FILM_UNIT.y,1e-9);
  assert.deepEqual([v.xMin,v.xMax,v.yMin,v.yMax],[-1,5,-2,5]);
 }
});

test("raízes, vértice, intercepto e eixo de simetria ficam nas coordenadas corretas",()=>{
 for(const w of [...WIDTHS,1920]){
  const L=createQuadraticLayout({width:w,scenes}),v=L.viewport;
  for(const [key,[x,y]] of Object.entries({root1:[1,0],root3:[3,0],vertex:[2,-1],intercept:[0,3]})){
   const q=v.toWorld(L.points[key].x,L.points[key].y);approx(q.x,x,1e-9);approx(q.y,y,1e-9);
  }
  approx(v.toWorld(L.symmetry.x,0).x,quadratic.axisOfSymmetry,1e-9);
  // a curva desenhada é exatamente f(x) amostrada no viewport
  for(const p of L.curve){const q=v.toWorld(p.x,p.y);approx(q.y,quadratic.evaluate(q.x),1e-9);}
 }
});

test("tipografia tem pisos legíveis e não é proporcional à largura",()=>{
 const small=typeScale(364),film=typeScale(1920);
 assert.ok(small.title>=22&&small.subtitle>=16&&small.tick>=13&&small.point>=14&&small.axisName>=16&&small.credit>=15);
 // Se fosse proporcional ao canvas, o rótulo de 364 px teria 364/1920 do tamanho do filme (≈19%).
 assert.ok(small.tick/film.tick>0.6&&small.point/film.point>0.6);
 assert.ok(typeScale(1198).tick>small.tick&&typeScale(1198).tick<film.tick);
 assert.ok(film.tick>=20&&film.title===42);
});

test("nenhum rótulo colide com a curva, os eixos, os pontos ou outros rótulos",()=>{
 for(const w of [...WIDTHS,1920]){
  const L=createQuadraticLayout({width:w,scenes});
  assert.deepEqual(L.diagnostics,[],`largura ${w}: ${JSON.stringify(L.diagnostics)}`);
  const rects=allRects(L);
  rects.forEach((r,i)=>{
   assert.ok(r.x0>=0&&r.y0>=0&&r.x1<=L.width&&r.y1<=L.height,`rótulo fora do canvas em ${w}`);
   rects.slice(i+1).forEach(o=>assert.ok(!rectsOverlap(r,o),`rótulos sobrepostos em ${w}`));
   for(let k=1;k<L.curve.length;k++){
    const inside=p=>p.x>=L.plot.left&&p.x<=L.plot.right&&p.y>=L.plot.top&&p.y<=L.plot.bottom;
    if(inside(L.curve[k-1])||inside(L.curve[k]))assert.ok(!segmentIntersectsRect(L.curve[k-1],L.curve[k],r),`curva cruza rótulo em ${w}`);
   }
  });
  // pontos desenhados não cobrem rótulos
  for(const [key,p] of Object.entries(L.points)){const rad=L.dotRadius[key];
   rects.forEach(r=>assert.ok(!rectsOverlap(r,{x0:p.x-rad,y0:p.y-rad,x1:p.x+rad,y1:p.y+rad}),`ponto ${key} cobre rótulo em ${w}`));}
 }
});

test("a coordenada (3, 0) não é cruzada pela curva e o modo estreito usa legenda",()=>{
 const wide=createQuadraticLayout({width:1198,scenes});
 assert.equal(wide.labelMode,"inline");
 const r=wide.pointLabels.root3.rect;
 for(let k=1;k<wide.curve.length;k++)assert.ok(!segmentIntersectsRect(wide.curve[k-1],wide.curve[k],r));
 const narrow=createQuadraticLayout({width:364,scenes,measure:(t,s)=>t.length*s*0.6});
 assert.equal(narrow.labelMode,"legend");
 assert.deepEqual(narrow.legend.map(i=>i.key).sort(),["intercept","root1","root3","vertex"]);
 assert.ok(narrow.legend.every(i=>i.textY>narrow.plot.bottom),"legenda fica abaixo da área plotável");
});

test("o título tem folga em relação ao gráfico e o crédito fica abaixo da área plotável",()=>{
 for(const w of [...WIDTHS,1920]){
  const L=createQuadraticLayout({width:w,scenes}),h=L.header,ts=L.type;
  const nTitle=Math.max(...Object.values(L.text).map(t=>t.title.length));
  const titleBottom=h.titleTop+nTitle*h.titleLH;
  assert.ok(L.plot.top-titleBottom>=ts.axisName*1.5,`folga título-gráfico insuficiente em ${w}`);
  assert.ok(L.yName.rect.y0>=titleBottom,"rótulo y não invade o título");
  const legendBottom=Math.max(L.plot.bottom,...L.legend.map(i=>i.textY+ts.point/2));
  assert.ok(L.credit.y-ts.credit/2>legendBottom+ts.credit*0.5,`crédito próximo demais em ${w}`);
  assert.ok(L.credit.y+ts.credit/2<=L.height);
  assert.ok(L.xName.rect.x1<=L.width,"rótulo x cabe no canvas");
 }
});

test("a cena final desenha curva, 4 pontos e todos os textos dentro do canvas em cada largura",()=>{
 for(const w of WIDTHS){
  const L=createQuadraticLayout({width:w,scenes});
  const calls=[];let fills=0,lines=0;
  const ctx={save(){},restore(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){lines++;},stroke(){},fill(){fills++;},arc(){},setLineDash(){},fillText(t,x,y){calls.push({t,x,y});}};
  renderQuadraticScene(ctx,{...scenes.find(s=>s.id==="closing"),progress:1},{time:45},L);
  assert.ok(lines>300);
  assert.equal(fills,L.labelMode==="legend"?8:4,"4 pontos (e 4 marcadores na legenda, se houver)");
  for(const c of calls)assert.ok(c.x>=0&&c.x<=L.width&&c.y>=0&&c.y<=L.height,`texto "${c.t}" fora do canvas em ${w}`);
  const credit=calls.find(c=>c.t==="MathLab Motion Lab");assert.ok(credit&&credit.y>L.plot.bottom);
  for(const t of ["x","y","(1, 0)","(3, 0)","V (2, −1)","(0, 3)"])assert.ok(calls.some(c=>c.t===t),`falta o texto ${t} em ${w}`);
 }
});

test("o eixo de simetria só aparece a partir de 32 s e é interrompido ao redor do dígito 2",()=>{
 const L=createQuadraticLayout({width:1198,scenes});
 const run=time=>{let dashed=0;const ctx={save(){},restore(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},stroke(){dashed++;},fill(){},arc(){},setLineDash(){},fillText(){}};
  renderQuadraticScene(ctx,{...scenes.find(s=>s.id==="closing"),progress:1},{time},L);return dashed;};
 assert.ok(run(32)>run(31.99));
 assert.equal(L.symmetry.segments.length,2);
});

test("fitQuadraticLayout respeita a altura disponível sem remover conteúdo",()=>{
 const free=createQuadraticLayout({width:1198,scenes});
 const fitted=fitQuadraticLayout({maxWidth:1198,maxHeight:530,scenes});
 assert.ok(fitted.height<=530&&fitted.width<1198);
 assert.deepEqual(Object.keys(fitted.text),Object.keys(free.text));
 assert.equal(fitted.xTicks.length,free.xTicks.length);
 const impossible=fitQuadraticLayout({maxWidth:1198,maxHeight:100,scenes});
 assert.equal(impossible.width,560,"na impossibilidade a largura mínima é usada e a página rola");
 assert.equal(fitQuadraticLayout({maxWidth:1198,scenes}).width,1198);
});


test("marcador losangular usa geometria própria sem arco artificial",()=>{let arcs=0,lines=0,fills=0;const ctx={save(){},restore(){},beginPath(){},arc(){arcs++;},moveTo(){},lineTo(){lines++;},fill(){fills++;}};drawPoint(ctx,{x:10,y:10},{shape:"diamond",radius:6});assert.equal(arcs,0);assert.equal(lines,4);assert.equal(fills,1);});


test("fitQuadraticLayout mantém largura geométrica segura com DevTools acoplado",()=>{
 const L=fitQuadraticLayout({maxWidth:180,maxHeight:500,scenes});
 assert.equal(L.width,360);
 assert.ok(L.plot.width>0);
 assert.ok(L.plot.height>0);
 assert.ok(L.plot.left>=0);
 assert.ok(L.plot.right<=L.width);
});


test("descrição do gráfico é exposta por estrutura HTML nativa e relações ARIA",()=>{
 const html=readFileSync(new URL("../examples/funcao-quadratica/index.html",import.meta.url),"utf8");
 assert.match(html,/id="film"[^>]*aria-describedby="graph-summary"[^>]*aria-details="graph-details"/);
 assert.match(html,/<details id="graph-details"[^>]*>/);
 assert.match(html,/<summary>Descrição textual do gráfico<\/summary>/);
 assert.match(html,/<table><caption>Valores da função quadrática<\/caption>/);
 assert.match(html,/<th scope="col">x<\/th><th scope="col">f\(x\)<\/th>/);
 for(const phrase of ["Primeira raiz: (1, 0)","Segunda raiz: (3, 0)","Vértice: V = (2, −1)","Intercepto no eixo vertical: (0, 3)","Eixo de simetria: x = 2"])assert.ok(html.includes(phrase),`descrição ausente: ${phrase}`);
});
