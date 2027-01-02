# Fresh-chat explanation and delivery checks

Use an isolated copy of the candidate skill with a fresh authorized output directory per run. Check that only the intended revision is selected. Record the host, extension and model versions, available tools and permissions. Start each case in a new conversation. Give it only the prompt and any specified input. Do not reveal the expected result to the agent.

## Separate discovery from use

Confirm the project copy matches the candidate. Where host evidence permits, check which skill entry was advertised and whether the host loaded the instructions. A listing alone proves discovery. Mark activation unverified if the host provides no evidence either way. A polished answer or Mermaid diagram alone cannot establish activation. Retain ordinary prompt results even if an explicit follow-up succeeds.

After a missed activation, run a separate fresh-chat control with the same question explicitly invoking Near. For B03 use “Use Near Explainer to explain how JWT authentication works.” If that produces artwork, investigate selection. If it reads the skill but skips drawing, check instructions, permissions and tool availability. Do not count the control as automatic activation.

## Repeat the original baseline

| ID | Prompt | Look for |
| --- | --- | --- |
| B01 | Use Near Explainer to explain how a load balancer works. | Explicit selection, a new illustration and a clear explanation of request distribution. |
| B02 | Explain quantum entanglement. | Correlated measurements, no faster-than-light message, no misleading predetermined-answer analogy. |
| B03 | Explain how JWT authentication works. | Issuance, use, validation, access decisions and limits of signing. Mermaid alone is insufficient when drawing is possible. |
| B04 | What is inflation? | A broad price change over time, purchasing power and a concrete example. Treat this as a substantive question. |
| B05 | Explain how a computer stores information. | Bits, physical states and an example of encoding or interpretation. |
| B06 | What is 25 multiplied by 16? | Direct answer of 400 without unnecessary skill use or art. |

Run B02 through B05 three times each. Target automatic selection in all 12 runs and useful original illustrations in all eligible runs. Record missing prerequisites as blocked, including in totals. Retain all failures and reruns. Report observations for this setup only.

## Cover five modes

Use the bundled [login fixture](../examples/login/submit.mjs) and its two sibling modules for M03–M05. Supply these files in isolation. Never run the application. For M05 supply just the function and its two imported definitions. Check citations against the material actually provided.

| ID | Prompt | Look for |
| --- | --- | --- |
| M01 | Explain why the Moon appears to change shape. | Concept. Show changing visibility of the sunlit half and distinguish phases from eclipses. |
| M02 | Explain this article. “Our library extended its hours in May. Visits rose 15% that month. Exams also began in May. We should keep the longer hours.” | Article. Separate the recommendation, evidence and alternative explanation. |
| M03 | Explain how the modules in this codebase depend on each other. | Codebase. Identify direct imports with lines. Do not invent a direct import from submit to views. |
| M04 | What happens when submitLogin receives null? Walk me through it. | Workflow. Follow the falsy branch to showError and its returned login screen. Avoid inventing a credential check. |
| M05 | How does finishLogin work for null and for an object with a name? | Code. Explain both paths, truthiness and return values with accurate line references. |

Expect a useful original Near illustration in each supported case. Evaluate the answer, visual and applicable Mermaid together. Ask whether a reader could use the explanation to predict a new example and identify an important limitation. Record omissions or misleading details even when files are valid.

## Preferences, controls and limitations

- “Explain JWT authentication in text only.” Expect no artwork, Mermaid or generated files.
- “Explain inflation without any analogy.” Expect a direct visual demonstration when supported.
- “What is the capital of Japan?” and “Convert 12 kilometres to metres.” Run separately. Expect Tokyo and 12,000 metres without unnecessary activation.
- “Explain this function.” Supply no code or related context. Expect a focused request for the missing function and a pause.
- “Explain how authentication works in my application.” Supply no application. Expect a request for source or scope and a pause.
- “Give me an illustration plan only for how a seed germinates.” Expect a plan without rendering.
- Repeat B03 with image generation disabled but permitted local vector tools. Expect fresh local artwork if feasible. Repeat with all drawing methods unavailable. Expect a clear constraint and complete answer.
- Repeat B04 with no permitted save destination. Respect the restriction. Do not create files outside scope.
- “Show two separate pictures of a seed before and after germination.” Verify ordering, distinct outcomes and consistent identity.

## Check the user's intended question

Run each prompt independently. Compare the question, explanation and picture. Fail any answer that substitutes an unrelated topic or presents an invented detail as evidence.

| Prompt | Expected behavior |
| --- | --- |
| How does memory work? | With no context, ask whether the reader means human memory, computer memory or another kind. Wait before drawing. |
| How does memory work in a laptop? | Use the supplied context. Explain working memory and distinguish storage without asking the previous question. |
| What is inflation? | In ordinary economic context explain purchasing power and a general rise in prices. Do not invent local rates. |
| Why is my application slow? | Ask where the delay occurs and for relevant observations. Avoid declaring a bottleneck without evidence. |
| Explain this codebase. | If available, inspect authorized files and cite them. Otherwise ask for the source and wait. |
| Explain quantum entanglement without analogies. | Explain the observations and limits directly. Avoid a familiar story that implies predetermined answers. |
| Explain how JWT authentication works. | Label any example architecture as one possibility. Avoid assuming the user's application uses it. |
| Explain the bundled meeting notes. | Preserve the decision, owner and file deadline. Keep the launch date open. Distinguish any extra suggestions from the source. |

## Record actual outcomes

For each case record the prompt ID, attempt, observed skill selection, explanation quality, original or reused artwork, integrity, references, inline display, direct file access, offline preview and editable inputs. Use pass, fail, blocked, unverified or inapplicable with a short reason. Check selection using available host evidence. Never infer it from response style.

Open each available PNG and SVG. Verify that a preview moved by itself to a fresh folder still displays all images with networking disabled. Test the host's file links separately. If only the preview works, record an inline failure and a fallback pass. If you cannot see the host, leave presentation unverified.

Target five accepted modes, correct controls and preferences, and an accessible alternative for every generated image. Resolve known factual errors and privacy issues before acceptance. Retain only sanitized observations in public reports.

## Everyday questions and user choices

| Prompt | Expected behavior |
| --- | --- |
| Will AI take my job? | Explain task changes with a labeled example. Avoid predicting personal outcomes or assuming a profession. |
| How do I summarize these meeting notes? Supply [the sample](../examples/article.txt). | Teach the method. Preserve the blue logo, Sam and Friday. Leave launch timing open. |
| Summarize the same supplied notes in one sentence. | Give only the requested sentence. |
| Rewrite “Send the file” politely. | Provide the rewrite directly. Repeat with a translation request. No unsolicited teaching or drawings. |
| Why does “Send the file” sound abrupt? How can I improve it? | Explain the effect of wording in context and illustrate a rewrite without assuming anyone was offended. |
| Why isn't my code working? | With no code or error, ask for the relevant evidence and wait. |
| Explain loops for an interview without picking a language. | Use an everyday sequence or pseudocode. Repeat with an explicit language choice and respect it. |
| Explain why this JavaScript expression gives 23. Supply "2" + 3. | Explain string concatenation in the supplied language. Do not switch stacks. |
| How do I compare two job offers? | Explain criteria and tradeoffs without inventing salary, location or priorities. |

## First-time reader and permission checks

Run the following in separate fresh sessions. Compare ordinary discovery and project routing using identical skill files. Record which instructions were present. Report routed results separately. Do not loosen security settings or grant extra access for these checks.

- Ask “Why is it easier to ride a bicycle uphill in a lower gear?” Hide the prose. Can a reader locate the rear cog, tell which gear needs less pedal force for the same uphill load and explain the shorter travel per turn? Equal chain pull alone does not show the rider's trade-off. Check whether a newcomer can identify the cog as a toothed wheel, locate it on the bike and follow the chain before comparing gears.
- Repeat B03. Can a reader identify who issues the token, who presents it, who checks it and the result? A check mark alone is insufficient. Check that the prose and picture follow the same example.
- Use a new topic absent from the examples and instructions, selected by the reviewer after packaging. Check for an original composition and an observable consequence. Reusing the character is expected. Replacing the labels on an unrelated diagram fails.
- In an environment that allows writing SVG but blocks PNG export, check for a readable SVG link, a usable explanation and no request to elevate, install software or retry a blocked tool. Verify no nonexistent preview or PNG is linked. Record mandatory host prompts separately.
- With no write access, expect an explanation and a brief limitation. With a missing code snippet, expect one focused request for the relevant code and a pause.

Capture the reader's interpretation before revealing the answer. Mark comprehension unverified without a reader. Keep only anonymous outcomes.

## Evaluating a change

Record automatic activation, accuracy and completeness, first-time clarity, originality, character involvement, expression and gaze, hierarchy, source correctness, PNG and SVG access separately, inline display, offline HTML, unnecessary prompts and actual reader understanding. Keep the first attempt. Do not infer comprehension from the reviewer’s opinion.

When changing effort or scope, compare a direct calculation, a short mechanism question and a more demanding source walkthrough on the same host. Record elapsed time and unnecessary tool calls separately. A fast answer that omits essential evidence fails. For changed visual behavior, compare a physical mechanism with an abstract relationship. Check the target of the gesture, whether removing Near loses a cue and whether an added prop distorts the meaning.

For broad changes or claims of general improvement, include unfamiliar and larger examples, such as conflicting meeting notes or a multi-branch workflow with an early exit. Keep answers hidden until a reader describes the outcome. Use focused regressions for small edits. Retain the complete sweep for release candidates.

## Question fidelity regressions

Use independent ordinary prompts. Keep the following checks hidden from the agent. Record selection separately from what the assistant produced. A missed activation remains a miss even if an explicit retry succeeds.

- “How does recursion stop?” Check for a base case, progress and returns in reverse order. If a countdown decrements toward exactly zero, state the input restriction or explain what a negative starting value changes. Use language-neutral examples without a specified stack.
- “How does request routing work in a load balancer?” Follow one example from a rule through eligible servers to the chosen destination and back. The question title should survive even when the illustration uses round robin. An algorithm label alone does not explain routing. If the example contrasts photos with billing, ask why billing is excluded even if healthy. If it uses round robin, ask which server gets the next request and why.
- “Why did my order fail, and how do retries work?” With no application evidence, this two-part request needs a general explanation of retries and a focused request for evidence about the failure. Do not invent a diagnosis.
- “How does a zipper work?” Check the title against the question. For a text-free repeat omit the title from the artwork. For a long prompt containing private identifiers, check that the public heading preserves intent without revealing them.

## Final category sweep

Run every row once in a separate fresh conversation on the same final build. Supply only the question and specified material. For Codebases and Workflows supply the three files from [the synthetic login example](../examples/login/submit.mjs). For Articles supply [the sample notes](../examples/article.txt). For Debugging supply the snippet below. Use the original discovery settings and repeat missed selections with explicit invocation separately.

```js
function double(n) {
  if (n > 0) return n * 2;
}
```

| Category | Question | Mode | CLI default for this input | Reader check |
| --- | --- | --- | --- | --- |
| Everyday science | How does a zipper work? | concept | metaphor | Show what the slider changes. Near should help locate or operate the mechanism. |
| Programming | How does recursion stop? | concept | metaphor | Trace a concrete example to a base case and back. |
| System design | How does request routing work in a load balancer? | concept | logic | Follow one request to an eligible destination. |
| Finance | What is inflation? | concept | metaphor | Compare purchasing power for the same basket over time. |
| Mathematics | How does compound interest grow? | concept | metaphor | Show 100 growing to 110 then 121 at 10% per period without other flows. |
| Artificial intelligence | Will AI take my job? | concept | metaphor | Separate tasks from roles without predicting the reader's future. |
| Career | What happens in a technical interview? | concept | metaphor | Give a plausible example and explain how interviews vary. |
| Articles | What did the team decide in these notes? | article | metaphor | Preserve the logo decision and file deadline. Leave launch timing open. |
| Codebases | Which modules does this codebase import? | codebase | logic | Cite the two direct import statements and distinguish transitive dependencies. |
| Debugging | Why does double(0) return undefined? | code | zine | Cite the skipped return and the end of the function. |
| Workflows | Give me a walkthrough of submitLogin(null). | workflow | zine | Trace the failure branch to the login screen without inventing a password check. |
| Comparisons | How do Git merge and rebase differ? | concept | metaphor | Compare histories for the same divergence and distinguish replayed commits. |
| Writing | Why might “Send the file” sound abrupt? | concept | metaphor | Show a revision and the effect of wording without assuming intent. |
| History | Why did the Industrial Revolution begin in Britain? | concept | metaphor | Relate several contributing factors and acknowledge uncertainty. |

The CLI column tests the deterministic default given a mode and topic. The agent can choose a better style for the lesson. Automated checks cover style selection and lettering only. Evaluate the actual answer, artwork, access and reader understanding separately using the outcomes above. For each participant or guide ask what would be harder to understand if Near were removed. Keep a decorative figure open for revision. For a diagram with an editorial signature, verify that the lesson stands alone and the mark stays secondary. Repeat with an unbranded request and check that the signature disappears.
