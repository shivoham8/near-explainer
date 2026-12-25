import {letters as alphabet} from "./ink/alphabet.mjs";
import {stroke,bounds} from "./ink/paths.mjs";

// Tracking, a little slant and baseline variation are fixed across machines.
export function lettering({text,size,x,y,angle,color,width}) {
  const chars=Array.from(text,ch=>{
    if(!Object.hasOwn(alphabet,ch)) throw Error("Unsupported character "+JSON.stringify(ch)+" in "+text+". Preserve the exact term in the written key.");
    return alphabet[ch];
  });
  const advance=chars.reduce((sum,[w])=>sum+w+0.92,0)-0.92;
  const unit=size/19, r=angle*Math.PI/180;
  const cos=Math.cos(r),sin=Math.sin(r);
  let cursor=-advance/2;
  const strokes=[];
  for(const [index,[w,path]] of chars.entries()){
    const rise=[0,-.18,.16,.04,-.09,.21,-.15][index%7];
    const slant=[.06,.10,.04,.09,.08][index%5];
    if(path) strokes.push(stroke(path,1.57*unit,color,(u,v)=>{
      const dx=(cursor+u+(14-v)*slant)*unit,dy=(v-14+rise)*unit;
      return [x+dx*cos-dy*sin,y+dx*sin+dy*cos];
    }));
    cursor+=w+0.92;
  }
  const extent=bounds(strokes);
  if(advance*unit>width || extent[2]-extent[0]>width+Math.abs(sin)*size)
    throw Error("Clipped or too narrow: "+text+" (reserve at least "+Math.ceil(Math.max(advance*unit,extent[2]-extent[0]))+")");
  return {strokes,extent};
}
