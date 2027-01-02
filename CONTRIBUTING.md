# Contributing to Near Explainer

Start with the [roadmap](ROADMAP.md) and the [drawing guide](references/drawing.md). Keep each change small enough to review on its own.

## Workflow

1. Describe the problem with a short, synthetic example. Agree on the intended outcome before a large change.
2. Branch from an up-to-date `main` using `fix/`, `feat/`, `test/` or `docs/` and a short description.
3. Add a regression test for a behavior change. Keep sample inputs small, local and free of personal information.
4. Run verification and inspect the rendered examples. Include the exact pass, failure and skip counts. Mark unavailable checks as pending.
5. Open a pull request with the reason, affected files, test results and limitations. Include sanitized before and after images for art changes. Wait for review before merging.

## Run locally

The skill entry point is [SKILL.md](SKILL.md). Review the scripts before running them. The renderer has its own Node.js requirements. Manual installation avoids the CLI dependency.

| Task | Requirements |
| --- | --- |
| Install with the skills CLI | Node.js 22.20 or newer and Git |
| Read examples and edit diagrams | An image viewer or SVG editor and a Mermaid viewer |
| Check or render bundled art | Node.js 20.19.x or 22.13+ with built-in modules |
| Trace supported JS and TS or run all tests | Node.js plus a trusted TypeScript compiler. The reference run used Node.js 26.13.1 and TypeScript 6.0.3 on macOS. |
| Draw a fresh scene | A permitted drawing tool or the bundled vector templates, with an approved save location |

To try a local installation, place the extracted `near-explainer` folder next to your project and run this from the project root.

```sh
npx skills add ../near-explainer --skill near-explainer
```

For the following commands, switch to the extracted skill folder. Choose a new output directory for each preview.

```sh
node scripts/verify.cjs
node scripts/annotate.cjs examples/concept.json concept-preview --png --style=metaphor
```

The first command checks six examples against stored drawings and source snapshots. The second creates a PNG, an SVG with a raster base and editable ink, and a transparent SVG overlay. Use `--style=zine`, `--style=logic` or `--style=auto` to change the treatment. Use a fresh output directory each time.

Edit the brief JSON to change terms and the layout JSON to move labels or arrows. The [annotation guide](references/annotations.md) covers input limits. The SVG scene masters live in [assets/plates](assets/plates). Lettering uses pen paths and requires no system fonts.

For the full suite, set `TS` to the absolute location of a trusted `typescript/lib/typescript.js` and `SCRATCH` to an existing, writable directory outside the source tree. In a POSIX shell run the command below. In PowerShell use `$env:SCRATCH` for the final argument.

```sh
node scripts/verify.cjs --full "$SCRATCH"
```

Check every modified picture at full size and thumbnail size. Confirm hand contact, white separation, spelling, caption accuracy and arrow direction. Verify each source citation. Preserve honest failure cases and upstream credit.

## Explanation and delivery evaluation

Run the [fresh-chat cases](tests/explanation-cases.md) with an isolated candidate installation. Record which revision was actually loaded. The automated instruction checks guard written requirements. They cannot measure comprehension, activation or visibility in another application. Test the [offline preview](references/delivery.md) in a browser and open each original and editable file separately. Keep generated pages, manifests, local paths and transcripts outside the source tree.

## Release review

Follow the [version plan](ROADMAP.md). The [category sweep](tests/explanation-cases.md#final-category-sweep) is scheduled for v1.1.1. Do not report it as evidence for v1.1.0. Keep the package identifier `near-explainer`. Compare an ordinary installation with optional project guidance in separate sessions. A generated illustration in one control session and successful routed sessions show that both paths can work. They do not establish a reliable activation rate.

Before tagging, review the exact diff, verify the extracted archive, compare two independent builds and check the six hosted jobs on the proposed revision. Rebuild from the merged commit and repeat the archive checks. Update the changelog status at release time. Use a new tag and asset, preserving earlier releases.

## Known limits

- Direct GitHub installation and portable verification passed with Codex on macOS. Initial live testing demonstrated explicit illustration generation and automatic generation for some ordinary explanation requests. Consistent activation, inline image presentation and comprehensive cross-agent testing remain under evaluation.
- Hosted GitHub Actions verification passed on macOS, Ubuntu and Windows with Node.js 22 and 24. At the pre-preview baseline, each of the six jobs completed all 91 automated tests with zero failures and zero skipped tests. Local verification of the v1.0.0 release ZIP also passed on macOS with Node.js 26.13.1 and TypeScript 6.0.3.
- [Source tracing](references/tracing.md) covers selected static JavaScript and TypeScript patterns. Dynamic behavior and other languages need manual review. The optional Graphify integration was checked with a synthetic index.
- Automatic command-line styling uses English topic cues. A style switch preserves the underlying composition. Draw a new scene to change its layout. Unsupported lettering needs a written key.
- Fresh illustrations can omit labels or simplify props. Check hand contact, captions and arrow meanings before sharing. See the [review checklist](references/review.md).

## Packaging from a source checkout

Use Python 3.10 or newer. The packaging helper reads the file list in `tools/public-files.txt`. Review any new paths before adding them. Run it from a clean source checkout and choose a new ZIP outside the tree.

```sh
python3 -B tools/package.py --check
python3 -B tools/package.py --output "$SCRATCH/near-explainer-v1.1.0.zip"
```

For a maintainer privacy pass, supply additional comma-separated terms in the environment variable `NEAR_BLOCKED_TERMS` on a trusted local machine. Keep private values out of configuration, logs and pull requests. Never run unreviewed contributions with confidential environment variables.

Report security issues using the [security guide](SECURITY.md). Contributions are distributed under the [MIT license](LICENSE).
