export const quadratic=Object.freeze({a:1,b:-4,c:3,evaluate(x){return this.a*x*x+this.b*x+this.c;},roots:Object.freeze([1,3]),vertex:Object.freeze({x:2,y:-1}),yIntercept:Object.freeze({x:0,y:3}),axisOfSymmetry:2});
export const scenes=Object.freeze([
 {id:"opening",start:0,end:5,data:{title:"FUNÇÃO QUADRÁTICA",subtitle:"Uma expressão pode descrever uma curva."}},
 {id:"expression",start:5,end:12,data:{title:"f(x) = x² − 4x + 3",subtitle:"Coeficientes: a = 1, b = −4, c = 3"}},
 {id:"graph",start:12,end:25,data:{title:"Da expressão ao gráfico",subtitle:"Observe a concavidade e os pontos notáveis."}},
 {id:"roots",start:25,end:32,data:{title:"Raízes: x = 1 e x = 3",subtitle:"A parábola cruza o eixo x nesses pontos."}},
 {id:"vertex",start:32,end:39,data:{title:"Vértice: (2, −1)",subtitle:"O eixo de simetria é x = 2."}},
 {id:"closing",start:39,end:45,holdAtEnd:true,data:{title:"UMA EXPRESSÃO. UMA CURVA. UMA IDEIA.",subtitle:"MathLab Motion Lab"}}
]);
