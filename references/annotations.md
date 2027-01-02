# Editable labels and connections

Treat the words and the drawing as separate inputs. Lock the approved spelling in a brief, then position those keys in a layout. Use a 1600 × 900 coordinate grid, top left origin. Export at 2048 × 1152. Edit the JSON and regenerate into a fresh folder to keep corrections repeatable.

## Files

Place the two JSON files and a 16:9 base PNG side by side. Use simple filenames. The following complete conceptual example expects art.png with a book on the left and an open drawer on the right.

**book.brief.json**

```json
{
  "mode":"concept",
  "terms":{
    "find":{"text":"Find a book","anchor":[280,480]},
    "hit":{"text":"Cache hit","anchor":[1150,460]}
  },
  "edges":[{"from":"find","to":"hit"}]
}
```

**book.json**

```json
{
  "art":"art.png","brief":"book.brief.json",
  "labels":[
    {"id":"find","x":280,"y":230,"width":320,"size":43,"angle":-2},
    {"id":"hit","x":1150,"y":245,"width":270,"tone":"note"}
  ],
  "arrows":[{"from":"find","to":"hit","points":[[430,440],[730,320],[1000,423]]}],
  "avoid":[[170,340,395,650]]
}
```

Run with Node 20.19.x or 22.13+ and the absolute path to the skill folder in Z. Use a fresh output directory with an existing parent.

```sh
node "$Z/scripts/annotate.cjs" book.json output --png
```

Each new folder contains labels.svg and illustration.svg with embedded art. Add --png for the finished 2048 × 1152 PNG. Both formats draw the same paths. The combined illustration.svg embeds the base. The transparent labels.svg contains only overlays. Keep the JSON pair and base PNG together in the approved output area to edit wording. The command does not copy these inputs. For a fresh scene prepare them there before rendering into a new child directory. Follow [delivery](delivery.md) to link the actual inputs and create an optional offline preview. The SVG contains named path groups with title metadata. Text is drawn as strokes, so it cannot be edited as ordinary typeset text.

## Input and portability

Use a non-interlaced 8-bit RGB or RGBA base PNG at 16:9 up to 16 megapixels. Prefer 2048 × 1152. Keep it on white. The rasterizer uses nearest-neighbor sampling when dimensions differ. Supply a regular file in the layout directory. Change neither source files nor existing output folders.

The original pen alphabet covers printable ASCII, curly apostrophe and double quotes, middle dot, en and em dashes, and left and right arrows. Unknown characters stop export. Preserve exact unsupported identifiers in a written key with a numbered reference in the picture. Never transliterate a technical identifier without permission. No platform font or fallback is used.

Add an optional face object at the top level of the layout only when the artwork has an empty face. For example, use {"face":{"variant":"happy","x":226.36,"y":460.45,"scale":1.125,"angle":-14}} on the bundled concept plate. Coordinates locate the midpoint of the eyes. The variants are curious, happy, confused and focused. Omit variant for focused. Set simple to true to remove brow detail. Below scale 0.8 this happens automatically. Compact faces keep their distinct eye or mouth cues. Use scale 0.45 to 4 and angle within ±35 degrees. Check the fit visually. Omit face entirely for artwork with an existing expression. The labels overlay includes any face strokes.

## Style and clearance

Set `topic` to a short description in the brief and `style` to `auto` (default), `metaphor`, `zine`, `logic` or the full name in SKILL.md. The command-line flag takes precedence. Automatic matching uses English cues and mode defaults. For other languages choose the matching key explicitly after interpreting the topic. Use clean black and white base art. The exporter warms paper in metaphor, adds a frame in zine and converts art and annotations to grayscale in logic. Keep the intended positions in the input art. Changing a flag cannot rearrange fixed artwork. Use a specific style key when the teaching approach calls for it. A warm metaphor treatment can also show a literal example.

Set layout `character` to the full figure rectangle [left,top,right,bottom] and use `avoid` for other occupied regions. Both block labels and connectors. Keep the expression inside the face. Set `callout` to one label ID to surround it with a speech bubble in zine. Reserve at least 20 extra units on each side, 16 above and 30 below. A crowded bubble fails explicitly. Separate scenes when necessary.

## Layout rules

- Modes are concept, article, codebase, workflow and code. Keys start with an English letter and contain letters, digits, hyphens or underscores. Keep each label to 1–5 words where practical.
- x and y locate the center of the text baseline. Reserve width in grid units for the pen strokes. Adjust size from 20 to 80 and angle within ±12 degrees. Choose ink, flow, note or error for tone. The renderer checks the reserved width plus the rotated stroke bounds, line caps and arrowheads. Adjust layout if any check fails. Recheck after editing.
- A term's anchor is the object center or attachment point. For each brief edge supply the same endpoints in order and three points for the start, bend control and arrow tip. The script computes arrowheads and checks direction. Use avoid rectangles [left,top,right,bottom] for areas no text may touch.
- Use multiple drawings instead of shrinking crowded text. The automated checks cannot assess the meaning of a metaphor, guarantee all art clearance or proofread ordinary prose.

## Verified source mode

Run from the selected source root. Review the brief and listed files first. Set TS to a trusted absolute TypeScript compiler path. Run trace.cjs as described in [source tracing](tracing.md). In brief.trace record the mode, entry and files from your command and the sha256 map from the report. Use an empty entry for imports. Add node IDs to connected terms. Provide at as a pair of filename and 1-based line number for literal source text, or file true for exact imported filenames. Copy the trace's call-site at string and branch onto each edge. A declaration identifies the label. A call site justifies the connection. Keep explanatory words separate from literal identifiers.

The helper reruns the analysis, rejects stale hashes and unresolved traces, checks selected identifiers and matches arrows to directed evidence. It writes trace.json and flow.mmd alongside the artwork. For unsupported languages, manually check both ends, record references in a reviewedSource list and omit trace, at, node and file. This mode checks layout only. Disclose manual verification. Never convert an unresolved automatic trace into guessed manual links.

Use the repository's examples folder for six complete templates covering five modes. Each .brief.json file has a matching .json layout. For the login examples use examples/login as source root. For renderer use scripts/render. Use the concept and article examples from any directory. The output folder must be new.
