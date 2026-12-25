"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

test("Near Explainer identity, drawing guide, three Claude prompts and release name scan", () => {
  const root = path.resolve(__dirname, "..");
  const read = file => fs.readFileSync(path.join(root, file), "utf8");
  const skill = read("SKILL.md");
  assert.match(skill, /^name: near-explainer$/m);
  assert.match(skill, /^# Near Explainer$/m);
  for (const term of ["Minimal Editorial", "hooded silhouette", "white knock-out", "Never draw thin stick figures or bare geometric wireframes.", "curious", "happy", "confused", "focused"])
    assert.ok(skill.includes(term), term);
  assert.match(read("agents/openai.yaml"), /display_name: "Near Explainer"[\s\S]*\$near-explainer\b/);
  assert.match(read("README.md"), /^# Near Explainer\b/);
  assert.match(read("references/drawing.md"), /^# Drawing with Near\b/);
  const prompts = [...read("SMOKE-TEST.md").matchAll(/^\d\. .*?“([^”]+)”/gm)];
  assert.equal(prompts.length, 3);
  for (const [, prompt] of prompts) assert.match(prompt, /\bNear\b/);

  // Supply private search terms only in the release environment.
  const terms = (process.env.NEAR_BLOCKED_TERMS || "").toLowerCase().split(",").map(t => t.trim()).filter(Boolean);
  if (terms.length) {
    for (const file of fs.readdirSync(root, {recursive: true})) {
      if (file.split(path.sep)[0] === ".git") continue;
      const absolute = path.join(root, file);
      const data = fs.lstatSync(absolute).isFile() ? read(file).toLowerCase() : "";
      for (const term of terms)
        assert.ok(!file.toLowerCase().includes(term) && !data.includes(term), "Blocked term in " + file);
    }
  }
});
