import {drawAxes,drawGrid,drawPoint,drawPolyline,drawText} from "../../src/canvas2d.js";
import {createMeasure} from "../../src/core/labels.js";
import {scenes} from "./model.js";
import {FILM_WIDTH,createQuadraticLayout} from "./layout.js";

const INK="#172b4d",MUTED="#536273",LABEL="#263548",BLUE="#1769aa",AMBER="#d18a24",GREEN="#21865b",RED="#c44d36";
const COLORS={root1:RED,root3:RED,vertex:AMBER,intercept:GREEN};

// Layout padrão: o quadro de filme 1920×1080, usado quando quem chama não fornece um layout.
let filmCache=null;
function filmLayout(ctx){
 if(!filmCache||filmCache.ctx!==ctx)filmCache={ctx,layout:createQuadraticLayout({width:FILM_WIDTH,height:1080,scenes,measure:createMeasure(ctx)})};
 return filmCache.layout;
}

/**
 * Desenha a cena ativa. `layout` (createQuadraticLayout) define tamanhos, margens e posição dos rótulos;
 * a matemática (curva, pontos, eixo de simetria) vem do viewport do layout e não depende dele para mudar.
 */
export function renderQuadraticScene(ctx,scene,filmState,layout=filmLayout(ctx)){
 const {id,progress}=scene,L=layout,ts=L.type,v=L.viewport,text=L.text[id],h=L.header;
 text.title.forEach((line,i)=>drawText(ctx,line,h.titleX,h.titleTop+(i+0.5)*h.titleLH,{size:ts.title,weight:700,color:INK}));
 // O crédito fica abaixo da área plotável para que a parábola nunca o cruze.
 if(id==="closing")drawText(ctx,text.credit,L.credit.x,L.credit.y,{size:ts.credit,weight:400,color:MUTED});
 else text.subtitle.forEach((line,i)=>drawText(ctx,line,h.titleX,h.subTop+(i+0.5)*h.subLH,{size:ts.subtitle,weight:400,color:MUTED}));
 if(id==="opening")return;
 drawGrid(ctx,v,{lineWidth:ts.grid});
 drawAxes(ctx,v,{lineWidth:ts.axis,labels:false});
 for(const n of [L.xName,L.yName])drawText(ctx,n.text,n.x,n.y,{size:ts.axisName,style:"italic",align:n.align,baseline:n.baseline,color:LABEL});
 for(const t of [...L.xTicks,...L.yTicks])drawText(ctx,t.text,t.x,t.y,{size:ts.tick,align:t.align,baseline:t.baseline,color:LABEL});
 if(id==="expression"){
  drawText(ctx,"a = 1  |  b = −4  |  c = 3",L.credit.x,L.credit.y,{size:ts.subtitle,color:BLUE});
  return;
 }
 ctx.save();
 ctx.beginPath();
 ctx.rect(L.plot.left,L.plot.top,L.plot.width,L.plot.height);
 ctx.clip();
 drawPolyline(ctx,L.curve,{color:BLUE,width:ts.curve,progress:id==="graph"?progress:1});
 ctx.restore();
 const dot=(key,color)=>drawPoint(ctx,L.points[key],{color,radius:L.dotRadius[key],shape:key==="root3"?"diamond":"circle"});
 // Coordenadas: ao lado do ponto (modo inline) ou na legenda abaixo do gráfico (modo legend).
 const label=key=>{
  if(L.labelMode==="legend"){
   const item=L.legend.find(i=>i.key===key);
   drawPoint(ctx,{x:item.swatchX,y:item.swatchY},{color:COLORS[key],radius:ts.dot,shape:key==="root3"?"diamond":"circle"});
   drawText(ctx,item.text,item.textX,item.textY,{size:ts.point,color:LABEL});
   return;
  }
  const l=L.pointLabels[key];drawText(ctx,l.text,l.x,l.y,{size:ts.point,align:l.align,baseline:l.baseline,color:LABEL});
 };
 if(id==="roots"||id==="vertex"||id==="closing"){dot("root1",RED);label("root1");dot("root3",RED);label("root3");}
 if(id==="vertex"||id==="closing"){dot("vertex",AMBER);label("vertex");}
 if(id==="closing"){dot("intercept",GREEN);label("intercept");}
 if(filmState.time>=32){
  ctx.save();ctx.setLineDash([ts.dash,ts.dash]);ctx.strokeStyle=AMBER;ctx.lineWidth=ts.dashWidth;
  for(const [y0,y1] of L.symmetry.segments){ctx.beginPath();ctx.moveTo(L.symmetry.x,y0);ctx.lineTo(L.symmetry.x,y1);ctx.stroke();}
  ctx.restore();
 }
}
