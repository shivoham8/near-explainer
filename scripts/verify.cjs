#!/usr/bin/env node
// This command never installs software. Default checks need no writable workspace.
"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {createHash}=require("node:crypto");
const {spawnSync}=require("node:child_process");
const root=path.resolve(__dirname,"..");
const bytes=p=>fs.readFileSync(path.join(root,p));
const text=p=>bytes(p).toString("utf8");
const json=p=>JSON.parse(text(p));
const samples=["concept","article","workflow","code","codebase","renderer"];
// The renderer embeds one PNG. Different zlib versions can encode the same
// pixels differently. Everything outside that one payload must still match.
function verifySvg(actual,expected,name) {
  if(actual===expected) return;
  const payload=/href="data:image\/png;base64,([A-Za-z0-9+/]+={0,2})"/;
  const a=payload.exec(actual), b=payload.exec(expected);
  assert(a && b && a.index===b.index && actual.replace(payload,'')===expected.replace(payload,''),
    name+" SVG mismatch");

  const {decode}=require("./render/png.mjs");
  function unpack(encoded) {
    const png=Buffer.from(encoded,"base64");
    assert(png.toString("base64")===encoded,name+" invalid base64");
    return decode(png);
  }
  const x=unpack(a[1]), y=unpack(b[1]);
  assert(x.w===y.w && x.h===y.h && x.channels===y.channels,name+" embedded PNG format changed");
  assert(x.raw.equals(y.raw),name+" embedded PNG pixels changed");
}

function verify(args) {
  const [major,minor]=process.versions.node.split(".").map(Number);
  assert(major>=23||major===22&&minor>=13||major===20&&minor>=19,"Use Node 20.19.x or 22.13+");
  const full=args[0]==="--full";
  assert(!args.length||full&&args.length===2,"Use verify.cjs or verify.cjs --full WRITABLE_DIR");
  const {build,svg}=require("./annotate.cjs");
  const {render,decode,stylePlate}=require("./render/png.mjs");
  let ts;
  if(full){
    assert(process.env.TS && path.isAbsolute(process.env.TS),"Set TS to a trusted absolute typescript.js path first");
    ts=require(process.env.TS);
    assert(fs.statSync(args[1]).isDirectory(),"Provide a writable, authorized directory");
  }
  const md=text("SKILL.md").replaceAll("\r\n","\n");
  const fields=md.match(/^---\nname: ([a-z0-9-]+)\ndescription: ([^\n]+)\n---\n/);
  assert(fields && fields[1]==="near-explainer" && fields[2].length<=1024 && !/[<>]/.test(fields[2]),"Check skill metadata");
  for(const page of ["SKILL.md","README.md",...fs.readdirSync(path.join(root,"references")).map(n=>"references/"+n)]){
    for(const [,link] of text(page).matchAll(/\]\(([^)]+)\)/g)){
      if(link.startsWith("https://")) continue;
      const target=path.join(path.dirname(page),link.split("#")[0]);
      assert(!target.startsWith("..")&&fs.existsSync(path.join(root,target)),"Missing resource "+link);
    }
  }
  const {near,head,poses,rest,signature,doc,g}=require("./render/near.mjs");
  const {apiExample}=require("./render/api.mjs");
  const {variants}=require("./render/expressions.mjs");
  assert.equal(text("assets/near-f2.svg"),doc(640,720,g(rest(),320,231,2.42),"Near-F2 / Near"),"Resting master changed");
  assert(text("assets/character.svg").includes(rest()),"Resting reference changed");
  assert(text("assets/signature.svg").includes(signature()),"Signature changed");
  assert(text("assets/banner.svg").includes(near("wave","happy")),"Banner changed");
  assert.equal(text("assets/api.svg").replaceAll("\r\n","\n"),apiExample(),"API comic changed");
  assert(text("assets/character.svg").includes(near("wave","curious")),"Reference pose changed");
  for(const v of variants)assert(text("assets/"+v+".svg").includes(head(v)),"Face changed: "+v);
  for(const p of poses)assert(text("assets/pose-"+p+".svg").includes(near(p,null)),"Pose changed: "+p);
  for(const key of ["character","api","signature","near-f2","banner",...variants,...poses.map(p=>"pose-"+p)])decode(bytes("assets/"+key+".png"));
  for(const name of samples){
    const layout=json("examples/"+name+".json"), brief=json("examples/"+layout.brief);
    const dir="examples/results/"+name+"/";
    const plate=bytes("examples/"+layout.art);
    const vector=text("assets/plates/"+layout.art.replace(/\.png$/, ".svg"));
    assert(vector.includes(near(layout.art==="codebase.png"?"order":"pull",null)),"Stale character in "+name);
    const src=name==="renderer"?"scripts/render":"examples/login";
    for (const [file,hash] of Object.entries(brief.trace?.sha256||{}))
      assert.equal(createHash("sha256").update(bytes(src+"/"+file)).digest("hex"),hash,"Source changed: "+file);
    if(brief.trace&&!full){
      const report=json(dir+"trace.json");
      assert.deepEqual(report.sha256,brief.trace.sha256);
      assert.equal(report.diagram,text(dir+"flow.mmd").trimEnd());
      // Verify drawing geometry without claiming to have rerun the compiler.
      delete brief.trace;
      brief.reviewedSource=["Bundled snapshot"];
      for(const term of Object.values(brief.terms)) for(const k of ["at","file","node"]) delete term[k];
    }
    const result=build(brief,layout,path.join(root,src),ts);
    if(result.report) {
      assert.deepEqual(result.report,json(dir+"trace.json"));
      assert.equal(result.report.diagram,text(dir+"flow.mmd").trimEnd());
    }
    for(const [filename,art] of [["illustration.svg",plate],["labels.svg",null]]){
      const actual=svg(result,art);
      assert(!/<text\b|font-family|@font-face/.test(actual));
      verifySvg(actual,text(dir+filename).replaceAll("\r\n","\n"),name+"/"+filename);
    }
    const baked=decode(bytes(dir+"illustration.png")),fresh=decode(render(stylePlate(plate,result.style,result.face),result.items));
    assert.equal(baked.w,2048);assert.equal(baked.h,1152);
    assert(baked.raw.equals(fresh.raw),name+" pixels changed");
    console.log("PASS",name,layout.face.variant,result.labels.length,"labels",result.arrows.length,"arrows",
      result.report?"live trace":brief.reviewedSource?"snapshot only":"layout");
  }
  if(!full) {
    console.log("Portable checks passed. Live TS analysis and test suites require --full.");
    return;
  }
  const temp=path.resolve(args[1]);
  const tests=fs.readdirSync(path.join(root,"tests")).filter(n=>n.endsWith(".test.cjs")).sort();
  assert(tests.length>0);
  const run=spawnSync(process.execPath,["--test","--test-reporter=tap",...tests.map(n=>path.join(root,"tests",n))],
    {cwd:root,stdio:"inherit",env:{...process.env,TMPDIR:temp,TEMP:temp,TMP:temp}});
  if(run.error) throw run.error;
  process.exitCode=run.status??1;
}
module.exports={verifySvg};
if(require.main===module) {
  try {verify(process.argv.slice(2))}catch(err){console.error("Verification failed:",err.message);process.exitCode=1}
}
