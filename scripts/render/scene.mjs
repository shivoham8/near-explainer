import {lettering as drawLabel} from "./lettering.mjs";
import {expression} from "./expressions.mjs";
import {stroke,bounds,segments} from "./ink/paths.mjs";

const overlaps=([a,b,c,d],[e,f,g,h])=>a<g&&c>e&&b<h&&d>f;
const outside=([a,b,c,d])=>a<2||b<2||c>1598||d>898;
export function compose({labels,arrows,face}) {
  const items=[],occupied=[];
  const features=expression(face);
  if(features.length){
    const box=bounds(features);
    if(outside(box)) throw Error("Expression clipped");
    occupied.push(["face",box]);
    items.push({id:"expression",title:face.variant||"focused",strokes:features});
  }
  for(const label of labels) {
    const {extent,strokes}=drawLabel(label);
    if(outside(extent)) throw Error("Clipped text "+label.id);
    for(const [id,box] of occupied) if(overlaps(extent,box)) throw Error("Ink overlap "+id+" and "+label.id);
    occupied.push([label.id,extent]);
    items.push({id:"term-"+label.id,title:label.text,strokes});
  }
  for(const [i,a] of arrows.entries()) {
    const [s,c,t]=a.points;
    const line=stroke("M"+s+" Q"+c+" "+t+" M"+a.head[0]+" L"+t+" L"+a.head[1],3.5,a.color);
    if(outside(bounds([line]))) throw Error("Clipped connector");
    segments(line,(x,y,u,v)=>{
      const box=[Math.min(x,u)-2,Math.min(y,v)-2,Math.max(x,u)+2,Math.max(y,v)+2];
      for(const [id,b] of occupied) if(overlaps(box,b)) throw Error("Arrow crosses "+id);
    });
    items.push({id:"edge-"+i+"-"+a.from+"-"+a.to,strokes:[line]});
  }
  return items;
}
