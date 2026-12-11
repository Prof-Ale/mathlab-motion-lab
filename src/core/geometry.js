/** Pure coordinate and sampling helpers shared by renderers and tests. */
export function createViewport({ width, height, xMin, xMax, yMin, yMax, padding = 72 }) {
  for (const [key, value] of Object.entries({ width, height, xMin, xMax, yMin, yMax, padding })) {
    if (!Number.isFinite(value)) throw new TypeError(`${key} deve ser finito.`);
  }
  if (width <= 0 || height <= 0 || xMax <= xMin || yMax <= yMin || padding < 0 || padding * 2 >= Math.min(width, height)) {
    throw new RangeError("Dimensões, limites ou margem inválidos.");
  }
  const plotWidth = width - padding * 2, plotHeight = height - padding * 2;
  return Object.freeze({ width, height, xMin, xMax, yMin, yMax, padding, plotWidth, plotHeight,
    toScreen(x, y) { return Object.freeze({ x: padding + ((x-xMin)/(xMax-xMin))*plotWidth, y: height-padding-((y-yMin)/(yMax-yMin))*plotHeight }); },
    toWorld(px, py) { return Object.freeze({ x: xMin+((px-padding)/plotWidth)*(xMax-xMin), y: yMin+((height-padding-py)/plotHeight)*(yMax-yMin) }); }
  });
}
export function sampleFunction(fn, xMin, xMax, count = 240) {
  if (typeof fn !== "function") throw new TypeError("fn deve ser uma função.");
  if (![xMin,xMax].every(Number.isFinite) || xMax <= xMin) throw new RangeError("Intervalo x inválido.");
  if (!Number.isInteger(count) || count < 2) throw new RangeError("count deve ser inteiro maior ou igual a 2.");
  return Object.freeze(Array.from({length:count},(_,i)=>{ const x=xMin+(xMax-xMin)*i/(count-1), y=fn(x); if(!Number.isFinite(y)) throw new RangeError(`A função retornou valor não finito em x=${x}.`); return Object.freeze({x,y}); }));
}
