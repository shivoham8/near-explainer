# Drawing with Near

Start from [F Revised](../assets/near-f2.svg) and its [reference render](../assets/near-f2.png). The [character sheet](../assets/character.svg) shows the resting pose and a wave. The permanent design is Minimal Editorial. Never draw thin stick figures or bare geometric wireframes.

## Construction

- Draw a solid black hooded silhouette. Its outer edge rises into one swept tip. The white opening is a tilted, asymmetric oval, inset on all sides. Keep the generous dark brow and lower rim. On a 250-unit standing figure the hood is about 148 units wide and 127 high. Keep the torso compact and shoulderless. Leave room for the eyebrows and small resting smile inside the enlarged opening. Keep each mitten whole. Avoid raised individual fingers. Use a white crescent collar, a swept white N emblem, short solid legs and low boots.
- Draw arms as filled tapered contours about 20–30 units thick. Make the white mittens about 30 units wide. Plan the grip before drawing the object. The weight of a tray rests on the palm. A knob disappears behind the fingers. Plant both boots for a pull.
- Paint back limbs, then torso, then the near arm, grip and foreground object in depth order. Put a crisp white knock-out behind each foreground shape that crosses black ink. A 10-unit under-stroke behind a 3–4 unit outline leaves 3–3.5 units of visible rim per side. Carry it around touching hands and props. Do not cut the fingers off the object. Check at thumbnail size.
- Preserve the silhouette across panels. Mirror or rotate the figure for the action. Never mirror lettering. When flipping the whole group horizontally, pass true as the third argument to near() to compensate for the emblem. Keep broad sweeps and clean white openings. Avoid glossy gradients, extra decorations and uniform wire outlines.

## Plan the action

Choose the role that best serves this view. It can change between illustrations.

- **Active participant.** Demonstrate the action and its visible consequence. Coordinate the grip, posture and gaze with the mechanism.
- **Visual guide.** Direct attention to a decisive detail, such as the part of a request that matches a rule. Avoid implying that Near performs the computation.
- **Editorial signature.** If a figure would distract, optionally place the [small head and wordmark](../assets/signature.svg) at the top left. Start around 3–5% of canvas height for the head. Keep the question dominant. Omit the mark if it becomes illegible, blocks evidence, repeats unnecessarily, or the reader asks for unbranded or text-free artwork. A clean diagram can stand alone.

For a participant or guide, settle two short fields privately before drawing. Include them in a requested shot list.

- **Character Role:** Name the action, its target and what the reader learns.
- **Expression + Gaze:** Choose a preset and indicate how the head, stance or hand directs attention.

Physical contact and props are optional. If Near operates a real control, show the grip and the consequence. One topic-specific prop can bridge a gap when it clarifies the action. For a timeline or proof, guide the reader to the relevant comparison without suggesting Near caused it. Keep the evidence legible.

For a zipper, Near grips the pull tab and braces against the pull. Show the separate rows entering the slider and the joined row leaving it. Keep teeth visible. Use a cutaway if the question concerns the inside.

## Choose the expression

| Context | Reference | Facial cue |
| --- | --- | --- |
| Discovery | [curious](../assets/curious.svg) | One high brow, small round mouth |
| Success | [happy](../assets/happy.svg) | Two lifted arcs, open grin |
| Unexpected result | [confused](../assets/confused.svg) | Worried brows, uneven mouth |
| Work | [focused](../assets/focused.svg) | Downward brows, short straight mouth |

Aim the head and working mitten toward the evidence. A resting expression is enough when the action already conveys the point. Closed eyes cannot indicate a precise gaze. Keep the head still for face-only changes. If the image already has a face, omit layout.face. For an editable face, use a blank template and place one expression at the midpoint of the eyes. See [annotation inputs](annotations.md).

## Compose the scene

Decide what the reader should be able to explain after seeing the picture. Make the key evidence visible. For instance, show which facts in meeting notes survive in the summary and which date remains undecided. Use a short heading or a nearby explanation if the reader would otherwise have to guess. Avoid using the same composition for unrelated topics. Show a real example, a contrast, a sequence, a structure or an analogy that serves that purpose. A diagram of the actual mechanism can be clearer than a metaphor. When using an analogy, connect it to the subject and flag important differences.

Let the arrangement show the relationship. Align comparable states, separate alternatives at the decision and show what moves along a route. Identify the main focal point before reserving space for labels. If details compete at reading size, separate the moments or enlarge the decisive detail. Keep essential qualifications next to the step they affect.

Choose dimensions for the content when the drawing method permits. The annotation workflow needs a 16:9 base. Direct vector scenes can use a different canvas. Change composition, pose, props and panel count to fit the question. Keep Near recognizable across scenes. Show the result and label ambiguous transfers with what moves or changes.

Select a style separately from Concept, Article, Codebase, Workflow or Code. Use the user's exact choice first. For automatic selection follow [the selection table](../SKILL.md). Reserve label space and connector routes before drawing. Keep identifiers accurate and leave decorative lettering out of the base.

- **One-Idea Visual Metaphors**. Use a warm sheet with generous margins, black ink and restrained blue and orange. Show one change directly or through a familiar action. Leave about a third of the page open.
- **Technical Zine Panels**. Group a few steps in reading order. Handwrite short callouts in compact speech bubbles. Use orange for requests, blue for responses or feedback. Pair colors with words or arrows. Use [the soup comic](../assets/api.svg) as a two-moment example.
- **Structural Visual Logic**. Use white space and black ink. Align related parts, split branches physically, label directions and reserve space around joins. Keep meaning legible without color.

## Vector workflow

Use [wave](../assets/pose-wave.svg), [order](../assets/pose-order.svg), [serve](../assets/pose-serve.svg) or [pull](../assets/pose-pull.svg) as starting poses. The SVGs have blank face openings. Adjust the matching hand, elbow and object as a unit. Each plate in assets/plates matches the corresponding base PNG in examples. Re-export a modified plate at 2048 × 1152 before annotating it.

For procedural SVGs import `rest`, `signature`, `near` and `doc` from [near.mjs](../scripts/render/near.mjs). Use `rest()` for the approved neutral figure or `signature()` for the optional mark on a 1280 × 740 page. Call `near("pull","focused")` for a complete group or pass null as the second argument for a blank face. Group coordinates are relative to the head. Translate the group into the frame and keep its boots roughly 180 units below the head center. Use only trusted local artwork with the construction helpers. The [API scene source](../scripts/render/api.mjs) demonstrates grips and editable pen lettering. The annotation tool uses a PNG base and editable SVG overlays. It does not rasterize arbitrary SVG input.

If a new image tool is unavailable, construct a subject-specific SVG with the helpers above. Draw the relevant objects and show the outcome. If using a figure, choose the pose and show contact only when the action requires it. Use a trusted local export tool only when permitted and available. If PNG export is unavailable, deliver the original SVG and describe the unverified output. Do not relabel a stock example as a new scene.

## Prompt for a fresh drawing with a participant or guide

> Original Minimal Editorial ink drawing of Near on [canvas suited to the subject]. Use the supplied character reference. Keep the swept black hood, offset white face, crescent collar, white N emblem, broad rounded limbs, white mittens and grounded boots. Separate the arm, hand and any prop over the torso with a white knock-out rim. Show [action, comparison or relationship] with [visible result or contrast]. Use [chosen style and its visual traits]. Keep [label areas and arrow routes] empty. Use [expression or blank opening]. Omit text and connectors for the editable overlay.

Check every automatic save location first. Never send private source files or technical identifiers to an image generator. If the destination falls outside the approved workspace, use a local vector scene or approved art. Identify reused illustrations. Report missing renders.

## Worked scenes

See the [button](../examples/lessons/button.svg) for physical contact and the [zipper](../examples/lessons/zipper.svg) for a cutaway. Compare the [bicycle overview](../examples/lessons/bike-1.svg), [mechanism](../examples/lessons/bike-2.svg) and [gear comparison](../examples/lessons/bike-3.svg). The [routing example](../examples/lessons/route-1.svg) shows why each server qualifies or fails before introducing [round robin](../examples/lessons/route-2.svg). Choose the sequence that fits the question.

## Caption check

List each visible role and action after drawing. Derive the caption from that list, then compare it against the finished image. Remove references to absent props and flag important details that a simplified drawing leaves out. In the soup comic the diner is the app, Near plays the API and the kitchen is the server. The ticket represents a request and the bowl represents the response. The example uses a fictional endpoint. An API defines an interface and need not be a separate process.

