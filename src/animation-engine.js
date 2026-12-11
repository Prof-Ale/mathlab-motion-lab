import { clearCanvas } from "./canvas2d.js";
/** Deterministic Canvas renderer. renderAt(seconds) never reads wall-clock time. */
export function createAnimationEngine({canvas,sceneEngine,renderScene,background="#fbfaf7",logicalWidth=1920,logicalHeight=1080}={}){
 if(!canvas||typeof canvas.getContext!=="function")throw new TypeError("canvas válido é obrigatório.");
 if(!sceneEngine||typeof sceneEngine.renderAt!=="function")throw new TypeError("sceneEngine válido é obrigatório.");
 if(typeof renderScene!=="function")throw new TypeError("renderScene deve ser uma função.");
 if(![logicalWidth,logicalHeight].every(Number.isFinite)||logicalWidth<=0||logicalHeight<=0)throw new RangeError("Dimensão lógica inválida.");
 const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Canvas 2D indisponível neste ambiente.");
 canvas.width=logicalWidth;canvas.height=logicalHeight;
 function renderAt(seconds){const state=sceneEngine.renderAt(seconds);clearCanvas(ctx,logicalWidth,logicalHeight,background);for(const scene of state.activeScenes)renderScene(ctx,scene,state);return state;}
 return Object.freeze({canvas,context:ctx,width:logicalWidth,height:logicalHeight,duration:sceneEngine.duration,fps:sceneEngine.fps,renderAt});
}
/** Playback adapter: rAF schedules paints; elapsed timestamp drives film time. */
export function createPlaybackController({renderAt,duration,requestFrame=globalThis.requestAnimationFrame?.bind(globalThis),cancelFrame=globalThis.cancelAnimationFrame?.bind(globalThis)}={}){
 if(typeof renderAt!=="function"||!Number.isFinite(duration)||duration<=0)throw new TypeError("renderAt e duration válidos são obrigatórios.");
 if(typeof requestFrame!=="function"||typeof cancelFrame!=="function")throw new Error("requestAnimationFrame e cancelAnimationFrame são necessários.");
 let frameId=null,playing=false,position=0,anchorTimestamp=null,anchorPosition=0;
 const paint=()=>renderAt(position);
 function tick(timestamp){if(!playing)return;if(anchorTimestamp===null)anchorTimestamp=timestamp;position=Math.min(duration,anchorPosition+Math.max(0,timestamp-anchorTimestamp)/1000);paint();if(position>=duration){playing=false;frameId=null;anchorTimestamp=null;return;}frameId=requestFrame(tick);}
 return Object.freeze({
  get currentTime(){return position;},get isPlaying(){return playing;},
  play(){if(playing)return;if(position>=duration)position=0;playing=true;anchorTimestamp=null;anchorPosition=position;frameId=requestFrame(tick);},
  pause(){if(!playing)return;playing=false;if(frameId!==null)cancelFrame(frameId);frameId=null;anchorTimestamp=null;},
  seek(seconds){if(!Number.isFinite(seconds))throw new TypeError("seek exige instante finito.");position=Math.min(duration,Math.max(0,seconds));anchorPosition=position;anchorTimestamp=null;paint();},
  restart(){this.pause();position=0;anchorPosition=0;paint();},
  dispose(){this.pause();}
 });
}
