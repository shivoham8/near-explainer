"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {spawnSync}=require("node:child_process");
const TS=require(process.env.TS);
const dir=path.resolve(__dirname,"../examples"), root=path.join(dir,"login");
const tools=path.resolve(__dirname,"../scripts");
const {build,svg}=require(tools+"/annotate.cjs");
const {analyze}=require(tools+"/trace.cjs");
const {compare}=require(tools+"/check-index.cjs");
function input(m="workflow"){
  const read=s=>JSON.parse(fs.readFileSync(path.join(dir,m+s+".json")));
  return [read(".brief"),read("")];
}
for(const m of ["concept","article","codebase","workflow","code"]) {
  test(m+" produces all approved text and connections",()=>{
    const [b,l]=input(m), r=build(b,l,root,TS);
    assert.deepEqual(r.labels.map(x=>x.text),Object.values(b.terms).map(t=>t.text));
    assert.equal(r.arrows.length,b.edges.length);
    assert.equal(Boolean(r.report),["code","codebase","workflow"].includes(m));
    const doc=svg(r);
    assert.equal((doc.match(/<g id="term-/g)||[]).length,l.labels.length);
    assert.equal((doc.match(/<g id="edge-/g)||[]).length,l.arrows.length);
    assert.equal(doc,svg(build(b,l,root,TS)));
  });
}
function reject(name,edit,re,m){
  test(name,()=>{
    const [b,l]=input(m);edit(b,l);
    assert.throws(()=>build(b,l,root,TS),re);
  });
}
reject("misspelled function",b=>b.terms.start.text="submitLogIn(user)",/Spelling/);
reject("partial identifier",b=>b.terms.start.text="submitLog",/Spelling/);
reject("wrong file case",b=>b.terms.login.text="Login.mjs",/filename/,"codebase");
reject("wrong line number",b=>b.terms.home.at[1]=2,/Spelling/);
reject("stale snapshot",b=>b.trace.sha256["views.mjs"]="old",/Source changed/);
reject("unresolved import",b=>b.trace.files.pop(),/Unresolved/);
reject("wrong declaration",b=>b.terms.home.node="N4",/source node/);
reject("inverted branch",b=>b.edges[2].branch="falsy",/Unsupported source edge/);
reject("invented direct call", (b,l)=>{b.edges[0].to=l.arrows[0].to="home"},/Unsupported source edge/);
reject("reversed arrowhead",(_,l)=>l.arrows[0].points.reverse(),/Reversed curve/);
reject("duplicate arrow",(b,l)=>{b.edges.push(b.edges[0]);l.arrows.push(l.arrows[0])},/Duplicate/);
reject("missing label",(_,l)=>l.labels.pop(),/Missing labels/);
reject("duplicate label",(_,l)=>l.labels.push(l.labels[0]),/repeated/);
reject("layout text override",(_,l)=>l.labels[0].text="wrong",/spelling/);
reject("text clipping",(_,l)=>l.labels[0].x=10,/Clipped/);
reject("text overlap",(_,l)=>l.labels[1].y=l.labels[0].y,/overlap/);
reject("text over drawing",(_,l)=>l.avoid.push([260,180,370,265]),/covers art/);
reject("connector through a label",(_,l)=>l.arrows[0].points[0]=[275,242],/crosses/);
reject("missing manual source review",b=>delete b.trace,/Missing source review/);
test("escaped article text is inert",()=>{
  const [b,l]=input("article"); b.terms.read.text="<a>&";
  const out=svg(build(b,l,root));
  assert.ok(out.includes("&lt;a&gt;&amp;")); assert.ok(!out.includes("<a>"));
});
test("index hints cannot invent a direct call",()=>{
  const [b]=input();
  const r=analyze(TS,root,"calls",b.trace.entry,b.trace.files);
  const graph=require("./graph-index.json"), checked=compare(graph,r);
  assert.equal(checked.matches.length,3);
  assert.equal(checked.unchecked.length,1);
  assert.match(checked.unchecked[0].from,/^submitLogin /);
  assert.match(checked.unchecked[0].to,/^openHome /);
  assert.throws(()=>compare({...graph,directed:false},r),/directed/);
});
test("CLI creates portable artwork once and rejects a second write",t=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"near-explainer-cli-"));
  t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
  const out=path.join(tmp,"new");
  const run=()=>spawnSync(process.execPath,[tools+"/annotate.cjs",dir+"/workflow.json",out],{cwd:root,encoding:"utf8"});
  assert.equal(run().status,0);
  const raw=()=>fs.readFileSync(out+"/illustration.svg","utf8"), before=raw();
  assert.ok(before.includes("data:image/png;base64,"));
  assert.ok(!fs.readFileSync(out+"/labels.svg","utf8").includes("base64"));
  assert.notEqual(run().status,0);
  assert.equal(raw(),before);
});
