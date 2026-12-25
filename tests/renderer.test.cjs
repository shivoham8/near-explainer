"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const ts=require(process.env.TS);
const {analyze}=require("../scripts/trace.cjs");
const {build}=require("../scripts/annotate.cjs");
const root=path.resolve(__dirname,"../scripts/render");
const brief=require("../examples/renderer.brief.json"),layout=require("../examples/renderer.json");
const files=brief.trace.files;
const scan=list=>analyze(ts,root,"imports","",list);
test("the five production renderer modules have six independently cited imports",()=>{
  const r=scan(files);
  const expected=[
    ["scene.mjs",1,"lettering.mjs"],["scene.mjs",2,"expressions.mjs"],["scene.mjs",3,"ink/paths.mjs"],
    ["lettering.mjs",1,"ink/alphabet.mjs"],["lettering.mjs",2,"ink/paths.mjs"],["expressions.mjs",1,"ink/paths.mjs"]
  ];
  const names=Object.fromEntries([...r.diagram.matchAll(/(N\d+)\["([^"]+)"\]/g)].map(m=>[m[1],m[2]]));
  assert.deepEqual(r.unresolved,[]);
  assert.deepEqual(r.evidence.map(e=>[names[e.from],Number(e.at.split(":L")[1]),names[e.to]]),expected);
  for(const [file,no,to] of expected){
    const source=fs.readFileSync(path.join(root,file),"utf8").split(/\r?\n/)[no-1];
    const spec=source.match(/from "(.+)"/)[1];
    assert.equal(path.resolve(root,path.dirname(file),spec),path.resolve(root,to));
  }
  assert.equal(r.diagram,fs.readFileSync(path.resolve(__dirname,"../examples/results/renderer/flow.mmd"),"utf8").trimEnd());
});
test("both real aliases resolve and a shared module appears only once",()=>{
  const r=build(brief,layout,root,ts);
  assert.equal(r.arrows.length,2);
  assert.equal(r.report.evidence.filter(e=>e.to==="N3").length,3);
  assert.equal(r.report.diagram.split('["ink/paths.mjs"]').length-1,1);
  assert.equal(r.labels.find(l=>l.id==="fn").text,"drawLabel");
  assert.equal(r.labels.find(l=>l.id==="set").text,"alphabet");
});
test("omitting the actual shared dependency reports three exact gaps",()=>{
  const r=scan(files.filter(f=>f!=="ink/paths.mjs"));
  assert.deepEqual(r.unresolved,["scene.mjs:L3","lettering.mjs:L2","expressions.mjs:L1"]);
  assert.equal(r.evidence.length,3);
});
test("real nested paths reject case drift and parent traversal",()=>{
  for(const item of ["ink/Paths.mjs","ink/../scene.mjs"])assert.throws(()=>scan([...files,item]),/path/);
});
test("the drawing cannot claim a direct import through a transitive dependency",()=>{
  const b=structuredClone(brief),l=structuredClone(layout);
  b.edges[0].to=l.arrows[0].to="glyphs";
  assert.throws(()=>build(b,l,root,ts),/Unsupported source edge/);
});
