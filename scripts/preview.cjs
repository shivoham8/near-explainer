#!/usr/bin/env node
"use strict";
// The manifest's directory is the approved output root. Never include input
// paths, source text, or an untrusted SVG document in the standalone page.
const fs=require("node:fs"), path=require("node:path");
const {decode}=require("./render/png.mjs");

function check(ok,message) {
  if(!ok) throw Error(message);
}
function readRegular(file,limit) {
  const stat=fs.lstatSync(file);
  check(stat.isFile() && stat.size<=limit,"Expected a bounded regular file");
  return fs.readFileSync(file);
}
function prose(value) {
  check(typeof value==="string" && value.trim() && !/[\x00-\x1f]/.test(value),"Provide nonempty plain text for each supplied field");
  return value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
}
function picture(root,name,limit) {
  check(typeof name==="string" && /^(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\.png$/i.test(name),"Use a local PNG below the manifest");
  const parts=name.split("/"), leaf=parts.pop();
  let dir=root;
  for(const part of parts) {
    dir=path.join(dir,part);
    check(fs.lstatSync(dir).isDirectory(),"Expected a real directory");
  }
  const png=readRegular(path.join(dir,leaf),limit);
  const {w,h}=decode(png);
  // The decoder validates chunk bounds and checksums but ignores ancillary
  // metadata. Avoid carrying hidden comments or source information forward.
  for(let at=8;at<png.length;) {
    const size=png.readUInt32BE(at), type=png.toString("latin1",at+4,at+8);
    check(["IHDR","IDAT","IEND"].includes(type) || (type==="sRGB" && size===1),
      "Use a rendered PNG without additional metadata");
    at+=size+12;
  }
  return {png,w,h};
}
function preview(manifest) {
  const root=path.dirname(path.resolve(manifest));
  const {images,title,introduction}=JSON.parse(readRegular(manifest,256*1024).toString("utf8"));
  check(Array.isArray(images) && images.length,"Provide at least one image");
  const heading=title===undefined?"":prose(title);
  const intro=introduction===undefined?"":"<p>"+prose(introduction)+"</p>";
  let remaining=32*1024*1024;
  const figures=images.map(({file,alt,caption,takeaway})=>{
    const {png,w,h}=picture(root,file,remaining);
    remaining-=png.length;
    return '<figure><img width="'+w+'" height="'+h+'" alt="'+prose(alt)+
      '" src="data:image/png;base64,'+png.toString("base64")+'"><figcaption>'+
      prose(caption)+(takeaway===undefined?'':'<strong>'+prose(takeaway)+'</strong>')+'</figcaption></figure>';
  });
  const html=[
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; base-uri \'none\'">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>'+(heading||'Near Explainer')+'</title><style>',
    'body{margin:0;background:#faf8f2;color:#181818;font:1.1rem/1.5 system-ui,sans-serif}',
    'main{padding:clamp(12px,3vw,40px);overflow-wrap:anywhere;max-width:76rem;margin:auto}',
    'h1,p{max-width:65ch;margin:0 auto 1rem;text-align:center}h1{font-size:clamp(1.6rem,4vw,2.6rem)}',
    'figure{margin:0 auto 3rem;text-align:center}strong{display:block;color:#165aa5;margin-top:.4rem}',
    'img{max-width:100%;height:auto}figcaption{max-width:65ch;margin:.6rem auto;overflow-wrap:anywhere}',
    '</style></head><body><main>',heading?'<h1>'+heading+'</h1>':'',intro,...figures,'</main></body></html>'
  ].join("\n");
  fs.writeFileSync(path.join(root,"preview.html"),html,{flag:"wx",mode:0o600});
  console.log("Created preview.html with "+images.length+" image(s). Check it in a browser.");
}
try {
  check(process.argv.length===3,"Usage: node preview.cjs preview.json");
  preview(process.argv[2]);
} catch(error) {
  // Parser and operating system errors may contain private input or paths.
  const message=error.code==="EEXIST"?"Preview already exists":
    error.code?"Check input files and output permissions":
    error instanceof SyntaxError || error instanceof TypeError?"Invalid manifest":error.message;
  console.error("Preview failed: "+message);
  process.exitCode=1;
}
