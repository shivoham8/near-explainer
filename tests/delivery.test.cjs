"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), os=require("node:os");
const {spawnSync}=require("node:child_process");
const {crc32,deflateSync}=require("node:zlib");
const cli=path.resolve(__dirname,"../scripts/preview.cjs");
function chunk(name,data) {
  const result=Buffer.alloc(12+data.length);
  result.writeUInt32BE(data.length);
  result.write(name,4);data.copy(result,8);
  result.writeUInt32BE(crc32(result.subarray(4,-4)),result.length-4);
  return result;
}
function image(w,h) {
  const header=Buffer.alloc(13);
  header.writeUInt32BE(w);header.writeUInt32BE(h,4);header[8]=8;header[9]=2;
  return Buffer.concat([Buffer.from("89504e470d0a1a0a","hex"),chunk("IHDR",header),
    chunk("IDAT",deflateSync(Buffer.alloc(h*(3*w+1)))),chunk("IEND",Buffer.alloc(0))]);
}
function refused(result,reason) {
  assert.equal(result.status,1);
  assert.match(result.stderr,/^Preview failed:/);
  assert.match(result.stderr,reason);
}
function fixture(t) {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"near preview "));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const dir=path.join(root,"approved"), manifest=path.join(dir,"preview.json");
  fs.mkdirSync(dir);fs.mkdirSync(path.join(dir,"first"));
  const png=path.join(dir,"first","illustration.png"),out=path.join(dir,"preview.html");
  const art=fs.readFileSync(path.resolve(__dirname,"../examples/results/concept/illustration.png"));
  fs.writeFileSync(png,art);
  const item={file:"first/illustration.png",alt:"Near finds a book in the drawer.",caption:"A cache hit saves a trip."};
  function run(items=[item],page={}){
    fs.writeFileSync(manifest,JSON.stringify({...page,images:items}));
    return spawnSync(process.execPath,[cli,manifest],{cwd:root,encoding:"utf8"});
  }
  return {root,dir,png,out,item,art,run};
}
test("a standalone preview embeds the verified PNG and accessible text without paths or active content",t=>{
  const {root,out,item,art,run}=fixture(t);
  const result=run();
  assert.equal(result.status,0,result.stderr);
  const html=fs.readFileSync(out,"utf8");
  assert(html.includes('alt="'+item.alt+'"') && html.includes("<figcaption>"+item.caption+"</figcaption>"));
  assert(html.includes("data:image/png;base64,"+art.toString("base64")));
  assert(!html.includes(root) && !html.includes(item.file));
  assert.doesNotMatch(html,/<(?:script|iframe|object|embed|link|svg)\b|https?:|url\(/i);
  assert(html.includes("default-src 'none'"));
});
test("multiple pictures preserve reading order, original dimensions and escaped text",t=>{
  const {dir,out,item,run}=fixture(t);
  fs.writeFileSync(path.join(dir,"tall.png"),image(4,5));
  fs.writeFileSync(path.join(dir,"wide.png"),image(8,3));
  const r=run([{...item,file:"tall.png",alt:'First"><script>',caption:"<b>One & two</b>"},
    {...item,file:"wide.png",alt:"Second"}]);
  assert.equal(r.status,0,r.stderr);
  const html=fs.readFileSync(out,"utf8");
  const tags=html.match(/<img [^>]*>/g);
  assert.equal(tags.length,2);
  assert(tags[0].includes('width="4" height="5"') && tags[0].includes('First&quot;&gt;&lt;script&gt;'));
  assert(tags[1].includes('width="8" height="3"') && tags[1].includes('alt="Second"'));
  assert(html.includes("&lt;b&gt;One &amp; two&lt;/b&gt;"));
  assert.doesNotMatch(html,/<script>|<b>/);
});
test("a second run cannot overwrite an existing preview",t=>{
  const {out,run}=fixture(t);
  fs.writeFileSync(out,"keep");
  refused(run(),/already exists/);
  assert.equal(fs.readFileSync(out,"utf8"),"keep");
});
test("reject empty captions, missing alt text, empty collections and partial deliveries",t=>{
  const {item,out,run}=fixture(t);
  for(const items of [[],[{...item,caption:" "}],[{...item,alt:undefined}],[item,{...item,file:"missing.png"}]]) {
    refused(run(items),/plain text|at least one|input files/);
    assert(!fs.existsSync(out));
  }
});
test("reject parent traversal, absolute paths, non-PNG files and unsafe path segments",t=>{
  const {root,png,out,item,art,run}=fixture(t);
  fs.writeFileSync(path.join(root,"outside.png"),art);
  for(const file of ["../outside.png",png,"first/../first/illustration.png","first\\illustration.png","other.svg"]) {
    refused(run([{...item,file}]),/local PNG/);
    assert(!fs.existsSync(out));
  }
});
test("refuse symlinked directories even when their contents are valid",t=>{
  const {dir,item,out,run}=fixture(t);
  fs.symlinkSync(path.join(dir,"first"),path.join(dir,"alias"),process.platform==="win32"?"junction":"dir");
  refused(run([{...item,file:"alias/illustration.png"}]),/real directory/);
  assert(!fs.existsSync(out));
});
test("malformed images, invalid checksums and unexpected metadata fail before output",t=>{
  const {png,out,art,run}=fixture(t);
  const corrupt=Buffer.from(art);corrupt[corrupt.length-1]^=1;
  const metadata=Buffer.concat([art.subarray(0,33),chunk("tEXt",Buffer.from("Note\0private")),art.subarray(33)]);
  for(const invalid of [Buffer.from("wrong format"),corrupt,metadata]){
    fs.writeFileSync(png,invalid);
    refused(run(),/Bad PNG|metadata/);
    assert(!fs.existsSync(out));
  }
});

test("optional learning context stays in order and never becomes active markup",t=>{
  const {run,item,out}=fixture(t);
  const r=run([{...item,takeaway:'Reuse the <copy> & skip a trip.'},item],
    {title:'Why "cache" a book?',introduction:"First <script> then read."});
  assert.equal(r.status,0,r.stderr);
  const html=fs.readFileSync(out,"utf8");
  const parts=['<h1>Why &quot;cache&quot; a book?</h1>',"First &lt;script&gt; then read.",
    "<figure>",item.caption,"Reuse the &lt;copy&gt; &amp; skip a trip.","<figure>"];
  let offset=0;
  for(const part of parts){
    const at=html.indexOf(part,offset);
    assert(at>=offset,part);
    offset=at+part.length;
  }
  assert.doesNotMatch(html,/<script>|<copy>/);
});
test("malformed optional text fails before creating a preview",t=>{
  const {item,run,out}=fixture(t);
  for(const [entry,page] of [[item,{title:" "}],[item,{introduction:17}],[{...item,takeaway:null},{}]]){
    refused(run([entry],page),/text/);
    assert(!fs.existsSync(out));
  }
});
