// Decode bounded, non-interlaced RGB/RGBA8 PNGs. Ignore non-pixel metadata.
import {inflateSync,deflateSync,crc32} from "node:zlib";
import {segments} from "./ink/paths.mjs";

const magic=Buffer.from("89504e470d0a1a0a","hex");
function check(value,message){if(!value) throw Error(message)}
function paeth(a,b,c) {
  const x=Math.abs(b-c),y=Math.abs(a-c),z=Math.abs(a+b-2*c);
  return x<=y && x<=z?a:y<=z?b:c;
}
export function decode(png) {
  check(png.length>=45 && png.subarray(0,8).equals(magic),"Bad PNG");
  const data=[];
  let w,h,channels,ended=false;
  for(let at=8;at<png.length;) {
    check(at+12<=png.length,"Truncated PNG");
    const end=at+8+png.readUInt32BE(at), kind=png.toString("ascii",at+4,at+8);
    check(end+4<=png.length && crc32(png.subarray(at+4,end))===png.readUInt32BE(end),"Bad PNG checksum");
    const payload=png.subarray(at+8,end);
    if(at===8){
      check(kind==="IHDR"&&payload.length===13&&payload[8]===8&&[2,6].includes(payload[9])&&
        payload[10]===0&&payload[11]===0&&payload[12]===0,"Use non-interlaced 8-bit RGB or RGBA PNG");
      w=payload.readUInt32BE(0); h=payload.readUInt32BE(4); channels=payload[9]===2?3:4;
      check(w>0 && h>0 && w*h<=16000000,"Invalid image size or over 16 megapixels");
    } else if(kind==="IDAT") data.push(payload);
    else if(kind==="IEND"){ended=payload.length===0 && end+4===png.length;break}
    else check(kind!=="tRNS" && (kind==="PLTE" || /^[a-z]/.test(kind)),"Unsupported PNG chunk "+kind);
    at=end+4;
  }
  check(ended&&data.length,"Incomplete PNG");
  const stride=w*channels+1,total=stride*h;
  const raw=inflateSync(Buffer.concat(data),{maxOutputLength:total});
  check(raw.length===total,"Truncated scanlines");
  for(let row=0;row<total;row+=stride) {
    const filter=raw[row];
    check(filter<=4,"Unknown PNG filter");
    if(!filter) continue;
    for(let k=row+1;k<row+stride;k++){
      const left=k>row+channels?raw[k-channels]:0, up=row?raw[k-stride]:0;
      const diag=row&&k>row+channels?raw[k-stride-channels]:0;
      raw[k]+=filter===1?left:filter===2?up:filter===3?(left+up)>>1:paeth(left,up,diag);
    }
  }
  return {raw,w,h,stride,channels};
}
function chunk(type,data) {
  const out=Buffer.alloc(data.length+12);
  out.writeUInt32BE(data.length);out.write(type,4);data.copy(out,8);
  out.writeUInt32BE(crc32(out.subarray(4,-4)),out.length-4);
  return out;
}
function encode(raw,w,h,compression) {
  const header=Buffer.alloc(13);
  header.writeUInt32BE(w);header.writeUInt32BE(h,4);header[8]=8;header[9]=2;
  return Buffer.concat([magic,chunk("IHDR",header),chunk("IDAT",deflateSync(raw,compression)),chunk("IEND",Buffer.alloc(0))]);
}
export function render(png,items){
  const src=decode(png), w=2048,h=1152, scale=w/1600, stride=w*3+1;
  check(src.w*9===src.h*16,"Expected a 16:9 canvas");
  const pixels=Buffer.alloc(stride*h);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const from=Math.floor((y+.5)*src.h/h)*src.stride+1+Math.floor((x+.5)*src.w/w)*src.channels;
    const to=y*stride+1+x*3,alpha=src.channels===4?src.raw[from+3]/255:1;
    for(let k=0;k<3;k++) pixels[to+k]=Math.round(255+(src.raw[from+k]-255)*alpha);
  }
  // Merge coverage across the segments of a single pen stroke before blending.
  const coverage=new Uint8Array(w*h), changed=[];
  for(const {strokes} of items) for(const pen of strokes){
    const radius=pen.width*scale/2, rgb=Buffer.from(pen.color,"hex"), guard=radius+1;
    segments(pen,(a,b,c,d)=>{
      a*=scale; b*=scale; c*=scale; d*=scale;
      const u=c-a,v=d-b,n=u*u+v*v||1;
      const x0=Math.max(0,Math.floor(Math.min(a,c)-guard)),x1=Math.min(w,Math.ceil(Math.max(a,c)+guard));
      const y0=Math.max(0,Math.floor(Math.min(b,d)-guard)),y1=Math.min(h,Math.ceil(Math.max(b,d)+guard));
      for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++){
        const dx=x+.5-a,dy=y+.5-b,t=Math.max(0,Math.min(1,(dx*u+dy*v)/n));
        const amount=Math.round(255*Math.min(1,radius+.5-Math.hypot(dx-u*t,dy-v*t)));
        const i=y*w+x;
        if(amount<=coverage[i]) continue;
        if(coverage[i]===0) changed.push(i);
        coverage[i]=amount;
      }
    });
    for(const i of changed) {
      const to=i*3+1+Math.floor(i/w),alpha=coverage[i]/255;
      for(let k=0;k<3;k++) pixels[to+k]=Math.round(pixels[to+k]*(1-alpha)+rgb[k]*alpha);
      coverage[i]=0;
    }
    changed.length=0;
  }
  return encode(pixels,w,h);
}

// Color the base once for both output formats. Keep white inside the hood.
export function stylePlate(png,style,face) {
  if(!style||style==='zine')return png;
  const {w,h,raw,stride,channels}=decode(png);
  const rgb=Buffer.alloc((w*3+1)*h);
  const paper=style==='logic'?[255,255,255]:[255,249,231];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const p=y*stride+1+x*channels, i=y*(w*3+1)+1+x*3;
    const alpha=channels===4?raw[p+3]/255:1;
    const white=face&&Math.hypot((x*1600/w-face.x)/57,(y*900/h-face.y)/38)<face.scale;
    const value=Math.round(.299*raw[p]+.587*raw[p+1]+.114*raw[p+2]);
    for(let c=0;c<3;c++){
      const base=style==='logic'?value:raw[p+c];
      const out=255+(base-255)*alpha;
      rgb[i+c]=Math.round(white?out:out*paper[c]/255);
    }
  }
  return encode(rgb,w,h,{level:8,memLevel:9});
}
