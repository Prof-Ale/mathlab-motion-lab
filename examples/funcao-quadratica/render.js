import {createViewport,sampleFunction} from "../../src/core/geometry.js";
import {drawAxes,drawGrid,drawPolyline,drawPoint,drawText} from "../../src/canvas2d.js";
import {quadratic} from "./model.js";
const viewport=createViewport({width:1920,height:1080,xMin:-1,xMax:5,yMin:-2,yMax:5,padding:120});
const curve=sampleFunction(x=>quadratic.evaluate(x),-1,5,361).map(p=>viewport.toScreen(p.x,p.y));
const root1=viewport.toScreen(1,0),root3=viewport.toScreen(3,0),vertex=viewport.toScreen(2,-1),intercept=viewport.toScreen(0,3);
export function renderQuadraticScene(ctx,scene,filmState){
 const {id,progress,data}=scene;
 drawText(ctx,data.title,120,100,{size:42,color:"#172b4d"});
 // Keep the closing credit below the plot so the parabola cannot cross it.\n const subtitleY=id==="closing"?1020:158;\n drawText(ctx,data.subtitle,120,subtitleY,{size:24,weight:400,color:"#536273"});
 if(id==="opening")return;
 drawText(ctx,"y",1780,485,{size:22});
 drawGrid(ctx,viewport);
 drawAxes(ctx,viewport);
 if(id==="expression"){
  drawText(ctx,"a = 1  |  b = −4  |  c = 3",120,970,{size:25,color:"#1769aa"});
  return;
 }
 ctx.save();
 ctx.beginPath();
 ctx.rect(viewport.padding,viewport.padding,viewport.plotWidth,viewport.plotHeight);
 ctx.clip();
 drawPolyline(ctx,curve,{color:"#1769aa",width:7,progress:id==="graph"?progress:1});
 ctx.restore();
 if(id==="roots"||id==="vertex"||id==="closing"){
  drawPoint(ctx,root1,{label:"(1, 0)"});
  drawPoint(ctx,root3,{label:"(3, 0)"});
 }
 if(id==="vertex"||id==="closing")drawPoint(ctx,vertex,{color:"#d18a24",radius:9,label:"V (2, −1)"});
 if(id==="closing")drawPoint(ctx,intercept,{color:"#21865b",label:"(0, 3)"});
 if(filmState.time>=32){
  const top=viewport.toScreen(2,viewport.yMax),bottom=viewport.toScreen(2,viewport.yMin);
  ctx.save();ctx.setLineDash([10,10]);ctx.strokeStyle="#d18a24";ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(top.x,top.y);ctx.lineTo(bottom.x,bottom.y);ctx.stroke();ctx.restore();
 }
}
