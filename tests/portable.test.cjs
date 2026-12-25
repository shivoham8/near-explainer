"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path"),fs=require("node:fs");
const {spawnSync}=require("node:child_process");
const {build,svg}=require("../scripts/annotate.cjs");
const {lettering}=require("../scripts/render/lettering.mjs");
const {compose}=require("../scripts/render/scene.mjs");
const {expression,variants}=require("../scripts/render/expressions.mjs");
const {render,decode}=require("../scripts/render/png.mjs");
const {bounds}=require("../scripts/render/ink/paths.mjs");
const read=f=>fs.readFileSync(path.resolve(__dirname,"../examples",f));
const json=f=>JSON.parse(read(f+".json"));
const label={id:"word",text:"Zoom",x:800,y:450,width:320,angle:0,size:42,color:"181818"};
test("all printable ASCII characters produce original pen strokes except space",()=>{
  for(let k=32;k<127;k++){
    const glyph=lettering({...label,text:String.fromCharCode(k)});
    assert.equal(glyph.strokes.length,k===32?0:1);
    if(k!==32)assert(glyph.extent.every(Number.isFinite));
  }
});
test("unsupported glyphs fail visibly instead of being silently replaced",()=>{
  assert.throws(()=>lettering({...label,text:"山.js"}),/Unsupported character/);
});
test("width is measured from actual strokes rather than character count",()=>{
  lettering({...label,text:"iiii",width:60});
  assert.throws(()=>lettering({...label,text:"WWWW",width:60}),/too narrow/);
});
test("rotated labels, descenders and arrow tips must fit the drawing",()=>{
  assert.throws(()=>compose({labels:[{...label,y:891,text:"gyjp",angle:11}],arrows:[]}),/Clipped/);
  assert.throws(()=>compose({labels:[],arrows:[{points:[[20,100],[30,25],[40,20]],head:[[20,3],[31,18]]}]}),/Clipped/);
});
test("reject collisions between actual ink, expression and a connector",()=>{
  assert.throws(()=>compose({labels:[label,label],arrows:[]}),/overlap/);
  assert.throws(()=>compose({labels:[label],face:{x:800,y:435},arrows:[]}),/overlap/);
  assert.throws(()=>compose({labels:[label],arrows:[{points:[[480,437],[700,437],[1000,437]],head:[[980,423],[980,449]]}]}),/crosses/);
});
test("placement matches all four intended contexts and a quiet fallback",()=>{
  const expected={article:"curious",concept:"happy",codebase:"focused",workflow:"focused",code:"confused",renderer:"curious"};
  for(const [mode,name] of Object.entries(expected)) assert.equal(json(mode).face.variant,name);
  const f={x:200,y:140};
  assert.deepEqual(expression(f),expression({...f,variant:"focused"}));
  assert.equal(new Set(variants.map(variant=>JSON.stringify(expression({...f,variant})))).size,4);
  assert.equal(expression({...f,simple:true}).length,2);
  assert.equal(expression({...f,scale:.5}).length,2);
  assert.throws(()=>expression({...f,variant:"missing"}),/Invalid expression/);
  assert.throws(()=>compose({labels:[],arrows:[],face:{x:0,y:0}}),/clipped/);
});
test("expression edits change pixels only inside the face",()=>{
  const plate=read("concept.png"),base=decode(plate),layout=json("concept"),brief=json("concept.brief");
  const images=variants.map(variant=>{
    const face={...layout.face,variant}, b=bounds(expression(face));
    // Curve controls include the lower smile handle. Pixel checks below test actual ink.
    assert(b[0]>=184&&b[1]>=420&&b[2]<=261&&b[3]<=500);
    return decode(render(plate,build(brief,{...layout,face}).items));
  });
  for(let i=0;i<images.length;i++) for(let j=0;j<i;j++){
    const a=images[i],b=images[j];
    let changed=0;
    for(let k=0;k<a.raw.length;k++) if(a.raw[k]!==b.raw[k]){
      const x=Math.floor((k%a.stride-1)/3)/1.28,y=Math.floor(k/a.stride)/1.28;
      assert(x>183&&x<262&&y>419&&y<501);
      const pos=Math.floor(y*1.28+0.001)*base.stride+1+Math.floor(x*1.28+0.001)*base.channels;
      assert(base.raw[pos]>245,"expression painted outside the white opening");
      changed++;
    }
    assert(changed>100);
  }
});
test("all drawings are independent of fonts and OS executables",()=>{
  const s=spawnSync(process.execPath,[path.resolve(__dirname,"../scripts/verify.cjs")],
    {env:{PATH:"",TS:"",FONTCONFIG_FILE:"no-fonts-here",SystemRoot:process.env.SystemRoot||""},encoding:"utf8"});
  assert.equal(s.status,0,s.stderr);
  assert.equal((s.stdout.match(/^PASS /gm)||[]).length,6);
});
test("SVG has only portable paths with accessible original text",()=>{
  const b=json("article.brief"),l=json("article");
  const result=build(b,l);
  const raw=svg(result,read(l.art));
  assert(!/font-family|<text\b|<script|<foreignObject/.test(raw));
  assert(raw.includes("<title>Read a page</title>"));
  assert(raw.includes('id="expression"'));
});
test("PNG rasterizer rejects corrupt input before painting",()=>{
  const b=read("code.png");b[b.length-6]^=1;
  assert.throws(()=>decode(b),/checksum/);
});
