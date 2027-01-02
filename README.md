# Near Explainer

![Near waves beside a sketch of code turning into a branching diagram](assets/banner.png)

**Ask a question. See how it works.**

You can read that a lower gear makes cycling uphill easier and still wonder why. Near can show you what changes at the rear wheel, why each push takes less force and why you need more pedal turns to climb the same hill.

Near Explainer is a free, open-source skill for AI assistants. It pairs plain-language explanations with original illustrations and diagrams. Install it once so you can ask questions in your own words and let Near choose how to explain them.

## What can you ask?

Anything you're trying to understand. Near is especially useful when you need to follow a process, compare ideas or see how the pieces fit together.

| Try asking | What Near can show |
| --- | --- |
| Will AI take my job? | [How a task can change](examples/results/concept/illustration.png) and why that alone can't predict your future |
| How do I summarize [these meeting notes](examples/article.txt)? | [Which details to keep](examples/results/article/illustration.png), including a deadline and an unresolved decision |
| How does JWT authentication work? | What happens between signing in and opening a private page |
| Explain this codebase. | How files connect, with links to the relevant lines |
| Why does this function return early? | The input and condition that change the result |

Share the relevant text or code for questions about your own work. Near follows your language and tools. Ask for a deeper explanation, a specific style or text only. Simple facts get direct answers.

## Install & Use

```sh
npx skills add https://github.com/shivoham8/near-explainer --skill near-explainer
```

Start a fresh chat and try “Why is it easier to ride a bicycle uphill in a lower gear?” Automatic selection varies by host. If your assistant skips Near, try “Use Near Explainer to explain bicycle gears.”

<details>
<summary>What if Codex keeps skipping Near?</summary>

Check that Near appears in the skill picker. For a project installation, you can add this optional instruction to the project's existing `AGENTS.md` and start a fresh chat.

> For substantive explanations of concepts, articles, workflows, codebases or snippets, use near-explainer. Respect text-only requests. Skip simple lookups, arithmetic and standalone rewrites, translations or summaries.

Keep your other instructions. Remove this paragraph to undo the preference. [See how Codex reads project instructions](https://developers.openai.com/codex/guides/agents-md/).

</details>

<details>
<summary>Manual installation and agent folders</summary>

For a manual install, download the [latest release ZIP](https://github.com/shivoham8/near-explainer/releases/latest), extract it and place the entire `near-explainer` folder in one of these locations.

| Agent | Project | Personal |
| --- | --- | --- |
| Claude Code | `.claude/skills/near-explainer/` | `~/.claude/skills/near-explainer/` |
| Codex | `.agents/skills/near-explainer/` | `~/.agents/skills/near-explainer/` |
| Cursor | `.cursor/skills/near-explainer/` | — |
| Windsurf | `.windsurf/skills/near-explainer/` | — |
| Gemini CLI | `.gemini/skills/near-explainer/` | `~/.gemini/skills/near-explainer/` |

**Claude.ai** — Upload the same release ZIP directly in **Plugins / Skills**.

</details>

## See the difference

Near can use a concrete example, walk through a sequence or map relationships. The character stays recognizable while the scene changes with the question. Pick a style or let Near choose.

| One-Idea Visual Metaphors | Technical Zine Panels | Structural Visual Logic |
| --- | --- | --- |
| ![Near shows how a support agent checks an AI-drafted refund reply](examples/results/concept/illustration.png) | ![Near checks a null input](examples/results/code/illustration.png) | ![Near connects three modules](examples/results/codebase/illustration.png) |

[See a full comic about how an API works](assets/api.png) · [Explore the five explanation modes](SKILL.md)

## Follow a mechanism

Start with [the whole bicycle](examples/lessons/bike-1.png). Find the rear cog, the toothed wheel that the chain wraps around. Then follow [the moving chain](examples/lessons/bike-2.png) and [compare two gears](examples/lessons/bike-3.png). The larger cog lets you push less hard, but you pedal more times over the same distance.

- [Push button](examples/lessons/button.png) and [zipper](examples/lessons/zipper.png) show how a hand movement changes the mechanism.
- [Request routing](examples/lessons/route-1.png) shows why a healthy billing server can still be the wrong destination for a photo. [Round robin](examples/lessons/route-2.png) shows one way to share requests among eligible servers.

Each picture has an editable SVG beside the PNG. See the [character master](assets/near-f2.svg) and [drawing guide](references/drawing.md) for creating your own scenes.

## What you get

- **Illustrations** in editable SVG and PNG where supported. Annotated drawings include editable labels, arrows and source files. Handwritten lettering needs no system fonts.
- **Mermaid diagrams** for decisions, sequences and dependencies. For code, Near cites the source and distinguishes imports from execution. Automatic tracing covers supported static JavaScript and TypeScript.
- **Offline viewing** when inline images fail. Open the linked PNG, SVG or [self-contained HTML preview](references/delivery.md) when available. The preview tool is in this source tree. The v1.0.0 ZIP predates it.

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

## Compatibility and privacy

Designed for Codex, Claude Code, Claude.ai, Cursor, Windsurf and Gemini CLI. Live coverage varies. [Check your installation](SMOKE-TEST.md) and see [requirements and limits](CONTRIBUTING.md).

Drawing depends on your assistant's tools and permissions. If PNG export is blocked, open the editable SVG in a browser. If drawing is unavailable, Near still explains the answer. Your host controls permission prompts. Share only material you're authorized to use and check generated files before sharing them.

---

[Contributing, local setup and known limits](CONTRIBUTING.md) · [Roadmap](ROADMAP.md)

Adapted from an illustration skill by Ian. [MIT License](LICENSE) · [Attribution](NOTICE.md)
