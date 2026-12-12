/**
 * Layout responsivo da cena da função quadrática.
 *
 * Princípios (ver docs/decisoes-tecnicas-v0.2.2-layout-responsivo.md):
 *  1. A matemática não muda. Janela do plano x∈[-1,5], y∈[-2,5] e razão de escala
 *     x:y = 280:120 (7:3) herdada do desenho original em 1920×1080. Só o tamanho absoluto muda.
 *  2. O desenho usa pixels CSS (o bitmap é multiplicado por devicePixelRatio na engine).
 *     Assim "13 px" é 13 px na tela, em qualquer largura.
 *  3. Tipografia tem critério próprio: cada papel (título, subtítulo, numeração, coordenadas,
 *     nome dos eixos, crédito) interpola entre um piso legível (largura 360) e o tamanho do
 *     filme (largura 1920). Ela nunca é reduzida proporcionalmente ao canvas.
 *  4. Rótulos são posicionados por busca determinística de candidatos sem colisão com a curva,
 *     os eixos, os pontos e outros rótulos. As posições não dependem do tempo da animação.
 */
import {createViewport,sampleFunction} from "../../src/core/geometry.js";
import {chooseCandidate,createMeasure,textRect,wrapText} from "../../src/core/labels.js";
import {quadratic} from "./model.js";

export const WORLD=Object.freeze({xMin:-1,xMax:5,yMin:-2,yMax:5});
/** Pixels por unidade no desenho original (1920×1080, margem 120): 280 em x, 120 em y. */
export const FILM_UNIT=Object.freeze({x:280,y:120});
/** Altura/largura da área plotável que preserva a razão de escala original (= 0,5). */
export const PLOT_ASPECT=((WORLD.yMax-WORLD.yMin)*FILM_UNIT.y)/((WORLD.xMax-WORLD.xMin)*FILM_UNIT.x);
export const MIN_WIDTH=360, FILM_WIDTH=1920;

const clamp01=v=>Math.min(1,Math.max(0,v));
const lerp=(a,b,t)=>a+(b-a)*t;

/** Escala tipográfica por papel. Cada par é [valor em 360 px de largura, valor em 1920 px]. */
export function typeScale(width){
 const t=clamp01((width-MIN_WIDTH)/(FILM_WIDTH-MIN_WIDTH)),f=(a,b)=>lerp(a,b,t);
 return Object.freeze({t,
  title:f(22,42),subtitle:f(16,24),tick:f(13,20),point:f(14,22),axisName:f(17,26),credit:f(15,24),
  curve:f(3.5,7),axis:f(1.75,2.5),grid:1,dot:f(5,8),dash:f(5,10),dashWidth:f(2,3),
  pad:f(12,40),bottom:f(16,60)});
}

function segmentsOf(points,plot){
 const inside=p=>p.x>=plot.left-1&&p.x<=plot.right+1&&p.y>=plot.top-1&&p.y<=plot.bottom+1,out=[];
 for(let i=1;i<points.length;i++)if(inside(points[i-1])||inside(points[i]))out.push([points[i-1],points[i]]);
 return out;
}

/**
 * @param {{width:number,height?:number,scenes:Array,measure?:Function}} options
 * Sem `height`, a altura resulta do conteúdo (modo navegador). Com `height`, a área plotável
 * é reduzida, mantendo a razão de escala, até caber (modo filme 1920×1080).
 */
export function createQuadraticLayout({width,height,scenes,measure=createMeasure(null),labelMode="auto"}){
 if(labelMode==="auto"){
  const inline=buildLayout({width,height,scenes,measure,labelMode:"inline"});
  return inline.diagnostics.some(d=>d.kind==="point")?buildLayout({width,height,scenes,measure,labelMode:"legend"}):inline;
 }
 return buildLayout({width,height,scenes,measure,labelMode});
}

function buildLayout({width,height,scenes,measure,labelMode}){
 const ts=typeScale(width);
 const m=Math.max(Math.round(width*0.0625),Math.ceil(ts.axisName+14));
 const wrapWidth=width-2*m;
 const text={};let nTitle=1,nSub=1;
 for(const s of scenes){
  const title=wrapText(s.data.title,wrapWidth,t=>measure(t,ts.title,700));
  const subtitle=s.id==="closing"?[]:wrapText(s.data.subtitle,wrapWidth,t=>measure(t,ts.subtitle,400));
  text[s.id]={title,subtitle,credit:s.id==="closing"?s.data.subtitle:null};
  nTitle=Math.max(nTitle,title.length);nSub=Math.max(nSub,subtitle.length);
 }
 const titleLH=ts.title*1.2,subLH=ts.subtitle*1.35;
 const titleTop=ts.pad,subTop=titleTop+nTitle*titleLH+ts.subtitle*0.3;
 const headerBottom=subTop+nSub*subLH;
 const plotTop=headerBottom+ts.subtitle*0.6+ts.axisName*1.5;
 const legendMode=labelMode==="legend";
 const LEGEND=[["root1","(1, 0)"],["root3","(3, 0)"],["vertex","V (2, −1)"],["intercept","(0, 3)"]];
 // Legenda das coordenadas (modo estreito): linhas de marcador + texto, quebrando quando não cabe.
 const legendRowH=ts.point*1.6,legendGap=ts.point*0.7,swatch=ts.dot,itemGap=ts.point*1.1;
 const legendItems=LEGEND.map(([key,label])=>({key,text:label,w:measure(label,ts.point,600)}));
 const legendRows=[];
 if(legendMode){
  let row=[],x=0;const limit=width-2*m;
  for(const it of legendItems){
   const iw=swatch*2+6+it.w;
   if(row.length&&x+iw>limit){legendRows.push(row);row=[];x=0;}
   row.push({...it,dx:x,iw});x+=iw+itemGap;
  }
  if(row.length)legendRows.push(row);
 }
 const legendHeight=legendMode?legendGap+legendRows.length*legendRowH:0;
 const creditBelowPlot=ts.credit*1.6;

 let plotW=width-2*m,plotH=plotW*PLOT_ASPECT,creditY,totalHeight;
 if(height===undefined){
  creditY=plotTop+plotH+legendHeight+creditBelowPlot;totalHeight=creditY+ts.bottom;
 }else{
  creditY=height-ts.bottom;totalHeight=height;
  plotH=Math.min(plotH,creditY-creditBelowPlot-legendHeight-plotTop);plotW=plotH/PLOT_ASPECT;
 }
 const left=(width-plotW)/2;
 const viewport=createViewport({width,height:totalHeight,...WORLD,padding:{left,right:left,top:plotTop,bottom:totalHeight-(plotTop+plotH)}});
 const {plot}=viewport,toScreen=viewport.toScreen;
 const bounds={x0:0,y0:0,x1:width,y1:totalHeight};

 // Elementos fixos do desenho (posições independentes do tempo).
 const curve=sampleFunction(x=>quadratic.evaluate(x),WORLD.xMin,WORLD.xMax,361).map(p=>toScreen(p.x,p.y));
 const P={root1:toScreen(1,0),root3:toScreen(3,0),vertex:toScreen(2,-1),intercept:toScreen(0,3)};
 const origin=toScreen(0,0),r=ts.dot;
 const dotR={root1:r,root3:r,vertex:r*1.4,intercept:r};
 const dotRects=Object.entries(P).map(([k,p])=>({x0:p.x-dotR[k],y0:p.y-dotR[k],x1:p.x+dotR[k],y1:p.y+dotR[k]}));
 const axisSegs=[[{x:plot.left,y:origin.y},{x:plot.right,y:origin.y}],[{x:origin.x,y:plot.top},{x:origin.x,y:plot.bottom}]];
 const curveSegs=segmentsOf(curve,plot);
 const symmetryX=toScreen(quadratic.axisOfSymmetry,0).x;
 const symmetrySeg=[{x:symmetryX,y:plot.top},{x:symmetryX,y:plot.bottom}];
 const placed=[],diagnostics=[];

 // Numeração dos eixos: preferência abaixo/esquerda; alternativa acima/direita quando houver colisão.
 const tickH=ts.tick*0.95,gapX=ts.dot+5,gapY=ts.tick*0.55+2;
 const xTicks=[],yTicks=[];
 const tickObstacles=()=>({rects:[...dotRects,...placed],segments:[...curveSegs,...axisSegs],bounds,padding:3});
 for(let k=Math.ceil(WORLD.xMin);k<=WORLD.xMax;k++){
  if(k===0)continue;const p=toScreen(k,0),label=String(k),w=measure(label,ts.tick,600);
  const pick=chooseCandidate([
   {rect:textRect(p.x,p.y+gapX,w,tickH,"center","top"),x:p.x,y:p.y+gapX,align:"center",baseline:"top"},
   {rect:textRect(p.x,p.y-gapX,w,tickH,"center","bottom"),x:p.x,y:p.y-gapX,align:"center",baseline:"bottom"}
  ],tickObstacles());
  const item={text:label,value:k,...pick};xTicks.push(item);placed.push(pick.rect);
  if(pick.collisions)diagnostics.push({kind:"xTick",text:label,collisions:pick.collisions});
 }
 let yTicksOnRight=false; // depois que um valor vai para a direita, os maiores acompanham (evita o 4 de um lado e o 5 do outro)
 for(let k=Math.ceil(WORLD.yMin);k<=WORLD.yMax;k++){
  if(k===0)continue;const p=toScreen(0,k),label=String(k),w=measure(label,ts.tick,600);
  const leftC={rect:textRect(p.x-gapY,p.y,w,tickH,"right","middle"),x:p.x-gapY,y:p.y,align:"right",baseline:"middle"};
  const rightC={rect:textRect(p.x+gapY,p.y,w,tickH,"left","middle"),x:p.x+gapY,y:p.y,align:"left",baseline:"middle"};
  const pick=chooseCandidate(yTicksOnRight?[rightC,leftC]:[leftC,rightC],tickObstacles());
  if(pick.align==="left")yTicksOnRight=true;
  const item={text:label,value:k,...pick};yTicks.push(item);placed.push(pick.rect);
  if(pick.collisions)diagnostics.push({kind:"yTick",text:label,collisions:pick.collisions});
 }

 // Nomes dos eixos: x à direita da ponta do eixo, y acima da ponta.
 const axisH=ts.axisName*1.0;
 const xName=(()=>{const w=measure("x",ts.axisName,600,"italic"),x=plot.right+ts.axisName*0.5+2;return{text:"x",x,y:origin.y,align:"left",baseline:"middle",rect:textRect(x,origin.y,w,axisH,"left","middle")};})();
 const yName=(()=>{const w=measure("y",ts.axisName,600,"italic"),y=plot.top-ts.axisName*0.75;return{text:"y",x:origin.x,y,align:"center",baseline:"middle",rect:textRect(origin.x,y,w,axisH,"center","middle")};})();
 placed.push(xName.rect,yName.rect);

 // Coordenadas dos pontos notáveis, em ordem de preferência.
 const pointH=ts.point*1.05,gap=ts.dot+4;
 const around={
  ur:(p,w)=>({x:p.x+gap,y:p.y-gap,align:"left",baseline:"bottom"}),
  ul:(p,w)=>({x:p.x-gap,y:p.y-gap,align:"right",baseline:"bottom"}),
  lr:(p,w)=>({x:p.x+gap,y:p.y+gap,align:"left",baseline:"top"}),
  ll:(p,w)=>({x:p.x-gap,y:p.y+gap,align:"right",baseline:"top"}),
  r:(p,w)=>({x:p.x+gap,y:p.y,align:"left",baseline:"middle"}),
  l:(p,w)=>({x:p.x-gap,y:p.y,align:"right",baseline:"middle"})
 };
 const defs=[
  {key:"intercept",text:"(0, 3)",order:["ur","r","ul"]},
  {key:"root1",text:"(1, 0)",order:["ur","ll","ul","lr"]},
  {key:"root3",text:"(3, 0)",order:["ul","lr","ur","ll"]},
  {key:"vertex",text:"V (2, −1)",order:["lr","ll","r","l"]}
 ];
 const pointLabels={};
 for(const d of legendMode?[]:defs){
  const p=P[d.key],w=measure(d.text,ts.point,600);
  const pick=chooseCandidate(d.order.map(name=>{const a=around[name](p,w);return{...a,name,rect:textRect(a.x,a.y,w,pointH,a.align,a.baseline)};}),
   {rects:[...dotRects.filter((_,i)=>Object.keys(P)[i]!==d.key),...placed],segments:[...curveSegs,...axisSegs,symmetrySeg],bounds,padding:4});
  pointLabels[d.key]={text:d.text,...pick};placed.push(pick.rect);
  if(pick.collisions)diagnostics.push({kind:"point",text:d.text,collisions:pick.collisions});
 }

 // O eixo de simetria é interrompido ao redor da numeração "2" (evita traço atravessando o dígito).
 const two=xTicks.find(t=>t.value===quadratic.axisOfSymmetry),knock=2;
 const symmetrySegments=(two&&two.rect.x0<=symmetryX&&two.rect.x1>=symmetryX)
  ?[[plot.top,two.rect.y0-knock],[two.rect.y1+knock,plot.bottom]].filter(([a,b])=>b>a)
  :[[plot.top,plot.bottom]];

 const legend=legendRows.flatMap((row,i)=>row.map(it=>({key:it.key,text:it.text,
  swatchX:left+it.dx+swatch,swatchY:plot.bottom+legendGap+(i+0.5)*legendRowH,textX:left+it.dx+swatch*2+6,textY:plot.bottom+legendGap+(i+0.5)*legendRowH})));
 return Object.freeze({
  labelMode,legend,width,height:totalHeight,type:ts,bounds,viewport,plot,left,
  header:{titleX:left,titleTop,titleLH,subTop,subLH,wrapWidth},
  text,credit:{x:left,y:creditY},
  curve,points:P,dotRadius:dotR,
  xTicks,yTicks,xName,yName,pointLabels,
  symmetry:{x:symmetryX,segments:symmetrySegments},
  diagnostics
 });
}

/**
 * Maior layout (até maxWidth) cuja altura cabe em maxHeight. Se nem a largura mínima couber,
 * devolve a largura mínima e a página rola; nenhum elemento é removido.
 */
export function fitQuadraticLayout({maxWidth,maxHeight=Infinity,minWidth=560,scenes,measure}){
 const build=w=>createQuadraticLayout({width:w,scenes,measure});
 // Mantém geometria válida quando painéis acoplados do navegador comprimem o palco.
 const safeMinWidth=360;
 const top=Math.max(safeMinWidth,Math.floor(maxWidth));
 const full=build(top);
 if(full.height<=maxHeight)return full;
 let lo=Math.min(top,Math.floor(minWidth)),hi=top,best=build(lo);
 if(best.height>maxHeight)return best;
 while(hi-lo>1){
  const mid=Math.floor((lo+hi)/2),candidate=build(mid);
  if(candidate.height<=maxHeight){lo=mid;best=candidate;}else hi=mid;
 }
 return best;
}
