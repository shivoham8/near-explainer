# Trace the source before drawing

Pin the project root and revision, or identify the working copy. Read the actual files with one-based line numbers. Use an authorized Graphify index if available to find candidate files, symbols and paths. Recheck every result against the current code. A stale graph, a string match, a nearby filename and an unused import cannot establish a runtime call. No Graphify installation, graph build or application launch is necessary.

## Establish evidence

1. Locate the entry point. For login this may start at a button, form action, API client or route. Only begin as early as the available code supports. Keep a list of exact paths, line numbers, symbol spellings and roles.
2. Record each proposed arrow with its source, destination, kind, guard and supporting lines. Verify both ends, including aliases, route prefixes, middleware order, callbacks, errors and returns. Distinguish declarations from calls. Keep an import graph separate from execution flow. Use a focused test or existing trace for dynamic behavior when available and authorized. Never run unknown project code merely to draw it.
3. Keep only established relationships. Mark missing handlers or dynamic dispatch as unresolved in prose. Omit speculative arrows. If no source is provided, request the relevant files for a project-specific answer. You may explain a generic concept explicitly without project claims.
4. Use one diagram per question, usually 3–7 nodes. Keep opaque IDs separate from quoted node labels. Copy literal labels from source. Put short checked identifiers on the drawing and keep full source citations in the walkthrough. For unwieldy paths or unsupported characters, use a small numbered key beside the diagram. Label every branch according to the actual condition. Include both happy and error paths where supported. Cite the branch or call site as well as the target.
5. Map each illustration to a specific evidence row. State what the picture means in English and cite those lines again. Recheck files before delivery. A changed source requires a new trace.

## Optional JavaScript and TypeScript helper

Use the bundled Node helper for supported code when a **trusted** TypeScript compiler is available. It reads selected files as text, uses an isolated virtual module resolver and emits JSON to stdout. It never imports the analyzed program. Do not load a compiler or plugin supplied by an untrusted repository. Set Z to this skill's absolute folder and TS to a trusted absolute path ending in typescript/lib/typescript.js. Run from the source root with relative, case-correct paths. Example for the included login fixture, from examples/login:

```sh
node "$Z/scripts/trace.cjs" "$TS" flow 'submit.mjs#submitLogin' submit.mjs login.mjs views.mjs
node "$Z/scripts/trace.cjs" "$TS" steps 'login.mjs#finishLogin' submit.mjs login.mjs views.mjs
node "$Z/scripts/trace.cjs" "$TS" calls 'submit.mjs#submitLogin' submit.mjs login.mjs views.mjs
node "$Z/scripts/trace.cjs" "$TS" imports submit.mjs login.mjs views.mjs
```

- **flow** follows single direct returns and simple identifier guards with explicit if/else. Branch labels denote JavaScript truthiness. It does not verify credentials or predict outcomes.
- **steps** follows one function through variable declarations, early returns, simple if/else returns and a single-expression try block with a returning catch. Use it to explain a single function. Read the cited conditions and return values to explain each branch. It treats expressions as single steps and does not enter callees. Unsupported shapes stop the scan.
- **calls** maps explicit calls to top-level named module functions, including named import aliases. It skips nested callback bodies. It records possible calls, never execution order.
- **imports** maps explicit static import declarations among selected files. It excludes explicit type-only imports. Import edges do not prove runtime calls.

The helper supports a conservative subset of paths and syntax. It does not model framework wiring, dynamically replaced functions, dependencies outside the selection, project config, callbacks, side effects, getters or complex control flow. Use the same manual checks for every mode. Exit 0 means no gaps detected within the supported scan, 2 means partial output with unresolved sites, and 1 means invalid input or failure. Keep **diagram** verbatim for a verified slice. Repeated calls share a single arrow while retaining the individual call sites. Match each arrow to **evidence** and each file to its **sha256** snapshot. Never display unverified output as complete.

For other languages, unsupported patterns or a missing compiler, build the evidence list directly from source. When only a fragment is available, explicitly bound the diagram to that fragment. If no connections can be verified, give the verified facts and explain the gap instead of drawing a guessed graph.
 
## Optional index check

Use a directed Graphify-style index only as a source of leads. For an index with nodes containing id, label, source_file and source_location and links containing source, target and relation, run the following from the source folder with fresh output paths.

```sh
node "$Z/scripts/trace.cjs" "$TS" calls 'submit.mjs#submitLogin' submit.mjs login.mjs views.mjs > calls.json
node "$Z/scripts/check-index.cjs" graphify-out/graph.json calls.json
```

The comparison accepts direct calls only when the labels, relative filenames and line references match a current trace. Treat unchecked links as open questions. Inspect the source if the index has another format. A synthetic index exercises this path in the test suite. No indexing service is required.

## A real module map

For the renderer example set Z to the absolute skill folder and TS to the trusted compiler. Choose an approved output parent. The following commands run from scripts/render. Set OUT to an absolute, new directory under an approved parent.

```sh
cd "$Z/scripts/render"
node ../trace.cjs "$TS" imports scene.mjs lettering.mjs expressions.mjs ink/paths.mjs ink/alphabet.mjs
node ../annotate.cjs ../../examples/renderer.json "$OUT" --png
```

The alias drawLabel resolves to lettering.mjs and alphabet resolves to ink/alphabet.mjs. Three files import ink/paths.mjs. The drawing zooms in on two steps. The full diagram has five nodes and six edges. See examples/results/renderer/trace.json for the evidence. This slice covers the static imports reachable from scene.mjs only. CommonJS require, dynamic import and re-export syntax need separate review. A missing local module is a gap. Never add the optional PNG renderer or the callers as outgoing dependencies of scene.mjs.
