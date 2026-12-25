import {stroke,bounds,segments} from "./ink/paths.mjs";
export const styles={
  metaphor:"One-Idea Visual Metaphors",
  zine:"Technical Zine Panels",
  logic:"Structural Visual Logic"
};
const defaults={concept:"metaphor",article:"metaphor",codebase:"logic",workflow:"logic",code:"zine"};
export function selectStyle({mode,style="auto",topic=""}){
  if(!Object.hasOwn(defaults,mode)||typeof topic!=="string"||typeof style!=="string") throw Error("Invalid style inputs");
  const choice=style.trim().toLowerCase();
  if(choice!=="auto"){
    for(const [key,title] of Object.entries(styles)) if(choice===key||choice===title.toLowerCase()) return key;
    throw Error("Unknown visual style: "+style);
  }
  if(/\b(dependenc(?:y|ies)|imports?|branches|bottlenecks?|topology|routing|hierarchy|fan-out)\b/i.test(topic)) return "logic";
  if(/\b(api|request|response|debugging|errors?|walkthrough|step.by.step|protocol|line.by.line)\b/i.test(topic)) return "zine";
  if(/\b(analogy|metaphor|everyday|intuition|cache hit)\b/i.test(topic)) return "metaphor";
  return defaults[mode];
}
const intersects=([x,y,X,Y],[a,b,A,B])=>x<A&&X>a&&y<B&&Y>b;
function checkInk(ink,boxes,message){
  for(const mark of ink)segments(mark,(x,y,u,v)=>{
    const r=mark.width/2+1;
    const area=[Math.min(x,u)-r,Math.min(y,v)-r,Math.max(x,u)+r,Math.max(y,v)+r];
    if(boxes.some(t=>intersects(area,t)))throw Error(message);
  });
}
export function finishStyle(items,style,{character,callout,avoid=[]}){
  const field=character?[character]:[];
  const obstacles=[...field,...avoid];
  for(const it of items){
    if(it.id==="expression"&&character){
      const [a,b,c,d]=bounds(it.strokes);
      if(a<character[0]||b<character[1]||c>character[2]||d>character[3])throw Error("Expression outside character");
    }
    if(it.id.startsWith("edge-"))checkInk(it.strokes,obstacles,"Arrow crosses reserved artwork");
    if(it.id.startsWith("term-")&&obstacles.some(b=>intersects(bounds(it.strokes),b))) throw Error("Label covers art: "+it.id);
  }
  if(style!=="zine")return;
  const outlines=[];
  if(callout){
    const chosen=items.find(it=>it.id==="term-"+callout);
    if(!chosen)throw Error("Unknown callout");
    const [a,b,c,d]=bounds(chosen.strokes);
    const x=Math.floor(a-18),y=Math.floor(b-12),X=Math.ceil(c+18),Y=Math.ceil(d+12);
    const tail=Math.round(x+(X-x)*.36);
    const frame=[x-3,y-3,X+3,Y+18];
    if(frame[0]<5||frame[1]<5||frame[2]>1595||frame[3]>895)throw Error("Clipped callout");
    if(obstacles.some(r=>intersects(r,frame)))throw Error("Callout covers art");
    for(const it of items)if(it!==chosen)checkInk(it.strokes,[frame],"Callout collision with "+it.id);
    outlines.push(stroke(`M${x+14} ${y}L${X-14} ${y}Q${X} ${y} ${X} ${y+14}L${X} ${Y-14}Q${X} ${Y} ${X-14} ${Y}L${tail+24} ${Y}L${tail} ${Y+14}L${tail+5} ${Y}L${x+14} ${Y}Q${x} ${Y} ${x} ${Y-14}L${x} ${y+14}Q${x} ${y} ${x+14} ${y}`,3.5,"191919"));
  }
  const panel=stroke("M21 22Q765 18 1578 21L1579 878Q830 880 20 879L21 22",4,"191919");
  const boxes=[...obstacles,...items.map(i=>bounds(i.strokes)),...outlines.map(m=>bounds([m]))];
  checkInk([panel],boxes,"Panel crosses artwork or annotation");
  items.unshift({id:"zine-panel",strokes:[panel,...outlines]});
}
