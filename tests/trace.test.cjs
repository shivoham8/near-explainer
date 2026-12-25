"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const os = require("node:os");
const fs = require("node:fs");
const { analyze } = require("../scripts/trace.cjs");
const ts = require(process.env.TS);
const root = path.resolve(__dirname, "../examples/login");
const files = ["submit.mjs", "login.mjs", "views.mjs"];
const sample = (mode, list = files) => analyze(ts, root, mode, "submit.mjs#submitLogin", list);

function fixture(t, body, mode = "flow", others = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "near-explainer-"));
  t.after(() => fs.rmSync(tmp, {recursive: true}));
  const src = {"index.ts": body, ...others};
  for (const [name, data] of Object.entries(src)) fs.writeFileSync(path.join(tmp, name), data);
  return analyze(ts, tmp, mode, "index.ts#start", Object.keys(src));
}

test("the two demo inputs reach the illustrated and rejected outcomes", async () => {
  const { submitLogin } = await import("../examples/login/submit.mjs");
  assert.deepEqual(submitLogin({name:"Reader"}), {screen:"home", name:"Reader"});
  assert.deepEqual(submitLogin(null), {screen:"login", error:"Sign in failed"});
});

test("flow cites guard and call sites and separates branches", () => {
  const r = sample("flow");
  assert.deepEqual(r.unresolved, []);
  assert.deepEqual(r.evidence.map(e => [e.at,e.branch]), [
    ["submit.mjs:L5",""],["login.mjs:L4",""],["login.mjs:L5","truthy"],["login.mjs:L7","falsy"]
  ]);
  assert.ok(r.diagram.includes('N3["openHome - views.mjs:L1"]'));
  assert.ok(r.diagram.includes('N4["showError - views.mjs:L5"]'));
  assert.equal(r.evidence[2].to, "N3");
  assert.equal(r.evidence[3].to, "N4");
});

test("import dependencies and calls represent different relationships", () => {
  assert.deepEqual(sample("imports").evidence.map(e=>e.at), ["submit.mjs:L1","login.mjs:L1"]);
  assert.deepEqual(sample("calls").evidence.map(e=>e.at), ["submit.mjs:L5","login.mjs:L5","login.mjs:L7"]);
});

test("reject misspellings, case drift, unsafe paths and malformed sources", t => {
  for (const name of ["Login.mjs", "loign.mjs", "../x.mjs", "x[bad].mjs", path.resolve(root, "x.mjs")])
    assert.throws(()=>sample("flow",[name]), /path/);
  assert.throws(()=>fixture(t,"export function start("), /Syntax/);
});

test("missing dependency yields a gap, never an edge to an unrelated name", () => {
  const r = sample("flow",["submit.mjs","views.mjs"]);
  assert.deepEqual(r.evidence, []);
  assert.deepEqual(r.unresolved, ["submit.mjs:L5"]);
});

test("alias resolves to the real declaration, excluding unused imports and comments", t => {
  const r = fixture(t, 'import { run as go, fake } from "./worker"; // fake()\nexport function start(){return go()}', "calls",
    {"worker.ts": "export function fake(){}\nexport function run(){return 1}"});
  assert.equal(r.evidence.length, 1);
  assert.match(r.diagram, /run - worker.ts:L2/);
  assert.doesNotMatch(r.diagram, /fake|go -/);
});

test("unknown guards never become invented branches", t => {
  const r = fixture(t, "export function start(){if(check()) return go(); else return stop()}");
  assert.equal(r.unresolved.length, 1);
  assert.deepEqual(r.evidence, []);
});

test("a nested callback is not modeled as a direct call", t => {
  const r = fixture(t,"function later(){}\nexport function start(){queueMicrotask(()=>later())}", "calls");
  assert.equal(r.unresolved.length, 1);
  assert.deepEqual(r.evidence, []);
});

test("recursive edges terminate", t => {
  const r = fixture(t, "export function start(){return start()}");
  assert.equal(r.evidence.length, 1);
  assert.equal(r.evidence[0].from, r.evidence[0].to);
});

test("reject type-only bindings in a value graph", t => {
  const r = fixture(t,'import type { run } from "./worker"; export function start(){return run()}', "calls",
    {"worker.ts": "export function run(){return 1}"});
  assert.deepEqual(r.evidence, []);
  assert.equal(r.unresolved.length, 1);
});

test("a function parameter cannot accidentally resolve to a namesake declaration", t => {
  const r = fixture(t, "function run(){}\nexport function start(run:()=>void){return run()}");
  assert.deepEqual(r.evidence, []);
  assert.equal(r.unresolved.length, 1);
});

test("line changes update the snapshot and references", t => {
  const src="export function start(){return go()}\nfunction go(){return 1}";
  const a=fixture(t,src), b=fixture(t,"\n"+src);
  assert.notEqual(a.sha256["index.ts"], b.sha256["index.ts"]);
  assert.equal(b.evidence[0].at, "index.ts:L2");
  assert.match(b.diagram, /go - index.ts:L3/);
});

test("skip a replaced function binding or deferred generator", t => {
  for (const src of ["function go(){return 1} go=()=>2;", "function* go(){yield 1}"]) {
    const r = fixture(t, "export function start(){return go()} " + src);
    assert.equal(r.unresolved.length, 1);
    assert.deepEqual(r.evidence, []);
  }
});

test("the published diagram and cited paths match the working files", () => {
  const readme=fs.readFileSync(path.join(__dirname,"../README.md"),"utf8");
  assert.equal(readme.split("```mermaid\n")[1].split("\n```")[0],sample("flow").diagram);
  for (const [,p,first,last] of readme.matchAll(/\]\(examples\/login\/([a-z]+\.mjs)#L(\d+)-L(\d+)\)/g)) {
    const lines = fs.readFileSync(path.join(root,p),"utf8").trimEnd().split("\n");
    assert.ok(+first >= 1 && +first <= +last && +last <= lines.length);
  }
});

test("repeated calls share an arrow and retain every call site", t => {
  const r=fixture(t,"export function start(){\nrun();\nrun();\n}\nfunction run(){}", "calls");
  assert.equal(r.diagram.split("-->").length-1,1);
  assert.deepEqual(r.evidence.map(e=>e.at),["index.ts:L2","index.ts:L3"]);
});

test("guard clauses stop, while only the negative branch continues", t => {
  const r=fixture(t, "export function start(n:number){\nif(n===0) return false;\nif(n>3) return false;\nreturn true;\n}", "steps");
  assert.deepEqual(r.evidence.map(e=>[e.from,e.to,e.branch]), [
    ["N0","N1",""],["N1","N2","truthy"],["N1","N3","falsy"],
    ["N3","N4","truthy"],["N3","N5","falsy"]
  ]);
});

test("a caught exception ends in the catch return", t=>{
  const r=fixture(t, "export async function start(){\ntry{await load()}catch{return false}\nreturn true\n}", "steps");
  assert.deepEqual(r.evidence.map(e=>e.branch),["","caught","completed"]);
  assert.equal(r.evidence[2].at,"index.ts:L3");
});

test("steps refuses unsupported loops, finally, mixed branches and unreachable code", t=>{
  for(const body of ["while(true){}","try{load()}catch{return 1}finally{log()} return 2","if(a){update()} return b","return 1;return 2","if(a)return b"]){
    assert.throws(()=>fixture(t,"export function start(){"+body+"}", "steps"),/Unsupported|Expected|Unreachable|explicit returns/);
  }
});
