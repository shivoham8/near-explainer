"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const path=require("node:path"),fs=require("node:fs");
const {near,poses,head}=require("../scripts/render/near.mjs");
const {apiCaption,apiExample}=require("../scripts/render/api.mjs");
const {styles,selectStyle}=require("../scripts/render/styles.mjs");
const {decode,stylePlate,render}=require("../scripts/render/png.mjs");
const {variants}=require("../scripts/render/expressions.mjs");
const {build,svg}=require("../scripts/annotate.cjs");
const ts=require(process.env.TS);
const read=f=>fs.readFileSync(path.join(__dirname,"..",f));
const json=n=>JSON.parse(read("examples/"+n+".json"));
const run=(b,l)=>build(b,l,path.resolve(__dirname,"../examples/login"),ts);
const pixel=(p,x,y)=>p.raw[y*p.stride+1+x*p.channels];

for(const mode of ["article","concept","code","workflow","codebase"]){
  for(const [key,name] of Object.entries(styles)){
    test(mode+" honors "+name+" without changing sources, labels or arrows",()=>{
      const l=json(mode), b=json(mode+".brief"), before=run(b,l);
      const result=run({...b,style:name,topic:key==="logic"?"API":"imports"},l);
      assert.equal(result.style,key);
      assert.deepEqual(result.report,before.report);
      assert.deepEqual(result.labels.map(x=>x.text),before.labels.map(x=>x.text));
      assert.deepEqual(result.arrows.map(({from,to,points,head})=>[from,to,points,head]),
        before.arrows.map(({from,to,points,head})=>[from,to,points,head]));
      const raw=svg(result);
      assert.equal(raw.includes('id="zine-panel"'),key==="zine");
      if(key==="zine")assert.equal(result.items[0].strokes.length,2);
      assert.equal(result.arrows.every(a=>a.color==="151515"),key==="logic");
      assert(!/<text|font-family|@font-face/.test(raw));
    });
  }
}
test("topic cues precede mode defaults and explicit requests win",()=>{
  for(const mode of ["concept","article","codebase","workflow","code"]){
    for(const [topic,expected] of [["API request","zine"],["routing bottlenecks","logic"],["everyday analogy","metaphor"]])
      assert.equal(selectStyle({mode,topic}),expected);
    assert.equal(selectStyle({mode,topic:"branch dependencies",style:"ZINE"}),"zine");
  }
  assert.deepEqual(["concept","article","codebase","workflow","code"].map(mode=>selectStyle({mode})),
    ["metaphor","metaphor","logic","logic","zine"]);
  assert.throws(()=>selectStyle({mode:"article",style:"cartoon"}),/Unknown visual style/);
});
test("white rim stays visible over the black torso, boots and forearm retain thickness",()=>{
  const p=decode(read("assets/pose-pull.png"));
  // Sample relative to the original pose after adding 40px left and 35px top padding.
  const sample=(x,y)=>pixel(p,x+40,y+35);
  for(let x=113;x<265;x++)assert(sample(x,290)<35);
  for(let x=285;x<288;x++)assert(sample(x,290)>245);
  for(let y=284;y<330;y++)assert(sample(210,y)<40);
  for(let y of [277,278,279,280,332,333,334,335])assert(sample(210,y)>245);
  for(let x=60;x<100;x++)assert(sample(x,415)<40);
  for(let x=235;x<290;x++)assert(sample(x,415)<40);
  assert(sample(170,415)>245);
  for(const pose of poses){
    const drawing=near(pose,null);
    assert.match(drawing,/-rim"><path[^>]+stroke="#ffffff" stroke-width="10"/);
    assert(read("assets/pose-"+pose+".svg").toString().includes(drawing));
  }
});
test("all face masters use the same swept hood and distinct editable expressions",()=>{
  const shell=head(null);
  assert.match(shell,/M-78 17C-79 -11/);
  assert.equal(new Set(variants.map(head)).size,4);
  for(const v of variants){
    assert(head(v).startsWith(shell));
    assert(read("assets/"+v+".svg").toString().includes(head(v)));
  }
  assert(read("assets/character.svg").toString().includes(near("wave","curious")));
});
test("API caption requires the illustrated roles and both parts of the exchange",()=>{
  const art=apiExample();
  assert.equal(art,read("assets/api.svg").toString());
  assert.equal(apiCaption(art),"The diner is the app. Near plays the API. The kitchen is the server.");
  assert(!art.toLowerCase().includes("menu"));
  for(const key of ["near-order","kitchen","diner","soup","near-serve"])
    assert.throws(()=>apiCaption(art.replace('id="'+key+'"','')),/Missing API artwork/);
});
test("reject labels and arrows through Near away from the face",()=>{
  const l=json("concept"),b=json("concept.brief");
  l.labels[0].y=590;
  assert.throws(()=>run(b,l),/covers art/);
  const m=json("concept");m.arrows[0].points=[[214,590],[390,550],[500,424]];
  assert.throws(()=>run(b,m),/reserved artwork/);
});
test("bubble bounds and panel collision are independently checked",()=>{
  const b={...json("article.brief"),style:"zine"},l=json("article");
  l.labels[0].x=203;
  l.labels[0].y=65;
  assert.throws(()=>run(b,l),/Panel crosses/);
  const bad=json("article");bad.callout="missing";
  assert.throws(()=>run(b,bad),/Unknown callout/);
});
test("SVG and PNG use the same styled background and pen geometry",()=>{
  const l=json("concept"),plate=read("examples/"+l.art);
  for(const style of Object.keys(styles)){
    const r=run({...json("concept.brief"),style},l),out=svg(r,plate);
    const src=Buffer.from(out.match(/base64,([^"]+)"/)[1],"base64");
    const base=stylePlate(plate,style,l.face);
    assert(src.equals(base));
    const p=decode(render(base,r.items));
    assert.equal(pixel(p,5,5),255);
    assert.equal(p.raw[5*p.stride+18],style==="metaphor"?231:255);
    for(const {strokes} of r.items)for(const mark of strokes){
      assert(out.includes(mark.ops.map(([op,...xy])=>op+xy.join(" ")).join("")));
    }
  }
});
test("drawer handle, plug and lever knobs stay inside their grip envelopes",()=>{
  for(const [n,x,y,pose,scale,expectedX,expectedY] of [
    ["concept",235.48,452.92,"pull",1.16,330,555],
    ["article",426,505,"pull",1.18,519,609],
    ["code",454,507,"pull",1.18,548,612],
    ["rail",556,636,"pull",1.08,645,731],
    ["codebase",540,508,"order",1.12,645,574]]){
    const src=read("assets/plates/"+n+".svg").toString();
    const pos=src.match(/translate\(([-.\d]+) ([-.\d]+)\) rotate\(0\) scale\(([.\d]+) [.\d]+\)"><g id="near-/);
    assert(src.includes(near(pose,null)));
    assert(Math.abs(+pos[1]-x)<.1&&Math.abs(+pos[2]-y)<.1&&+pos[3]===scale);
    const [dx,dy]=pose==="order"?[94,59]:[79,88];
    assert(Math.hypot(x+dx*scale-expectedX,y+dy*scale-expectedY)<6);
    const png=decode(read("examples/"+n+".png"));
    let dark=0;
    for(let i=-17;i<=17;i++)for(let j=-17;j<=17;j++)
      if(pixel(png,Math.round(expectedX*1.28)+i,Math.round(expectedY*1.28)+j)<60)dark++;
    assert(dark>90&&dark<1080,n+" needs a visible hand and inked grip");
  }
});

test("a detached expression is rejected even when inside the page",()=>{
  const l=json("concept");
  l.face.y=760;
  assert.throws(()=>run(json("concept.brief"),l),/outside character/);
});
test("a full illustrated request must include the permanent visual rules and three styles",()=>{
  for(const f of ["SKILL.md","references/drawing.md"]){
    const page=read(f).toString();
    for(const required of [...Object.values(styles),"white knock-out","hooded silhouette","Never draw thin stick figures or bare geometric wireframes."])
      assert(page.includes(required),f+" missing "+required);
  }
  for(const name of Object.values(styles))assert(read("SMOKE-TEST.md").toString().includes(name));
});

test("all four blank poses keep a clear margin on every side",()=>{
  for(const name of poses){
    const p=decode(read("assets/pose-"+name+".png"));
    let ink=0;
    for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){
      if(pixel(p,x,y)>=245)continue;
      ink++;
      assert(Math.min(x,y,p.w-1-x,p.h-1-y)>=18,name+" clipped near "+x+","+y);
    }
    assert(ink>30000,name+" missing silhouette");
  }
});

test("F Revised is the exact resting master and the basis of every pose",()=>{
  const {createHash}=require("node:crypto");
  const {rest,doc,g,signature}=require("../scripts/render/near.mjs");
  const master=read("assets/near-f2.svg");
  assert.equal(createHash("sha256").update(master).digest("hex"),
    "82234b1e31adaecc6535fe3ec6a8a0b08783d90d6021a0de60d909caee808c5a");
  assert.equal(doc(640,720,g(rest(),320,231,2.42),"Near-F2 / Near"),master.toString());
  assert(read("assets/character.svg").toString().includes(rest()));
  assert(read("assets/signature.svg").toString().includes(signature()));
  for(const pose of poses){
    const figure=near(pose,null);
    assert(figure.includes(head(null)));
    assert(figure.includes("scale(0.87 1)"));
    assert(figure.includes("M-20 100 Q-15 94 -5 93"));
    assert(!figure.includes("M-9 93L13 85"));
  }
});

test("teaching examples ship as matching-size PNGs and editable path drawings",()=>{
  for(const name of ["button","zipper","bike-1","bike-2","bike-3","route-1","route-2"]){
    const base="examples/lessons/"+name;
    const {w,h}=decode(read(base+".png"));
    const vector=read(base+".svg").toString();
    assert(vector.includes('viewBox="0 0 '+w+' '+h+'"'));
    assert.match(vector,/<title>[^<]+<\/title>/);
    assert.doesNotMatch(vector,/<image\b|<script\b|<text\b/);
    if(["bike-2","route-2"].includes(name)) assert(vector.includes('id="signature"'));
  }
});
