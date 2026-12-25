#!/usr/bin/env node
"use strict";
// The layout only references keys. Text and relationships live in a reviewed brief.
const fs = require("node:fs"), path = require("node:path");
const {compose}=require("./render/scene.mjs");
const {selectStyle,finishStyle}=require("./render/styles.mjs");
const {render,stylePlate}=require("./render/png.mjs");
const {analyze} = require("./trace.cjs");
const colors = {ink:"181818",flow:"e06a0a",note:"235bb3",error:"c5382b"};
const requireThat = (ok,msg)=>{if(!ok) throw Error(msg)};
function child(dir,name) {
  requireThat(typeof name==="string" && /^[\w-][\w.-]*$/.test(name),"Use a local filename");
  const file=path.join(dir,name);
  requireThat(!fs.lstatSync(file).isSymbolicLink() && fs.statSync(file).isFile(),"Expected a regular file");
  return file;
}
const xml=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
function box(label) {
  const {x,y,size,angle,width}=label, rad=Math.abs(angle)*Math.PI/180;
  const w=width/2+size*Math.sin(rad), h=width/2*Math.sin(rad);
  return [x-w,y-size-h,x+w,y+size*.28+h];
}
const overlaps=(a,b)=>a[0]<b[2] && b[0]<a[2] && a[1]<b[3] && b[1]<a[3];
const inside=([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&y>=0&&x<=1600&&y<=900;
const key=k=>typeof k==="string" && /^[a-zA-Z][\w-]{0,48}$/.test(k);
function geometry(a) {
  const points=a.points;
  requireThat(Array.isArray(points) && points.length===3 && points.every(p=>Array.isArray(p)&&p.length===2&&inside(p)),"Bad curve");
  const [[x,y],[cx,cy],[u,v]]=points, theta=Math.atan2(v-cy,u-cx);
  requireThat(Math.hypot(v-cy,u-cx)>10 && Math.hypot(x-u,y-v)>20,"Degenerate arrow");
  const head=[-0.48,0.48].map(d=>[u-19*Math.cos(theta+d),v-19*Math.sin(theta+d)].map(Math.round));
  requireThat(head.every(inside),"Clipped arrowhead");
  return {...a,head};
}
function literal(s,text) {
  if (!s) return false;
  const i=s.indexOf(text);
  if(i<0) return false;
  const word=c=>/[A-Za-z0-9_$]/.test(c||"");
  return !(word(text[0]) && word(s[i-1])) && !(word(text.at(-1)) && word(s[i+text.length]));
}
function build(brief,layout,sourceRoot,ts) {
  const {mode,terms,edges,trace}=brief;
  requireThat(["concept","article","code","codebase","workflow"].includes(mode),"Bad mode");
  const style=selectStyle(brief);
  const paint=tone=>style==="logic"?"151515":style==="metaphor"&&tone==="error"?colors.flow:colors[tone];
  const ids=Object.keys(terms);
  requireThat(ids.length && ids.length<=32 && ids.every(key),"Bad term IDs");
  requireThat(Array.isArray(edges)&&edges.length<=40,"Bad edges");
  let report;
  if(trace) {
    requireThat(ts,"Pass a trusted TypeScript compiler");
    report=analyze(ts,sourceRoot,trace.mode,trace.entry,trace.files);
    requireThat(!report.unresolved.length,"Unresolved source");
    for (const p of trace.files) requireThat(report.sha256[p]===trace.sha256[p],"Source changed: "+p);
  } else {
    requireThat(!["code","workflow","codebase"].includes(mode)||brief.reviewedSource?.length,"Missing source review");
  }
  const guards=[...(layout.avoid||[]),...(layout.character?[layout.character]:[])];
  for(const r of guards) requireThat(r.length===4 && inside(r.slice(0,2)) && inside(r.slice(2)) && r[0]<r[2] && r[1]<r[3],"Bad reserved area");
  const labels=[], arrows=[], seen=new Set();
  for(const pos of layout.labels) {
    const {id,x,y,width,size=40,angle=0,tone="ink"}=pos;
    requireThat(ids.includes(id)&&!seen.has(id),"Unknown or repeated label "+id);
    seen.add(id);
    const term=terms[id], text=term.text;
    requireThat(typeof text==="string"&&text.trim()===text&&text.length>0&&text.length<=100&&!/[\x00-\x1f]/.test(text),"Invalid text");
    requireThat(!("text" in pos),"Keep spelling in the brief");
    requireThat(Object.hasOwn(colors,tone)&&typeof tone==="string"&&[x,y,width,size,angle].every(Number.isFinite)&&Math.abs(angle)<=12&&size>=20&&size<=80&&width>0,"Bad label geometry");
    if(term.at) {
      const [file,line]=term.at;
      requireThat(report && trace.files.includes(file) && Number.isInteger(line)&&line>0,"Bad citation");
      const s=fs.readFileSync(path.join(sourceRoot,file),"utf8").split(/\r?\n/)[line-1];
      requireThat(literal(s,text),"Spelling or line mismatch: "+text);
    }
    if(report && term.node) {
      const node=report.diagram.split("\n").find(l=>l.trim().startsWith(term.node+'["') || l.trim().startsWith(term.node+'{"'));
      requireThat(node,"Missing diagram node");
      const title=node.split('"')[1];
      if(trace.mode==="imports") requireThat(term.file && title===text,"Wrong filename or import node");
      else {
        requireThat(term.at,"Missing citation");
        const [file,line]=term.at, id=title.split(" - ")[0].replace(/^return /,"");
        requireThat(literal(text,id) && (title.endsWith(file+":L"+line) ||
          (trace.mode==="steps" && trace.entry.split("#")[0]===file && title.endsWith(" - L"+line))),"Label does not match source node: "+text);
      }
    }
    if(term.file) requireThat(report && trace.files.includes(text),"Wrong filename: "+text);
    const item={id,text,x,y,size,angle,width,color:paint(tone)};
    const b=box(item);
    requireThat(width>=text.length*size*.23 && b[0]>=5&&b[1]>=5&&b[2]<=1595&&b[3]<=895,"Clipped or too narrow: "+id);
    for (const prev of labels) requireThat(!overlaps(b,box(prev)),"Label overlap: "+prev.id+" / "+id);
    requireThat(!guards.some(r=>overlaps(b,r)),"Label covers art: "+id);
    labels.push(item);
  }
  requireThat(seen.size===ids.length,"Missing labels");
  requireThat(layout.arrows.length===edges.length,"Arrow count mismatch");
  const pairs=new Set();
  for (const [i,e] of edges.entries()) {
    const a=layout.arrows[i],{from,to,branch="",tone="flow"}=e;
    requireThat(seen.has(from)&&seen.has(to)&&a.from===from&&a.to===to&&Object.hasOwn(colors,tone),"Wrong direction or unknown endpoint");
    const pair=JSON.stringify([from,to,branch]);
    requireThat(!pairs.has(pair),"Duplicate edge"); pairs.add(pair);
    if(report) {
      const source=terms[from].node, target=terms[to].node;
      requireThat(report.evidence.some(r=>r.from===source&&r.to===target&&r.branch===branch && r.at===e.at),"Unsupported source edge: "+from+" -> "+to);
    }
    const arrow=geometry({from,to,points:a.points,color:paint(tone)});
    const [start,mid,end]=arrow.points;
    const distance=(p,id)=>Math.hypot(p[0]-terms[id].anchor[0],p[1]-terms[id].anchor[1]);
    for(const id of [from,to]) requireThat(inside(terms[id].anchor),"Bad anchor");
    requireThat(distance(start,from)<distance(end,from) && distance(end,to)<distance(start,to),"Reversed curve");
    const samples=[...arrow.head];
    for(let k=0;k<=96;k++){
      const t=k/96;
      samples.push([0,1].map(j=>(1-t)**2*start[j]+2*t*(1-t)*mid[j]+t*t*end[j]));
    }
    for(const l of labels) requireThat(!samples.some(([x,y])=>overlaps(box(l),[x-2,y-2,x+2,y+2])),"Arrow crosses "+l.id);
    arrows.push(arrow);
  }
  const items=compose({labels,arrows,face:layout.face});
  finishStyle(items,style,layout);
  return {labels,arrows,items,report,style,face:layout.face};
}
function svg({items,style,face},png) {
  if(png)png=stylePlate(png,style,face);
  const parts=['<svg data-style="'+style+'" xmlns="http://www.w3.org/2000/svg" width="2048" height="1152" viewBox="0 0 1600 900">'];
  if(png) parts.push('<image id="art" width="1600" height="900" href="data:image/png;base64,'+png.toString("base64")+'"/>');
  parts.push('<g stroke-linejoin="round" stroke-linecap="round" fill="none">');
  for(const {id,title,strokes} of items) {
    parts.push('<g id="'+id+'">'+(title?'<title>'+xml(title)+'</title>':''));
    for(const {ops,color,width} of strokes) {
      const d=ops.map(([op,...p])=>op+p.join(' ')).join('');
      parts.push('<path stroke="#'+color+'" stroke-width="'+width+'" d="'+d+'"/>');
    }
    parts.push('</g>');
  }
  return parts.join("\n")+"\n</g></svg>\n";
}

function main([spec,target,...options]) {
  const overrides=options.filter(o=>o.startsWith("--style="));
  requireThat(overrides.length<=1,"Only one style override is allowed");
  options=options.filter(o=>!o.startsWith("--style="));
  requireThat(spec && target && options.every(x=>x==="--png"),"Usage: node annotate.cjs layout.json NEW_FOLDER [--png] [--style=auto|metaphor|zine|logic]");
  const dir=path.dirname(path.resolve(spec)),json=name=>JSON.parse(fs.readFileSync(child(dir,name),"utf8"));
  const layout=json(path.basename(spec)), brief=json(layout.brief);
  if(overrides.length) brief.style=overrides[0].slice(8);
  const art=child(dir,layout.art), png=fs.readFileSync(art);
  requireThat(png.length>=33&&png.subarray(0,8).toString("hex")==="89504e470d0a1a0a"&&png.readUInt32BE(16)>0&&png.readUInt32BE(16)*9===png.readUInt32BE(20)*16,"Use a 16:9 PNG");
  if(brief.trace) requireThat(process.env.TS && path.isAbsolute(process.env.TS),"Set TS to a trusted absolute compiler path");
  const result=build(brief,layout,process.cwd(),brief.trace?require(process.env.TS):null);
  const raster=options.includes("--png")?render(stylePlate(png,result.style,result.face),result.items):null;
  const out=path.resolve(target);
  fs.mkdirSync(out);
  const put=(name,content)=>fs.writeFileSync(path.join(out,name),content,{flag:"wx"});
  put("labels.svg",svg(result)); put("illustration.svg",svg(result,png));
  if(result.report) {
    put("trace.json",JSON.stringify(result.report,null,2));
    put("flow.mmd",result.report.diagram+"\n");
  }
  if(raster) put("illustration.png",raster);
  console.log(brief.mode+" / "+result.style+": "+result.labels.length+" labels, "+result.arrows.length+" arrow(s). Inspect the rendered drawing.");
}
module.exports={build,svg};
if(require.main===module) try{main(process.argv.slice(2))}catch(e){console.error(e.message);process.exitCode=1}
