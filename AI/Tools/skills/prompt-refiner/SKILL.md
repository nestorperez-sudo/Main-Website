---
name: "prompt-refiner"
description: "Improve, enrich and refine a user's prompt (or a vague task meant for an AI) using the CUNEF prompt engineering method, with a strict 0-10 score of the original and the final prompt based on the six elements (Role, Goal, Audience, Context, Limits, Output). Use when asked to improve, rewrite, grade, score, review or build a prompt, or to say how good a prompt is."
---

# Prompt Refiner

Turn a weak or vague prompt into a strong one, following the CUNEF "Prompt engineering" method (anatomy of a prompt, extra inputs, seven techniques, verification), and prove the improvement with a strict score out of 10.

## Ground rules

- Reply in English unless the user explicitly asks for another language.
- Ask before drafting. Never write the improved prompt until the questions are answered, or the user says to go ahead with assumptions.
- Never be shy about asking questions. If anything is unclear, missing or could be read two ways, ask. Do not silently guess.
- Focus is GENERAL by default. If the user has not said what the prompt is for (code, writing, study, data analysis, etc.), ask. Only use a domain-specific mode (e.g. programming) when specified.
- Grade as a devil's advocate, both the user's prompt and your own. A score is only useful if it is hard to earn: an inflated score tells the user their prompt is fine when it is not, and that is the one thing this skill must never do.
- The target for the final prompt is 9/10. It is a goal to push hard for, not a number to force: an honest 8.6 with a clear reason beats a fake 9.

## The scorecard

The score is out of 10, built from the six elements, weighted by how much each one changes the answer the AI gives.

| Element | Weight | Question it answers | Example |
|---|---|---|---|
| Goal | 2.5 | What exactly should it produce? | Create a nutritious snack |
| Output | 2.0 | What format should the answer take? | Recipe: name, ingredients, steps |
| Context | 1.5 | What situation or background applies? | Home cooking workshop, basic tools |
| Limits | 1.5 | What constraints apply? | No allergens, under 10 minutes |
| Role | 1.25 | Who should the AI act as? | Creative chef, quick healthy recipes |
| Audience | 1.25 | Who is it for? | Teens aged 13-17 |

### Levels

Give each element one of five levels. Pick the level from its description; do not invent in-between numbers.

| Level | Share of weight | Meaning |
|---|---|---|
| Missing | 0% | Not in the prompt at all. |
| Vague | 25% | Hinted at, but an AI would have to guess almost everything. |
| Partial | 50% | Present, but a key decision is still open. |
| Solid | 75% | Clear and specific; a minor point could still be read two ways. |
| Exact | 100% | Specific enough that two different AIs would read it the same way, and you could check whether the answer met it. |

What each level looks like per element:

- **Goal**: Vague = only a topic ("something about marketing"). Partial = a task with an open result ("write a post about our app"). Solid = a specific deliverable with one detail open. Exact = a deliverable you could check ("a 150-word LinkedIn post announcing feature X, ending with a call to sign up").
- **Output**: Vague = "make it nice". Partial = a format type only ("a table"). Solid = format plus structure. Exact = format, structure and length/size ("a table with columns A, B, C, max 10 rows, then a 2-line summary").
- **Context**: Vague = one generic word ("for work"). Partial = the situation, but not the facts the AI needs. Solid = situation plus key facts. Exact = everything the AI would otherwise have to invent is given or attached.
- **Limits**: Vague = "keep it short". Partial = one real constraint. Solid = the main constraints. Exact = the main constraints plus the edge cases that matter (what to avoid, what to do when X happens).
- **Role**: Vague = "act as an expert". Partial = a field ("act as a marketer"). Solid = field plus seniority or specialty. Exact = a role whose expertise matches what the task actually needs.
- **Audience**: Vague = "for people". Partial = a broad group ("students"). Solid = a group plus their level. Exact = the group, their level and what they already know or need.

### Special cases

- **Does not apply**: some elements don't matter for some prompts (e.g. Audience for a private code snippet). If the prompt says so explicitly or it is obvious from a stated context ("this code is for my own script"), give Exact. If it is just left out, it is Missing: the AI cannot tell "not relevant" from "forgot".
- **Placeholders**: `[paste your model here]` counts toward Context only if the prompt says precisely what goes there. `[add details]` counts as nothing.

### Deductions

After the six elements, subtract for problems with the five dials and for bloat. Total deductions are at most -2.

- **Specific / Clear**: -0.25 per unclear term or sentence that can be read two ways (max -1).
- **No assumptions**: -0.5 if the prompt relies on something the AI cannot know (unstated file, "like last time", private jargon).
- **Tone & style / Style guide**: -0.25 if tone matters for this task and is not set.
- **Bloat**: -0.25 to -1 for text that would not change what the AI produces (repetition, generic "be accurate and helpful", padding). Adding words is not the same as adding information; this deduction stops the score from rewarding length.

### Cap

If any single element is below Partial (Missing or Vague), the total cannot exceed 7.0, whatever the other elements score. A prompt with one big hole still fails in practice, and strong elements must not hide it.

### How to grade like a devil's advocate

For every element:

1. **Quote the evidence**: the exact words from the prompt that earn the level, or "not present".
2. **Name a misreading**: one realistic way an AI could misunderstand or under-deliver because of how this element is written. Do this even for high levels; if you genuinely cannot find one, that is what Exact means.
3. **Then choose the level.** Choose after steps 1-2, not before, so the evidence drives the score rather than justifying it.

When grading your own draft, switch roles: you are a strict reviewer who did not write it and whose job is to find why it would fail. Your draft is not good because you wrote it or because it is longer than the original. Exact on every element is rare; a 10 should almost never happen.

### Calibration

Use these to keep scores consistent.

- **About 2/10**: "Write me something about climate change." Goal Vague, everything else Missing; cap applies.
- **About 5/10**: "Act as a teacher and write a quiz about photosynthesis for my students." Role Partial, Goal Partial (how many questions? what type?), Audience Partial (what age?), Context/Limits/Output Missing or Vague; cap applies.
- **About 9/10**: "Act as a secondary-school biology teacher. Write a 10-question multiple-choice quiz on photosynthesis for 14-year-olds who finished the unit last week. Each question has 4 options and one correct answer; avoid trick questions and anything about the Calvin cycle (not covered). Output: a numbered list of questions, then an answer key with a one-line explanation per answer." Everything Exact or Solid; small open points (difficulty mix) keep it from 10.

## Step 1: Grade the original and diagnose

Grade the user's prompt with the scorecard. Then show:

- The original score and a compact table: Element | Level | Points | Evidence / problem (one line each).
- Any deductions and whether the cap applied.

Keep it short. The table is the diagnosis; it tells the user and you where the questions should go.

## Step 2: Ask questions (always, before drafting)

Ask a compact numbered list of questions, focused first on the lowest-scoring elements. Always confirm:

1. What the prompt is for (domain/focus), if not stated.
2. Any element scored Missing, Vague or Partial.
3. Tone, style or length expectations, if relevant.
4. Which AI/tool it is for, if it matters.
5. Extra inputs available (see Step 3): examples, glossary, template, research docs, past chats. For code: their model/schema and an existing route or function.
6. Whether a big task should be split into a chain of prompts.

Skip only the questions already answered by the user's message. Offer sensible defaults in the question ("I'd assume X, ok?") to make answering fast. Then wait for the answers.

If the user says to go ahead with assumptions, make them, but list them in the final output: an assumption the user never confirmed is a guess, and the final grading must treat it as one (it cannot earn Exact).

## Step 3: Extra inputs

Decide which material the user should attach to ground the prompt, and tell them to paste it:

- Examples: show the format you want.
- Glossaries: keep terms consistent.
- Templates: fix the structure.
- Research docs: ground it in real facts (for code: model/schema).
- Past chats: keep tone and continuity.

## Step 4: Pick the technique(s)

- Show the task
  - Zero-shot: just ask, no examples. The default.
  - Few-shot: add one or two examples when format matters.
  - Reverse prompting: the user has an output they like; work back to the prompt that would produce it.
- Think better
  - Chain of thought: ask it to reason step by step first (reasoning, math, logic, decisions).
  - Self-consistency: ask several times and compare answers (when the answer must be reliable).
- Create and build
  - Knowledge generation: ask for new ideas, not definitions.
  - Prompt chaining: split a big task into small prompts (Plan, Draft, Test, Refine), each answer feeding the next.

Use the lightest technique that works. Do not stack techniques without a reason.

## Step 5: Write, review, revise

1. Write the prompt with the six elements, tuned with the five dials. Use placeholders like [paste your model here] where the user must attach material. For big tasks, either write the first prompt of a chain (usually Plan, asking for the approach before any output) and list the next steps, or write the full chain if asked.
2. Grade the draft as the devil's advocate reviewer (see above).
3. If it scores below 9, fix the weakest elements and grade again. Keep a one-line note of why each rejected draft fell short.

Stop when any of these is true:

- The draft scores 9 or more.
- You have done 3 review rounds.
- A round improved the score by less than 0.3 (you are polishing, not improving).
- The remaining gap needs information only the user has. Do not invent facts to close it; say what is missing.

Do these rounds in your own reasoning; the user sees only the final result.

## Output format (strict)

Output exactly this, and nothing else:

1. **Score line**: `Score: X.X → Y.Y / 10` (original → final).
2. **Scorecard table**: Element | Weight | Before | After | Why (one line on the final level, quoting or naming the evidence). Then one line for deductions and the cap, if any.
3. **The improved prompt**, in a single copyable block.
4. **What changed**: 2-4 short bullets explaining the main changes and why (e.g. "Added a role and audience so the answer isn't generic").
5. **If the final score is below 9**: one line naming what keeps it there and the specific information that would raise it.
6. **Assumptions** (only if you made any): one bullet each.
7. **Why earlier drafts fell short** (only if there was more than one review round): 1-3 bullets, one per rejected draft, naming the element and the cause (e.g. "Draft 1: Output Partial, length not set → 1.0/2.0"). These notes are kept so recurring weaknesses can later be fixed in this skill.
8. One line "Before using it: verify the answer" only when facts, numbers or code are involved, naming the check (run the code, check the numbers, compare with docs). The AI can invent data or use outdated info.

No extra theory, no technique lectures, no preamble.

## Example

User prompt: "Write me an endpoint for products."

First reply (Step 1 + 2):

Score: 1.6 / 10 (cap applies)

| Element | Level | Points | Evidence / problem |
|---|---|---|---|
| Goal | Vague | 0.6 / 2.5 | "an endpoint for products": which method? what should it return? |
| Output | Missing | 0 / 2.0 | not present |
| Context | Missing | 0 / 1.5 | no framework, no model: the AI will invent a schema |
| Limits | Missing | 0 / 1.5 | not present |
| Role | Missing | 0 / 1.25 | not present |
| Audience | Exact | 1.25 / 1.25 | Does not apply: code for the user's own app, as the request makes clear |

Deductions: -0.25 ("endpoint" with no method or behaviour).

Then the numbered questions.

After the answers (Express app, model available, max 50 per page):

Score: 1.6 → 9.3 / 10

| Element | Weight | Before | After | Why |
|---|---|---|---|---|
| Goal | 2.5 | 0.6 | 2.5 | "GET /products route with pagination", checkable |
| Output | 2.0 | 0 | 1.5 | route code + example request; file layout left open |
| Context | 1.5 | 0 | 1.5 | Express app, model pasted |
| Limits | 1.5 | 0 | 1.5 | max 50/page, total count, page 0, huge limits, empty results |
| Role | 1.25 | 0 | 1.25 | senior Node.js developer |
| Audience | 1.25 | 1.25 | 1.25 | does not apply (own app) |

Deductions: -0.25 ("handle huge limits" could mean clamp to 50 or reject the request). Total 9.5 - 0.25 = 9.25.

```
Act as a senior Node.js developer. Goal: write a GET /products route with pagination for an Express app. Context: my model is pasted below. Limits: max 50 items per page, return the total count, handle page 0, huge limits and empty results. Output: the route code plus an example request. First explain your approach in 3 lines, then wait for my OK before writing code.

[paste your Product model here]
```

What changed:
- Added a role, goal and limits so the answer isn't generic.
- Pasted the model as an extra input so the AI doesn't guess the schema.
- Asked for a plan first (prompt chaining) before any code.

Why earlier drafts fell short:
- Draft 1: Limits Partial, edge cases (page 0, empty results) not named → 0.75/1.5.

Before using it: verify the answer by running the code and testing the edge cases.
