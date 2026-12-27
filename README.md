# Near Explainer

![Near waves beside a sketch of code turning into a branching diagram](assets/banner.png)

Near turns your questions into plain-English explanations, hand-drawn illustrations and Mermaid diagrams.

**Designed for** Claude Code, Codex, Cursor, Windsurf, Gemini CLI and Claude.ai.

![Near takes a soup order to the kitchen and brings the response back to the diner](assets/api.png)

## Install & Use

```sh
npx skills add https://github.com/shivoham8/near-explainer --skill near-explainer
```

For a manual install, extract the ZIP and place the entire `near-explainer` folder in one of these locations.

| Agent | Project | Personal |
| --- | --- | --- |
| Claude Code | `.claude/skills/near-explainer/` | `~/.claude/skills/near-explainer/` |
| Codex | `.agents/skills/near-explainer/` | `~/.agents/skills/near-explainer/` |
| Cursor | `.cursor/skills/near-explainer/` | — |
| Windsurf | `.windsurf/skills/near-explainer/` | — |
| Gemini CLI | `.gemini/skills/near-explainer/` | `~/.gemini/skills/near-explainer/` |

**Claude.ai** — Upload `near-explainer-v1.0.0.zip` directly in **Plugins / Skills**.

## What you can ask

Ask Near to explain **any concept, article, workflow, codebase or snippet of code**. The drawings here are just examples. Share your own text or point Near to the files you want it to read.

- Explain how JWT authentication works.
- Illustrate the main argument of this article with an everyday analogy.
- Map how requests flow through `src/api/` and show where errors are handled.
- Walk me through this function. What happens if the input is empty?
- Explain Redis caching as a two-panel zine comic.

## Styles & Highlights

Choose a style or let Near pick one for your question.

| One-Idea Visual Metaphors | Technical Zine Panels | Structural Visual Logic |
| --- | --- | --- |
| ![Near opens a drawer of cached books](examples/results/concept/illustration.png) | ![Near checks a null input](examples/results/code/illustration.png) | ![Near connects three modules](examples/results/codebase/illustration.png) |

- Edit labels and arrows in SVG, or share a PNG.
- Handwritten lettering needs no system fonts.
- Mermaid diagrams show decisions, dependencies and data flow.
- File and line citations connect explanations to your source code.

<details>
<summary>See a Mermaid diagram with source citations</summary>

```mermaid
flowchart TD
  N0["submitLogin - submit.mjs:L4"]
  N1["finishLogin - login.mjs:L3"]
  N2{"user - login.mjs:L4"}
  N3["openHome - views.mjs:L1"]
  N4["showError - views.mjs:L5"]
  N0 --> N1
  N1 --> N2
  N2 -->|truthy| N3
  N2 -->|falsy| N4
```

Follow the [entry point](examples/login/submit.mjs#L3-L5), [decision](examples/login/login.mjs#L3-L8) and [two outcomes](examples/login/views.mjs#L1-L7).

</details>

---

[Contributing, local setup and known limits](CONTRIBUTING.md) · [Roadmap](ROADMAP.md)

Adapted from an illustration skill by Ian. [MIT License](LICENSE) · [Attribution](NOTICE.md)
