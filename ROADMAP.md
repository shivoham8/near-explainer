# Roadmap

**Consistent character identity, flexible scene design.** Preserve Near’s swept hood, face opening, white rims, mittens and grounded boots. Choose the objects, composition and level of detail for the question. A single well-placed prop can explain more than a busy scene.

## Illustration improvements

These are proposed changes for independent branches after the first release.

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
