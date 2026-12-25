#!/usr/bin/env node
// Compare a local directed Graphify-style calls index with a fresh direct-calls trace.
"use strict";
const fs=require("node:fs");
function compare(graph,report) {
  if(graph.directed!==true || report.mode!=="calls" || !Array.isArray(graph.nodes))
    throw Error("Expected a directed index and calls trace");
  const ids=new Map(), names=new Map();
  for(const n of graph.nodes) {
    if(ids.has(n.id)) throw Error("Duplicate index node");
    ids.set(n.id,n.label+" - "+n.source_file+":"+n.source_location);
  }
  for(const m of report.diagram.matchAll(/^  (N\d+)\["([^"]+)"\]$/gm)) names.set(m[2],m[1]);
  const matches=[], unchecked=[];
  for(const e of graph.links??graph.edges??[]) {
    if(e.relation!=="calls") continue;
    const a=ids.get(e.source), b=ids.get(e.target);
    const found=report.evidence.find(r=>r.from===names.get(a)&&r.to===names.get(b));
    (found?matches:unchecked).push({from:a,to:b,at:found?.at});
  }
  return {matches,unchecked,unresolved:report.unresolved};
}
module.exports={compare};
if(require.main===module) {
  try{
    const [graph,calls]=process.argv.slice(2).map(f=>JSON.parse(fs.readFileSync(f,"utf8")));
    console.log(JSON.stringify(compare(graph,calls),null,2));
  }catch(e){console.error(e.message);process.exitCode=1}
}
