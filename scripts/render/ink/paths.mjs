// Common stroke geometry. Unit coordinates are rounded once, before any export.
export const round=n=>Math.round(n*100)/100;
export function stroke(path,width,color,transform=(x,y)=>[x,y]) {
  const tokens=path.match(/[MLQ]|-?\d+(?:\.\d+)?/g)||[];
  let i=0;
  const ops=[];
  while(i<tokens.length) {
    const op=tokens[i++];
    if(!["M","L","Q"].includes(op)) throw Error("Bad stroke "+path);
    const point=()=>transform(+tokens[i++],+tokens[i++]).map(round);
    const points=op==="Q"?[...point(),...point()]:point();
    if(!points.every(Number.isFinite)) throw Error("Invalid point in "+path);
    ops.push([op,...points]);
  }
  return {ops,width:round(width),color};
}
export function bounds(strokes) {
  // A quadratic lies in the convex hull of its controls. Include round caps.
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const {ops,width} of strokes) for(const op of ops) {
    for(let i=1;i<op.length;i+=2) {
      const x=op[i], y=op[i+1], r=width/2;
      x0=Math.min(x0,x-r); y0=Math.min(y0,y-r);
      x1=Math.max(x1,x+r); y1=Math.max(y1,y+r);
    }
  }
  return [x0,y0,x1,y1];
}
export function segments({ops},draw) {
  let x,y;
  for(const [op,a,b,c,d] of ops) {
    if(op==="L") draw(x,y,a,b);
    if(op!=="Q"){x=a;y=b;continue}
    const [x0,y0]=[x,y];
    const steps=Math.max(4,Math.ceil(Math.sqrt(Math.hypot(x-2*a+c,y-2*b+d)*4)));
    for(let k=1;k<=steps;k++) {
      const t=k/steps,u=1-t;
      const nx=u*u*x0+2*u*t*a+t*t*c, ny=u*u*y0+2*u*t*b+t*t*d;
      draw(x,y,nx,ny); x=nx;y=ny;
    }
  }
}
