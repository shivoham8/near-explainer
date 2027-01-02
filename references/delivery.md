# Deliver an explanation people can use

Keep the answer understandable without the image. Explain the important relationship or outcome in plain language. Give each illustration meaningful alt text and a short caption, without repeating the whole answer.

## Check each stage separately

- **Generated** — Confirm the artwork exists. Identify original, reused and unrendered material correctly. A scene description or Mermaid alone is not a finished Near drawing.
- **Validated** — Inspect the intended final image, including spelling, evidence and visual clarity. Open the PNG and SVG where possible. Identify checks you could not perform.
- **Referenced** — Resolve each target against the approved folder and check that it is an actual readable file for this run. Verify the count and ordering. Never substitute a guessed filename or expose private paths in shared material.
- **Presented** — Confirm the image is visible or the alternative opens in the user's host only when observed. Otherwise presentation is unverified. Record inline display and fallback access independently. Avoid a checklist in the final answer unless requested.

## Stay within existing permissions

Choose a writable, authorized output location before drawing. Prefer a supported in-host drawing or viewing tool. For a suitable 16:9 base PNG use the bundled annotation command with --png. It cannot convert arbitrary SVGs. For an original vector drawing use an already permitted local exporter if available. Do not launch Quick Look, install a converter, request broader permissions or change security settings for optional formats.

If export is blocked, keep the editable SVG, verify its contents as far as possible and provide a direct link with a short description. The reader can open it in a browser. Skip the PNG-only preview and never link a missing file. If writes are blocked too, give the explanation and any useful supported inline diagram. Report limitations once. Never ask the reader to authorize an optional check.

## Choose a delivery method

Prefer a host's supported image attachment or inline display. Add separate clickable links to the finished PNG and SVG using the host's file syntax. When file links are unsupported, give the approved folder and filenames in local context. A remote client may need actual attachments. Do not upload files externally or invent a URL.

For annotated work, link illustration.png and illustration.svg, plus labels.svg and the corresponding brief, layout and base art in a compact editable-files group. The SVG uses pen paths. Edit words via the brief and regenerate. For a direct drawing link the editable SVG or original source and any available PNG. Include verified Mermaid and citations where applicable. Only offer files actually produced and approved for access. Check for private content before sharing any inputs or traces.

If inline display is uncertain or a host shows placeholders, proactively include the offline preview below when possible. In particular, local Markdown images have shown placeholders in Codex for VS Code. Changing between relative and absolute paths alone did not resolve that observation. A successful preview does not prove inline rendering works.

If tools cannot write, render or attach files, state the specific limitation briefly. Use remaining permitted formats and a complete explanation. Never bypass approval boundaries for an automatic save. If a preview fails, preserve verified direct links and explain how to open the files.

## Offline PNG preview

Use a fresh, approved private folder on a trusted filesystem. After rendering, put a small preview.json beside the scene folders. Supply each finished PNG in reading order, using simple relative filenames and forward slashes. Optionally give the page a title and introduction, and any picture a takeaway. Use these to supply missing context or a useful consequence. Skip them when the artwork already says it. Keep the page focused on one subject where possible. Review all text and visible content for privacy. Keep machine paths, source listings and transcripts out of them.

```json
{
  "title": "How does a cache save time?",
  "introduction": "An app can keep a nearby copy of data it expects to use again. That storage is called a cache.",
  "images": [
    {
      "file": "scene-1/illustration.png",
      "alt": "Near finds the requested book in a drawer and skips the trip to the shelf.",
      "caption": "The drawer is the cache. Finding the requested book there is a cache hit.",
      "takeaway": "The app can use the copy without asking the original source again."
    }
  ]
}
```

From the skill root run `node scripts/preview.cjs PATH_TO_PREVIEW_JSON` with the actual manifest path. The [preview tool](../scripts/preview.cjs) writes preview.html beside the manifest once. It checks all images before writing. Use a fresh folder for revisions. The page embeds the PNGs at their original resolution with responsive sizing and requires no scripts, server or external resources. Only the page is needed to view the pictures offline. Keep editable assets separately.

Open preview.html in a browser. In supported VS Code versions, use **Open in Integrated Browser** from Explorer if the editor shows HTML source. Check every image and caption at narrow and wide widths where possible. Keep cause and consequence in reading order. If shrinking a scene makes essential details unreadable, provide a closer view or split the scene at a meaningful step. Provide a direct link to the page when supported.

The manifest limit is 256 KiB. Total PNG input is limited to 32 MiB per page. Split larger sets across previews. Use non-interlaced 8-bit RGB or RGBA PNGs up to 16 megapixels each, with only IHDR, IDAT, IEND and optional sRGB chunks. Other sizes and aspect ratios within these bounds are fine for previews. For unsupported images, preserve the original and offer direct access. The annotation renderer still requires a 16:9 base.
