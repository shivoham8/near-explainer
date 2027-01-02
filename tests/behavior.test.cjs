"use strict";
// These checks protect the written policy. Fresh-host evaluations in
// explanation-cases.md test whether an agent actually follows it.
const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const read=name=>fs.readFileSync(path.join(__dirname,"..",name),"utf8");
const skill=read("SKILL.md");
const rows=skill.split(/\r?\n/).filter(line=>line.startsWith("| "));
test("the approved illustration rule remains intact and independent of a named invocation",()=>{
  assert(skill.includes("Select the number and complexity of illustrations according to the subject. Respect explicit text-only requests, simple factual queries and genuine rendering limitations."));
  assert.match(skill,/substantive explanation requests[^.]*original[^.]*Near illustration/i);
  assert.match(skill,/without (?:naming|mentioning) Near/i);
  assert.doesNotMatch(skill,/editable brief\/layout on request/i);
});
test("the five modes retain their distinct tasks without mandatory physical comparisons",()=>{
  for(const [mode,check] of Object.entries({Concept:/mechanism/i,Article:/argument/i,
    Codebase:/imports from execution/i,Workflow:/early exits/i,Code:/snippet-relative/i})) {
    const match=rows.filter(line=>line.includes("| "+mode+" |"));
    assert.equal(match.length,1);
    assert.match(match[0],check);
  }
  assert.doesNotMatch(skill,/\| Concept \| A physical analogy/i);
  assert.match(skill,/never force (?:one|an analogy)/i);
  assert.match(skill,/ask a focused[^.]*wait/i);
  assert.match(skill,/omit unverified edges/i);
});
test("the final review includes both generation and host presentation",()=>{
  assert(skill.includes("(references/delivery.md)"));
  const delivery=read("references/delivery.md");
  for(const term of ["Generated","Validated","Referenced","Presented","preview.html","illustration.png","illustration.svg","labels.svg"]) {
    assert(delivery.includes(term),term);
  }
  assert.match(delivery,/unverified/i);
  assert(read("SMOKE-TEST.md").includes("(tests/explanation-cases.md)"));
});

test("the first part of the discovery description covers ordinary questions and the full text limits scope",()=>{
  const description=skill.match(/^description: (.+)$/m)[1];
  const first=description.slice(0,220);
  for(const cue of ["Explain","What is","How does","Why"]) assert(first.includes(cue),cue);
  for(const cue of ["article","codebase","workflow","snippet","text-only","arithmetic","edit"])
    assert(description.toLowerCase().includes(cue),cue);
  const short=read("agents/openai.yaml").match(/short_description: "([^"]+)"/)[1];
  assert(short.length>=25 && short.length<=64 && /explain/i.test(short));
});

test("question scope and uncertainty are checked before drawing",()=>{
  assert.match(skill,/original question/i);
  assert.match(skill,/never silently replace/i);
  assert.match(skill,/materially change the answer[^.]*wait/i);
  assert.match(skill,/example from a fact/i);
  const cases=read("tests/explanation-cases.md");
  for(const phrase of ["How does memory work?", "Why is my application slow?", "What is inflation?", "unrelated"])
    assert(cases.includes(phrase),phrase);
});
test("the support example and diagram distinguish drafting from checking",()=>{
  const b=JSON.parse(read("examples/concept.brief.json"));
  const diagram=read("examples/results/concept/flow.mmd");
  const labels=Object.values(b.terms).map(t=>t.text);
  for(const content of [labels.join(" "),diagram]){
    assert.match(content,/List your tasks.*Draft a reply.*Check the facts.*order and refund policy/s);
  }
  assert(labels.includes("Automating one task cannot tell you whether your whole job will disappear."));
  assert.match(diagram,/No.*Correct the draft.*Yes.*Agent approves/s);
});

test("the illustrated notes preserve the source, decision, owner, deadline and unknown date",()=>{
  const source=read("examples/article.txt").trim();
  const b=JSON.parse(read("examples/article.brief.json"));
  const labels=Object.values(b.terms).map(t=>t.text).join(" ");
  assert(labels.includes(source));
  assert.match(source,/We chose the blue logo\. Sam will send the file by Friday\. No one set a launch date\./);
  assert(labels.includes("Decision: Blue logo Sam sends the file by Friday. Launch date: Open"));
  assert(labels.includes("Friday is the deadline for the file. The launch date is still unknown."));
});

test("instructions respect user choices and distinguish teaching from direct transformations",()=>{
  assert.match(skill,/Honor explicit choices and the existing stack/);
  assert.match(skill,/neutral pseudocode/);
  assert.match(skill,/Skip standalone rewrites, translations and summaries unless explanation or artwork is requested/);
  const cases=read("tests/explanation-cases.md");
  for(const cue of ["Rewrite","without picking a language","JavaScript","Why isn't my code working?","Will AI take my job?"])
    assert(cases.includes(cue),cue);
});

test("the review covers first-time readers, unfamiliar scenes and practical outcomes",()=>{
  const review=read("references/review.md");
  assert.match(skill,/hide the prose/i);
  assert.match(skill,/No matching example is needed/);
  assert.match(skill,/revise the scene and check it again/);
  for(const cue of ["single role","access decision","less distance per turn"])
    assert(review.includes(cue),cue);
  assert.match(read("tests/explanation-cases.md"),/topic absent from the examples/);
});

test("optional rendering stops at permission boundaries and preserves a usable fallback",()=>{
  assert.match(skill,/Never request extra access for an optional step/);
  assert.match(skill,/Do not escalate or retry a denied operation/);
  const guide=read("references/delivery.md");
  assert.match(guide,/Do not launch Quick Look/);
  assert.match(guide,/keep the editable SVG/);
  assert.match(guide,/Skip the PNG-only preview/);
  assert.match(guide,/If writes are blocked too, give the explanation/);
});

test("README examples, guides and diagram links resolve in this installation",()=>{
  const md=read("README.md");
  assert(md.includes("## What can you ask?"));
  assert(md.includes("v1.0.0 ZIP predates it"));
  const links=[...md.matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)].map(m=>m[1]);
  for(const required of ["examples/results/article/illustration.png","examples/results/concept/illustration.png","references/delivery.md","SKILL.md"])
    assert(links.includes(required),required);
  for(const target of links.filter(x=>!x.startsWith("https://")))
    assert(fs.statSync(path.join(__dirname,"..",target)).isFile(),target);
});

test("the character review requires an identifiable teaching role",()=>{
  assert.match(skill,/If removing Near loses no teaching cue, revise the pose or the scene/);
  assert.match(read("references/review.md"),/Cover Near briefly/);
});

const sweep=read("tests/explanation-cases.md").split("## Final category sweep")[1]
  .split(/\r?\n/).filter(line=>/^\| [A-Z]/.test(line)).slice(1)
  .map(line=>line.split("|").slice(1,-1).map(cell=>cell.trim()));
test("the final review includes every category and all five modes",()=>{
  assert.deepEqual(sweep.map(row=>row[0]),["Everyday science","Programming","System design",
    "Finance","Mathematics","Artificial intelligence","Career","Articles","Codebases",
    "Debugging","Workflows","Comparisons","Writing","History"]);
  assert.deepEqual(new Set(sweep.map(row=>row[2])),new Set(["concept","article","codebase","code","workflow"]));
});

const {selectStyle}=require("../scripts/render/styles.mjs");
const {lettering}=require("../scripts/render/lettering.mjs");
for(const [category,topic,mode,expected] of sweep){
  test(category+" selects the documented CLI style and renders its heading",()=>{
    assert.equal(selectStyle({mode,topic}),expected);
    const {strokes,extent}=lettering({text:topic,x:800,y:100,size:30,width:1480,angle:0,color:"141414"});
    assert(strokes.length>0);
    assert(extent.every(Number.isFinite));
    assert(extent[0]>=60 && extent[2]<=1540 && extent[1]>0 && extent[3]<150);
  });
}

test("routine questions skip extra planning and difficult questions use selective checks",()=>{
  assert.match(skill,/skip the drawing workflow/i);
  assert.match(skill,/short question can still need an explanation/i);
  assert.match(read("references/teaching.md"),/stop when/i);
});
test("a teaching role is required while contact and props are conditional",()=>{
  const guide=read("references/drawing.md");
  for(const field of ["Character Role:", "Expression + Gaze:"]) assert(guide.includes(field));
  assert.match(guide,/contact and props are optional/i);
  assert.match(read("references/review.md"),/false cause/i);
});

test("each part of the request survives the evidence and scope checks",()=>{
  const core=skill.split("## Draw Near")[0];
  assert.match(core,/each requested outcome/i);
  assert.match(core,/separate supplied facts from inferences/i);
  assert.match(core,/check the reasoning and any exception/i);
  assert.match(core,/unanswered parts/i);
});
test("the primary heading preserves the question and the scene explains the answer",()=>{
  assert.match(skill,/original question as the primary illustration title/i);
  assert.match(skill,/private details/i);
  const review=read("references/review.md");
  assert.match(review,/same example across prose, artwork and caption/i);
  assert.match(review,/why the selected option follows/i);
});
test("fresh evaluations distinguish a broad question from a single example",()=>{
  const cases=read("tests/explanation-cases.md");
  for(const cue of ["negative starting value","eligible servers","question title","two-part request"])
    assert(cases.includes(cue),cue);
});

test("readers can locate and understand a part before a close-up relies on it",()=>{
  assert.match(skill,/before zooming in/i);
  assert.match(skill,/at first use/i);
  assert.match(skill,/sequence of illustrations/i);
  assert.match(read("references/review.md"),/why each part matters/i);
});
test("choose a role per scene and keep optional branding subordinate",()=>{
  const draw=read("references/drawing.md");
  for(const role of ["active participant","visual guide","editorial signature"]){
    assert(skill.toLowerCase().includes(role),role);
    assert(draw.toLowerCase().includes(role),role);
  }
  assert.match(draw,/top left/i);
  assert.match(draw,/unbranded/i);
  assert.match(read("references/review.md"),/signature alone/i);
});
test("fresh readers must predict an outcome and explain excluded choices",()=>{
  const cases=read("tests/explanation-cases.md");
  for(const cue of ["toothed wheel","why billing","next request","unbranded"])
    assert(cases.toLowerCase().includes(cue),cue);
});
