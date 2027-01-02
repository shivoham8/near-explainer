# Roadmap

**Consistent character identity, flexible scene design.** Preserve Near’s swept hood, face opening, white rims, mittens and grounded boots. Choose the objects, composition and level of detail for the question. A single well-placed prop can explain more than a busy scene.

## v1.1.0 — Explanations and delivery

Keep the existing installation name. Ship the comprehension and clarification guidance, subject-specific scenes, meaningful character roles, revised examples, editable outputs and offline PNG previews. Preserve text-only requests and simple answers. Record what the host actually selected, generated and displayed.

Ship F Revised, the four existing expression presets and action poses, the optional signature, and seven worked illustrations. Explain prerequisites at first use and introduce the whole before a close-up. The live category sweep moves to v1.1.1. Record untested cases honestly. Each release needs its own source and privacy review, reproducible archive, pull request, hosted checks, merge review and publication approval.

## v1.1.1 — Seven follow-up checks and fixes

After v1.1.0, resume three phases alongside all seven follow-up areas.

1. **A · Visual development.** Refine the eight expressions in context. Expand reusable actions and check character consistency across sizes, styles and unfamiliar subjects.
2. **B · Integration.** Integrate the approved poses and expressions, refresh affected examples and rerun regression and archive checks.
3. **C · Live verification.** Rebuild a fresh installation and verify its files against the exact candidate. Restart the [14-category sweep](tests/explanation-cases.md#final-category-sweep) from question one in independent chats. Record activation, delivery and reader comprehension separately.

Revisit all seven areas after v1.1.0. Carry forward failures and unresolved evidence. Repeat release safeguards for both versions.

| Area | What to verify |
| --- | --- |
| R1 Discovery | Repeat ordinary prompts with and without project instructions. Check false activations separately. |
| R2 Character | Have a reader identify how Near helps explain a step. Improve purely decorative poses. |
| R3 Boundaries | Test ambiguous inputs, text-only, direct transformations, simple facts and blocked rendering. |
| R4 Modes | Check all five modes in fresh chats, including source citations and error paths. |
| R5 Documentation | Recheck installation, upgrades, rollback and limitations with first-time users. |
| R6 Package | Repeat regressions, path and privacy checks, archive comparisons and extracted verification. |
| R7 Delivery | Review the patch PR, all six CI jobs, merged revision, tag, release notes and downloadable files. |

## v1.2.0 — Adaptive teaching and visual storytelling

Compare advanced teaching and layout changes against the previous release on unfamiliar material.

- Match time and depth to the question. Use selective evidence and misconception checks, plain writing and direct answers. Preserve all five modes and three styles.
- Explore how visual storytelling can connect several scenes without losing the reader’s place or changing the meaning of an example.
- Choose layout and scene density from the relationship. Check reading order and offline access at several widths. Keep PNG, editable SVG, Mermaid and self-contained HTML available.
- Compare fresh output with the control on unfamiliar and more demanding subjects when the scope warrants it. Keep reader outcomes separate from automated checks.

Design references include [Socratic](https://github.com/m4vic/socratic), [Writing Style Catalogue](https://github.com/joanmarcriera/writing-style-catalogue), [Diagram Design](https://github.com/cathrynlavery/diagram-design), [Excalidraw Diagram Skill](https://github.com/coleam00/excalidraw-diagram-skill), [Visual Explainer](https://github.com/nicobailon/visual-explainer) and [Visual Explainer Skill](https://github.com/ericblue/visual-explainer-skill). These are design influences only. No external skill installation is required.

## v2.0.0 — Major quality milestone

Aim for explanations that first-time readers can use to predict a result and explain why. Require evidence from readers and fresh topics before declaring the milestone complete. Track remaining limits openly.

- **Visual quality** — Review five modes across all three styles at full size and thumbnail size. Check the details below.
- **Adaptive illustrations** — Test single and progressive images, original compositions, different levels of expertise and content-driven dimensions. Address the annotation renderer's 16:9 base requirement.
- **Accuracy** — Check facts, exceptions, Mermaid, citations, imports versus calls, branches, errors and unresolved behavior. Use real repositories only with explicit authorization.
- **Host coverage** — Evaluate Codex, Claude Code, Claude.ai, Cursor, Windsurf and Gemini CLI separately. Check setup, discovery, generation, presentation, permissions, updates and removal. Include accessibility, language coverage, privacy, performance and real-reader feedback.

### Visual review examples

| Branch | Question to solve | How to review it |
| --- | --- | --- |
| `fix/arrow-labels` | What travels in each direction? | Label ambiguous transfers. For a lookup, try “Find by email” and “Account record or no match”. Keep self-evident movement uncluttered. |
| `feat/contextual-props` | Can the object be identified at a glance? | Give a sign-in form masked input dots and a button. Give a file drawer a tab and handle. Try a different analogy on the next subject. |
| `feat/character-interactions` | Is Near visibly doing the work? | Check that the hand touches the card being removed, the knob being turned or the lever being pulled. Preserve the white edge across black ink. |
| `feat/visual-storytelling` | Is the result visible? | For a three-slot least-recently-used cache ordered newest first, start with C, B, A. When D arrives, show A leaving and D, C, B remaining. |
| `feat/expression-variety` | Does the face follow the event? | Compare focused work, curiosity, surprise at an error and a successful result. Keep the same pose when only the outcome changes. |

## Validation after publication

Use `test/claude-integration` for repeatable, sanitized test cases. Check installation from the release ZIP, automatic activation in a new conversation, all five modes, explicit and automatic style selection, several new illustrations in one answer, expression choice and accuracy. Exercise source tracing only in an explicitly approved repository.

Record the host, runtime, prompt, expected behavior, observed result and any skipped work. Check multiple operating systems. Keep private transcripts, screenshots and machine paths out of the repository. Propose changes through individual pull requests.
