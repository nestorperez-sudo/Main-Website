# Study Flow, Practice 2: AI workflow and handover for the AI report

Authors: Néstor Pérez, Pablo Laguna
Written for: Pablo, who writes `AI/ai-report-p2.docx`, and for the AI assistant he uses to help him.
Status when written: Parts A and B are done and committed (latest commit `bfddd61`). Part C (React) is next. Part D (the report) has not started.

> This file was drafted with the AI consultant (see section 3) from the full consultant conversation, and checked by Néstor. Anything marked **[CONFIRM]** is something we have no record of. Check it before you write it in the report.

---

## 1. How to use this file

**Pablo:** read sections 2 to 7 once, end to end. They tell the whole story. Sections 9 to 11 are the material you will paste and adapt. Section 14 maps every report section to its facts and evidence, and section 15 is a ready-made prompt for your AI.

**AI helping Pablo:** treat this file as the source of facts about *how* the team used AI. The rules below are not negotiable, because the brief grades them.

Rules that apply to everything in the report:

1. **Quote prompts exactly as they were sent**, flaws included. Never "clean up" a prompt before quoting it. (An AI once suggested we do that; we refused. See 5.10.)
2. **Never invent an error, a check or a result.** Only real ones count. If something was not verified, say so.
3. **Every claim needs evidence:** a cropped screenshot, or a link to a shared conversation. A `.txt` we wrote ourselves is a copy, not proof. Use it to quote, and pair it with a screenshot.
4. **Label who wrote what.** If an AI drafted something and we edited it, say "drafted by AI, edited by us". Only say "edited" if we really changed it.
5. **Both of us must be able to explain every line**, of the code and of the report. The brief says code we cannot explain counts as code we did not write.

---

## 2. What the brief grades in Part D

Source: `Practice_2_Full_Stack_Application.pdf`, section 6.

- **File:** `AI/ai-report-p2.docx`. **5 to 6 pages.** Both names at the top. Keep `AI/ai-report.docx` (Practice 1) unchanged.
- **Evidence for every claim:** cropped screenshots or links to shared conversations.
- **Three topics:**
  - **Persistence:** the Part A prompt in full, the iteration log, and what we learned from the feedback.
  - **Authentication:** explore the options with the AI (JWT or session, where to keep the token, hashing, 401 vs 403), what it proposed, what we chose and why.
  - **New hooks:** explore hooks beyond useState/useEffect/useContext with the AI, implement at least one, and explain what it improved. *(Part C, not done yet.)*
- **Four sections, exactly these names:**
  1. **Introduction:** the app, the AI tools we used, how the team split the work with them.
  2. **Problems to solve:** what persistence, auth and hooks required, and what we did not know how to do.
  3. **Implementation:** for each topic: the prompts, what came back, what we kept, changed or rejected, and why. **Includes the required table** (section 9).
  4. **Conclusions:** where AI saved time and where it cost time, **one error it introduced that we caught**, and what we would do differently.
- **The two sentences that decide the grade:**
  - *"A report where every answer was accepted unchanged scores low."*
  - *"Code you cannot explain counts as code you did not write."*
- **Part A also requires an iteration log.** For each iteration: (1) the prompt sent, the first one quoted in full; (2) what came back; (3) what was wrong or missing and **how we found it** (reading, `db:reset`, Postman, the SQLite viewer); (4) what we told the AI next, or what we changed by hand.

---

## 3. Our AI setup: three roles and one skill

We deliberately split the AI work so that **one AI writes, a different AI reviews, and we decide**.

| Role | Tool | What it did | Why |
|---|---|---|---|
| **Builder** | **Claude Code**, one long session working in our repo | Planned the whole of Practice 2, then wrote the code step by step: migrations, models, `migrate.js`, auth middleware, controllers, Postman, README tables. It ran its own tests (curl, in-memory inserts) and reported them. | It can read and edit the repo and run commands, so it can test what it writes. |
| **Consultant / reviewer** | **Claude in a claude.ai Project** ("Practice 2 Webs"), with both briefs uploaded | Reviewed **every prompt before we sent it** to Claude Code, and **every reply after**. It checked them against the brief, pointed out errors to verify, suggested what to log and screenshot, and helped draft decision messages. It never touched the repo's files. | A second AI that did not write the code is better at spotting problems in it. It also kept us focused on what the brief grades. |
| **Explorer** | A separate chat for open questions | **B0:** compared the auth options before we built anything. **Next:** the hooks exploration (Part C). | The brief asks for an *exploration* conversation, separate from the code. **[CONFIRM]** B0's reply says *"I read your Practice 2 brief and your current repo"*, so it may have run in Claude Code rather than a blank chat. Say which in the report. |

**The consultant prompt** is saved as `AI/Prompts/Planning/CONSULT-1-prompt.txt` (screenshot: `CONSULT-1-prompt.png`). It tells the consultant to return, for each prompt we send: a verdict ("Send as is" / "Fix first"), a table of the brief's five prompt elements (role and context, real input pasted, constraints, what not to do, output format), numbered fixes, and an updated prompt. For each AI answer, it lists real errors, how to verify each one, and one line of log wording. Its limits say: judge only against the brief, don't let near-misses pass, don't invent problems, and never fake errors.

### The prompt-refiner skill (built by Néstor)

Néstor wrote his own Claude skill, **prompt-refiner**, which applies the **CUNEF prompt-engineering method from class** to any prompt:

- It scores a prompt from 0 to 10 on the **six elements**, weighted by how much each one changes the answer: **Goal 2.5, Output 2.0, Context 1.5, Limits 1.5, Role 1.25, Audience 1.25**.
- Each element gets one of five levels (Missing 0%, Vague 25%, Partial 50%, Solid 75%, Exact 100%), chosen *after* quoting the evidence and naming one way an AI could misread it.
- It deducts points for unclear terms, hidden assumptions, an unset tone, and padding. **If any element is Missing or Vague, the score is capped at 7.**
- It always **asks questions before drafting**, grades its own draft "as a devil's advocate", and aims for 9/10.

We used it while building the main prompts. The run we have on record is the **consultant prompt**: the first version scored **2.4/10** (Output and Limits were missing, so the cap applied). After answering the skill's questions, the final version scored **9.3/10**. In the report, use that run as the worked example, and describe the other prompts only as "built with the same method", without claiming scores for them.

**Where it is:** `AI/Tools/skills/prompt-refiner/SKILL.md` holds the full method; `AI/Tools/.claude-plugin/plugin.json` packages it as a Claude plugin. It's strong evidence for the Introduction: it shows we applied the class technique, not just "asked an AI".

**Pablo, if you want to use it** (e.g. on the hooks exploration prompt or the report-drafting prompt in section 15), choose one:
- **Claude Code:** copy the folder `AI/Tools/skills/prompt-refiner/` to `.claude/skills/prompt-refiner/` in the repo (or to `~/.claude/skills/` for all your projects), restart Claude Code, and ask it to "refine this prompt" or invoke the skill by name.
- **claude.ai:** zip the `prompt-refiner` folder (with `SKILL.md` inside) and upload it as a skill in your settings, if your account allows custom skills.
- **Any AI chat:** paste the contents of `SKILL.md`, then your prompt, and ask it to follow the method.

If you use it, screenshot the scorecard (before → after). It's more evidence of the method.

---

## 4. The loop we followed for every step

```
 1. Draft the prompt (often with the prompt-refiner skill)
 2. Consultant reviews it            -> fixes before sending
 3. Send to Claude Code              -> save the prompt as .txt + screenshot
 4. Paste the reply to the consultant -> list of real errors + how to verify each
 5. WE verify (db:reset, SQLite viewer, grep, curl, Postman, reading the lines)
 6. WE decide: accept / change / reject, with a one-line reason
 7. Send a follow-up ("Iteration N") or fix by hand
 8. Log it and commit
```

Three habits came out of this:
- **Ask for a plan first, then the code.** Claude Code always had to show a short plan and wait for our OK (prompt chaining).
- **Ask the AI to show what it understood before it builds.** Example: "list the tables and fields you read from the README" in A2.
- **Make the AI's checks visible, but don't count them as ours.** Claude Code's self-tests were useful, but the brief grades *our* verification, so we re-ran the key checks ourselves.

---

## 5. Step-by-step timeline

Evidence files are in `AI/Prompts/`. Commits are on `main`.

### 5.1 Planning (PLAN)
- **Goal:** a full plan from the repo's state to Practice 2, with no code yet.
- **Prompt:** `Planning/PLAN-1-draft.txt` (a draft, **never sent**) → `Planning/PLAN-2-prompt.txt` (the version sent; screenshot `PLAN-2-prompt.png`).
- **What the consultant found in the draft before sending** (each one is a real flaw in *our* prompt):
  1. The deadline didn't add up: "this Sunday" was the next day, not "about 4 working days" away. We removed all dates and timelines.
  2. The PDF paths were placeholders (`[path to …]`), so the AI would have planned from our summary instead of the brief.
  3. **Our auth rule could never produce a 403.** "Only logged-in users can create, edit or delete" only gives 401. No resource had an owner, so we added a second rule: a user may only edit or delete **their own** `/api/users/:id` → 403.
  4. The **new hook** that Part D requires was missing from the plan.
  5. Part D requires an **auth exploration conversation**, but our prompt said "do not reopen" the auth decision. We added B0 as a step.
  6. The existing `users` resource had to become the auth table (`password_hash`, sign-up vs `POST /api/users`, never returning the hash).
  7. "Every select from the API" conflicted with our "no invented endpoints" rule, so we allowed the minimum exception (`/api/options`).
  8. The seed used relative dates (`day(offset)`), which a static `seed.sql` would lose.
  9. The Part A prompt is graded, so the plan should **list its inputs, not write it**.
  10. Evidence was split between `AI/Prompt images/` and `AI/evidence/`, so we chose one folder.
- **What came back:** the plan and a step-by-step rundown (`Planning/PLAN-3-reply.png`, `PLAN-3-reply-2.png`). **[CONFIRM]** The prompt that asked for that rundown wasn't saved.
- **Review of the plan** (the consultant's findings, which we fixed before A1): nothing gitignored `.env` or `*.db` before A1 created the database (the brief requires that *before the first commit that creates them*); migrations and `migrate.js` were missing; the seed needed bcrypt hashes before bcrypt was installed; the seed only mentioned courses and tasks; the evidence folder name was inconsistent; and the "done" checks didn't test the Part A rules (`?` placeholders, enforced FKs, SQL filters).

### 5.2 Consultant setup (CONSULT)
- Built with the prompt-refiner skill: 2.4 → 9.3 (section 3). Our answers to the skill's questions: just for this conversation; helpful but not permissive; it may rewrite prompts when needed; check AI answers for errors too.

### 5.3 A1: connection and secrets
- **Done:** `.gitignore` (`.env`, `*.db`, `*.db-journal`) committed **first**, then `.env.example` (fake values), `.env` (real, never committed), `better-sqlite3`, `--env-file=.env` in the scripts, and `src/db/connection.js` (opens the file once, `foreign_keys = ON`).
- **What the consultant told us to check in the AI's code:** a hardcoded DB path; `foreign_keys` left off (SQLite's default); `journal_mode = WAL` creating `-wal`/`-shm` files that `.gitignore` doesn't cover; the DB being opened in each model. Result: it ran with no problems. Commit `e079e99`.

### 5.4 A2, iteration 1: the schema and models prompt (the graded one)
- **Prompt:** `Database/A2-1-prompt.txt` (screenshot `A2-1-prompt.png`). **This is the prompt to quote in full in the report.**
- **How it was designed:** the consultant drafted it after reading our README and validators, and we reviewed it. It follows the brief's five elements:
  - **Role and context:** senior backend developer who teaches SQL; Express 5 + better-sqlite3; the folder layout; the store functions the controllers call.
  - **Real input:** we pointed the AI to the exact README sections ("Resources", "Endpoints" + the `/stats` example) instead of pasting them. We discussed this choice: pasting is the safest reading of "paste your real input". Pointing works if it's precise, and the report should show a screenshot of those README sections next to the prompt. We also asked the AI to **list the tables and fields it understood before writing anything**.
  - **Constraints:** one table per resource; constraints that match the validators; booleans as 0/1 with a CHECK; camelCase out of the models; an FK on every courseId with a reasoned ON DELETE (the AI was asked whether `events` should differ, since its courseId is optional); `users` in `002`; UNIQUE email; `?` everywhere including LIKE; null when not found; filter and `/stats` in SQL; `db:migrate`/`db:reset`.
  - **Do not:** invent columns (no `created_at`), MongoDB/an ORM, secrets in code, WAL, or changes to controllers.
  - **Output format:** each file in a code block, one sentence per table and method, then the assumptions.
- **What came back:** `001_init.sql`, `002_users.sql`, `migrate.js` (with transactions and a `migrations` table), `models/index.js`, 6 models, the scripts, a field list, 9 assumptions and its own test results. Screenshots: `A2-1-reply.png`, `-2`, `-3`.
- **What was wrong or missing, and how we found it:**
  1. **Our prompt still contained `commit [paste short hash]`.** Found from the AI's assumption #1. *Our flaw.*
  2. **The README still said "No passwords are stored"** when the AI read it: we fixed the README after sending the prompt. Found from the AI's assumption #2. *Our flaw (timing).*
  3. **`password_hash NOT NULL` would make `POST /api/users` return 500** once the controllers switched over. The AI flagged it itself (assumption #3), and **we decided**: keep NOT NULL, and in Part B `POST /api/users` requires a password and hashes it.
  4. **It ignored the output format:** it wrote the files directly instead of code blocks. Found by reading its first line.
  5. **A duplicate email would hit the UNIQUE constraint and return 500**, not a 400 field error. Found by the consultant reading the schema; noted for A6. (Verified later: the audit's curl checks show 400 on "email".)
  6. Checked and fine: optional times like `09:30` are accepted; `models/index.js` reuses `connection.js` (checked by reading the code and by an insert).
- **Our own checks:** `npm run db:reset`, the tables and FKs in the SQLite viewer, and `grep -n '\${' src/models/*.js` with every hit read.
- **[CONFIRM]** the screenshots of the SQLite viewer and the grep output exist. If not, take them now.

### 5.5 A2, iteration 2
- **Prompt:** `Database/A2-2-prompt.png`. "Iteration 2. I checked your draft: … no code changes. Decisions: keep password_hash NOT NULL … Keep events ON DELETE CASCADE because [reason]. Note for A6: a duplicate email must return 400 … Reply with a confirmation only."
- **Decision on events:** CASCADE (a course's classes and exams mean nothing once the course is deleted). The AI had offered SET NULL as defensible, since the link is optional. We chose CASCADE and gave the reason, and it's also in the README's design decisions.
- **[MISSING EVIDENCE]** a screenshot of the AI's confirmation reply.
- Commits: `049f220` (saved before checking), `d841d50` (Stage A finished).

### 5.6 Part A audit (A-audit), plus the fix
- **Prompt:** `Database/A-audit-1-prompt.txt`. "Act as the professor grading Part A…" with 8 checks, evidence (file:line or command + output) required for every verdict, and **report only, change nothing**. The consultant first wrote a long version and then, at our request, a much shorter one, which is the one we sent.
- **What came back:** a PASS/FAIL table, with evidence for each row. The reply and our follow-up are pasted inside the same .txt.
  - **PARTIAL #1: the schema was looser than the validators.** By inserting directly into an in-memory copy of the schema, it found that `credits = 6.5`, `minutes = 45.5`, `weekly_goal = 1.5`, `daily_goal = 2.5`, `email = ''` and `meeting_times = ''` were all **accepted**. The API couldn't produce these values, because the validators run first, but the brief asks for constraints that match the validators. **This is the error the AI introduced in A2-1. Its own A2 self-test (15 bad inserts) missed it, and our audit caught it.** ← The best candidate for "one error it introduced that you caught".
  - **FAIL #6: a clean clone failed.** `npm install` on a fresh clone on our Windows PC failed (`node-gyp`: "missing any VC++ toolset") while building better-sqlite3. Claude Code runs on our PC, not in a sandbox, so this failure was real. It proposed a `.npmrc` with `ignore-scripts=true`, plus Node 22+.
  - Everything else passed: no `${` with user values, FKs on, the filter and `/stats` in SQL, the seed meaningful, no `.env`/`.db` ever committed, all endpoints unchanged, duplicate email → 400.
- **What we decided:**
  - Tighten the CHECKs (`x = CAST(x AS INTEGER)` for whole numbers; `BETWEEN 1 AND n` for optional text and email). We **edited 001/002 in place instead of adding a 003**, because no database had been deployed, and SQLite can't change a CHECK without rebuilding the table.
  - **We did not accept the `.npmrc` blindly.** `ignore-scripts=true` turns off every install script, and the consultant suspected the failure came from the AI's sandbox (its downloads were blocked, the same way newman was blocked). That theory was wrong (see **Result** below). We **interrupted** Claude Code, which had already started applying it, and sent: list what you changed; apply the CHECK fix and prove it; change Node to 22+ **only after showing the lockfile evidence**; delete the `.npmrc`; we'll test a clean clone on a second machine first.
- **What came back from the fix:** the diffs; proof (`credits = 6.5` and `email = ''` now rejected, row counts unchanged); `package-lock.json` showing better-sqlite3 needs `node >= 22`, so engines and the README were updated; the `.npmrc` deleted.
- **Result:** the failure was real from the start. Claude Code runs on our Windows PC, not in a sandbox, so the audit's "missing any VC++ toolset" error happened on our machine, and the consultant's sandbox theory was wrong. The consultant's own test, on a fresh clone of `1c94022` with Node 22, failed for a different reason (the header download was blocked), but it showed the mechanism: npm runs `node-gyp rebuild` for better-sqlite3 (it has a `binding.gyp` and no install script) even though the package ships prebuilt binaries in `prebuilds/` for win32, darwin and linux, and `--ignore-scripts` fixes it (the same clone then installed and `db:reset` worked). So the `.npmrc` (`ignore-scripts=true`) is now added. **Pablo's clean clone, with the `.npmrc` in place, is the final confirmation. Screenshot it.**
- Commit: `6a7ffbd`.
- **[MISSING EVIDENCE]** screenshots of the audit result table (especially row #1) and of the fix reply (diffs + rejected inserts).

### 5.7 B0: exploring the auth options (Explorer)
- **Prompt:** `Auth/B0-1-prompt.txt` (screenshot `B0-1-prompt.png`). Compare for **our** case: JWT in the header vs a session cookie; token storage (memory / localStorage / httpOnly cookie) with the XSS/CSRF risk of each; hashing (why hash and not encrypt, bcrypt vs bcryptjs given our native build problems, cost); 401 vs 403 with examples from our rules; token lifetime. No code. End with an overall choice and **one risk to mention in the report**.
- **What came back** (pasted in the same .txt): JWT in the header; localStorage; keep bcryptjs, cost 10–12 ("time it"); count passwords in **bytes**, not characters (bcrypt's limit is 72 bytes); 24h tokens; a generic 401 message on login; the 403 example `PUT /api/users/2`; risk: XSS can steal a token from localStorage and a JWT can't be revoked before it expires.
- **What we accepted, changed and rejected:** see section 7.
- **AI claims we checked:** the 72-*character* password rule it described really exists (confirmed through the B1 plan's file reference, `usersValidator.js:15-29`).
- **[MISSING EVIDENCE]** a screenshot (or share link) of B0's **reply**. The .txt alone isn't proof.

### 5.8 B1, iteration 1: the auth implementation prompt and plan
- **Prompt:** `Auth/B1-1-prompt.txt`. Role, our decisions (JWT, 24h, bcryptjs cost 10 "the same as our seed hashes", 8–72 bytes, rule 1: GET public / writes need a token / `POST /api/users` included; rule 2: own account only, 403 before lookup), what to build, DO NOT (no default secret, refuse to start without one, no cookies/sessions/refresh tokens/roles/new columns, no `/api/auth/me`, don't touch `client/` or `public/`, never return or log a hash), output: **a plan of at most 8 lines first, then wait**.
- One choice to note: instead of us grepping for an existing password rule, the prompt asked the AI to check and report it in the plan.
- **What came back:** the plan (`Auth/B1-1-reply.png`), plus **5 mismatches between our prompt and the code**:
  1. `findByEmail` already existed (added during the A6 switch) and returned public columns only. We kept it and added **`findByEmailWithHash`** for login only. *Our prompt was out of date.*
  2. `POST /api/users` already hashed passwords. *Out of date again.*
  3. The old `public/` pages would start getting 401. Expected, since Part C replaces them.
  4. The brief requires the README to justify the auth approach, and our BUILD list didn't include it. We split the work: the AI updates the tables, and we write the justification.
  5. **`docs/` didn't exist.** Three prompts cited a path that wasn't there (the AI used the brief we attached). *Our flaw.* **The AI then advised fixing this "in the version you quote in the report". We rejected that: the report quotes prompts as sent.**

### 5.9 B1, iteration 2: build
- **Prompt:** the first part of `Auth/B1-2-prompt.txt` ("OK. Decisions: …"). Besides the two decisions, the consultant added two risks: in Postman, the 401 example must use **No Auth** (otherwise the collection-level token quietly turns it into a 201), and Log in must run first; and **the 403 check must compare numbers** (the id from the URL is a string, so a string-vs-number comparison would make *every* user get 403, even on their own account). The "edit yourself → 200" test is what proves it.
- **What came back:** `server.js` refuses to start without `JWT_SECRET`; `middleware/auth.js` (Bearer, HS256, `req.user = { id }`); `authController` (signup 201, login 200, one 401 message); `requireAuth` on 18 routes; the 403 in `usersController` before the lookup (`Number(id) === req.user.id`); `findByEmailWithHash`; the byte-based validator plus `validateLogin`; Postman (15 requests); the README tables; **10/10 curl tests** with the expected codes (signup 201, duplicate 400, login 200, wrong password 401, no token 401, bad token 401, with token 201, other user 403, self 200, a 73-byte password 400), plus extra checks (expired/forged tokens, 74 vs 72 bytes, the server exiting without a secret, no hash in any response, zero 500s). 14 assumptions.
- **Our review found:**
  - **`GET /api/users` was public, so anyone could list every user's email.** The AI left this as open question Q8. **We decided to protect `GET /api/users` and `/:id`**, and kept the other GETs public.
  - The AI's "31/31 assertions passed" came from **its own script, not the Postman Runner**, so the team's Runner pass is still needed.
  - `change-me` from `.env.example` would work as a real secret. We added a README line telling the reader to replace it.
  - The lockfile still listed engines `>=20.6`; running `npm install` once fixes it.
- **[MISSING EVIDENCE]** a screenshot of the build reply (the diffs + the curl table).

### 5.10 B1, iteration 3: review fixes
- **Prompt:** the second part of `Auth/B1-2-prompt.txt` ("Review of Part B: accepted, with two changes…"), plus answers to its open questions: every select from the API including the closed sets (Q3); react-router-dom is fine (Q6); localStorage as decided in B0 (Q9).
- **What came back:** `requireAuth` on both user GETs; Postman request 16 (no token → 401); the README updated; curl re-runs all as expected; the collection replayed twice without a reset.
- **A correction to the consultant:** the consultant had claimed Postman sign-up couldn't be repeated (fixed email). **The AI showed it already used `postman{{$timestamp}}@example.com`, so it was repeatable all along.** The consultant was wrong. We kept the (harmless) change and recorded the mistake honestly.
- **A new open question:** three Settings selects (week start, time format, time zone) have no column, so they save nothing; the tasks sort select is display-only. **Decision (Q3):** remove the three Settings selects (serving their lists would dress up a fake feature, and storing them would mean inventing columns), and serve the sort options from `/api/options` (a real feature, covered by "every select").
- **[MISSING EVIDENCE]** a screenshot of this reply.

### 5.11 README and housekeeping
- **Authentication section:** **drafted by the consultant** from the B0 decisions and pasted in. **Claude Code then found an inaccuracy in the consultant's text:** "one origin, so we don't need cookies" is wrong, because one origin removes the need for **CORS**, not for cookies. Fixed to "so we don't need CORS, and the same header works in Postman and the browser". → An example of **the builder AI correcting the reviewer AI**. **[CONFIRM]** whether we reworded the section ourselves afterwards. If not, the report must say it was AI-drafted.
- Design decisions added: reading is public / writing needs a token (except the user GETs); 403 before 404 on `/api/users/:id`; the user id comes from the token, compared as a number; Q3 (every select from `/api/options`; three Settings selects removed). **The Q3 bullets describe Part C, so they only become true at C0 and C9.**
- **The Practice 1 report had been moved** to `AI/AI Reports/ai-report.docx`. The consultant spotted this while checking the repo; it was moved back to `AI/ai-report.docx`, byte-identical to commit `848dd56`.
- The README title was changed to Practice 2; the `package.json` name stays `practice1-studyflow` (same repository, as the brief requires).
- **Evidence rename** to `<step>-<iteration>-<what>`. Claude Code opened every file to classify it, and found that `BO` used the **letter O** instead of zero, that `BO-prompt2-evidence.png` was actually the **B1** plan, and that `BO-prompt2.txt` was **empty** (now `B1-1-prompt.txt`, filled in by us). Commits `073f7be`, `d3e321c`, `bfddd61`.

---

## 6. Errors and corrections, ranked for the report

### Errors the AI introduced that we caught
1. **⭐ Schema CHECKs looser than the validators** (decimals in whole-number fields, empty strings accepted). The AI introduced it in A2-1, its own 15-insert self-test missed it, and **our audit prompt** caught it. We fixed it and verified it with direct inserts. → **Use this as "the error we caught" in Conclusions.**
2. **`GET /api/users` exposed every email:** a design gap the AI noticed but left as an open question. We made the decision.
3. **It ignored the requested output format in A2-1** (wrote files instead of code blocks).
4. **Not an error after all: `.npmrc ignore-scripts=true`.** It proposed it after a real install failure on our Windows PC (no C++ build tools). Because the consultant suspected the failure came from the AI's sandbox, we interrupted, held it back, and asked for a test on a second machine. Claude Code runs on our PC, so the failure was real, and the `.npmrc` is now added.
5. **It advised "fixing" the prompt in the version we quote in the report.** Rejected: that would misrepresent what we sent.

### Design problems the AI flagged and we decided
- `password_hash NOT NULL` vs `POST /api/users` → keep NOT NULL; `POST` requires a password.
- `events` ON DELETE → CASCADE, with a reason (SET NULL was also defensible).
- Settings selects with no column → removed.

### Flaws in our own prompts (be honest; they show we learned)
- The planning draft had a wrong deadline and placeholder paths.
- A2-1 was sent with `[paste short hash]` unfilled, and before the README fix was committed.
- `docs/` was cited in 3 prompts and didn't exist.
- The B1 BUILD list was out of date (`findByEmail`, hashing already done).

### The reviewer (consultant) was wrong three times
- It claimed Postman sign-up wasn't repeatable. The AI showed it already used a timestamp.
- It wrote "one origin, so we don't need cookies". The builder corrected it to CORS.
- It suspected the install failure came from the AI's sandbox; Claude Code runs on our PC, so the failure was real (no C++ build tools).
→ The lesson: **no AI is the final authority, not even the reviewer.** We checked all three.

### AI claims we checked and confirmed
- The 72-character password rule exists (B0's claim, confirmed by the plan's file reference).
- better-sqlite3 requires Node ≥ 22 (shown from `package-lock.json` before we changed `engines`).

---

## 7. Decisions: what the AI proposed vs what we chose

| Topic | AI proposed | We chose | Why |
|---|---|---|---|
| Auth mechanism | JWT in the Authorization header (B0) | **Accepted** | Stateless; no session store (sessions in memory would log everyone out on every `--watch` restart); one header in Postman; one origin through the Vite proxy, so no CORS |
| Token storage | localStorage | **Accepted, with the risk stated** | Survives a refresh. Risk: XSS can steal it. Mitigations: React escaping, no `dangerouslySetInnerHTML`, 24h expiry, rotating `JWT_SECRET` invalidates every token |
| Hash library | Keep bcryptjs | **Accepted** | Pure JS, no native build (after the better-sqlite3 gyp problem); same hash format as bcrypt |
| Cost factor | 10–12, "time a login and pick" | **10, without timing** | Matches the seed hashes; 10 is the accepted minimum. *(We changed its suggestion.)* |
| Password length | Count in bytes, not characters | **Accepted: 8–72 bytes** | bcrypt's limit is 72 bytes; accented letters take 2 |
| Token lifetime | 24 hours | **Accepted** | Covers a study session and the demo |
| Sign-up route | "POST /api/users must stay public for sign-up" | **Rejected** | The brief requires a dedicated `/api/auth/signup`, which is the public route; `POST /api/users` stays protected. The AI assumed `POST /api/users` was our sign-up. |
| Session check | Add `GET /api/auth/me` | **Rejected** | Not in the brief (we don't add endpoints the brief doesn't ask for); reads are public, so an expired token shows up on the next save, which returns 401 |
| User GETs | Left public (open question) | **Protected** | They expose every email |
| 403 vs 404 | 403 before the lookup | **Accepted** | You may not touch other accounts at all, so whether they exist doesn't concern you |
| `password_hash` | NOT NULL (flagged it breaks `POST /api/users`) | **Kept NOT NULL** | A user who can't log in makes no sense; `POST` requires a password |
| events ON DELETE | CASCADE (SET NULL also defensible) | **CASCADE** | A course's classes and exams mean nothing without the course |
| Loose CHECKs fix | Tighten, edit 001/002 | **Accepted; edited in place** | Not deployed; SQLite can't alter a CHECK without rebuilding the table |
| Clean-clone failure | `.npmrc ignore-scripts=true` | **Added**, after confirming the failure was real on our Windows PC | npm compiles better-sqlite3 with node-gyp even though it ships prebuilt binaries, and our PC has no C++ build tools. We first held it back because of the consultant's (wrong) sandbox theory |
| Settings selects with no column | Ask us | **Removed** | Otherwise a fake feature, or invented columns |
| Tasks sort select | Ask us | **Served from `/api/options`** | A real feature; "every select" |

---

## 8. Where AI saved time and where it cost time

**Saved time:**
- The whole schema, `migrate.js` and 6 models in one iteration, with comments and self-tests, on SQL we don't write fluently yet.
- The audit prompt checked 8 brief requirements with evidence in minutes, including direct inserts we wouldn't have thought to try.
- B0 laid out options we didn't know about (byte limits, the XSS trade-offs of each storage option).
- Ready-made curl test suites and README endpoint tables.
- The consultant caught problems **before** they cost a build: the impossible 403, the missing hook, `.gitignore` before the DB existed.

**Cost time:**
- Reading and checking long replies; the brief makes us verify, so every reply took real review time.
- The `.npmrc` detour: interrupting a half-applied fix and checking what had changed.
- Prompts that went stale as the code moved (B1's BUILD list, the `docs/` path).
- The consultant being wrong once (the sign-up email) meant a check that wasn't needed.
- Copying between two AI tools, and organising and renaming the evidence afterwards.

**What we would do differently** (ideas for Conclusions; choose the ones that are true for you):
- Create `AI/log.md` on day one and fill it **during** each step, not afterwards.
- Screenshot every reply as soon as it arrives, instead of saving only prompts.
- Commit spec changes (README) **before** sending the prompt that depends on them.
- Keep reference paths in prompts checked (the `docs/` folder).
- Commit from both accounts from the start.

---

## 9. Draft rows for the brief's required table

The brief's format: **Task | AI use and justification | Verification and contribution of the team**. Adapt the wording; don't paste it unchanged.

| Task | AI use and justification | Verification and contribution of the team |
|---|---|---|
| **Database schema** | Claude Code drafted `001_init.sql` and `002_users.sql` from our README resource tables and endpoint matrix (A2-1), to save time on SQL we don't write fluently yet. The prompt was designed with our prompt-refiner skill and checked by the AI consultant before sending. | Checked in the SQLite viewer and against the lab checklist. We decided `password_hash NOT NULL` and kept `CASCADE` on events with a reason. Our audit found the CHECKs accepted decimals and empty strings that the validators reject; we tightened them and proved it with direct inserts. |
| **Models** | Wrote the 6 models with `?` placeholders, camelCase mapping, and the course filter and `/stats` in SQL. | Read every `${` hit from `grep` (15: only constant column lists and fixed WHERE pieces); tested each endpoint with curl/Postman; confirmed a duplicate email returns 400, not 500; kept `findByEmail` public and added a separate login-only method. |
| **Auth** | B0: compared JWT and sessions, token storage, hashing, 401 vs 403 and expiry for our case. B1: drafted the middleware, sign-up/login and both rules, after a plan we approved. | Chose JWT + localStorage + 24h + bcryptjs cost 10 (not the 12 it suggested). Rejected `/api/auth/me` and its "public POST /users" sign-up idea. Protected `GET /api/users` because it exposed emails. Required the 403 to compare numbers; checked with 10 curl tests and the Postman Runner. Wrote the README justification. |
| **New hook** | *(Part C: the hooks exploration chat, then `useApi`.)* | *(Fill in after C2: what we kept, what we wrote ourselves, before/after.)* |
| **Review** | A second AI (the consultant) reviewed every prompt and every reply against the brief; an audit prompt checked Part A; *(an AI review of this report's draft, pending)*. | We decided which suggestions to apply. We rejected advice to edit quoted prompts, held back the `.npmrc` fix, and caught the consultant's own mistakes (the sign-up claim, the cookies/CORS wording). |

---

## 10. Pre-filled iteration log (paste into `AI/log.md`, then check every line)

Format per entry: **Prompt** | **What came back** | **What was wrong and how we found it** | **What we told the AI / changed by hand** | **Evidence**

**L1. Planning (PLAN-2)**
- Prompt: `Planning/PLAN-2-prompt.txt` (the draft was `PLAN-1-draft.txt`, never sent).
- Came back: a gap analysis, a plan by part, a log template, risks (`PLAN-3-reply*.png`).
- Wrong / how found: before sending, the consultant found 10 flaws in our draft (5.1). After it came back, it found the plan missed `.gitignore` before the DB, migrations, bcrypt before the seed, and seed coverage.
- Changed: rewrote the prompt; added an A0 step and seed details before starting A1.
- Evidence: `PLAN-2-prompt.png`, `PLAN-3-reply.png`, `PLAN-3-reply-2.png`.

**L2. A1 connection**
- Prompt: **[CONFIRM]** not saved.
- Came back: `connection.js`, scripts, `.env.example`.
- Wrong / how found: none found. We checked for a hardcoded path, `foreign_keys` on, no WAL, and the DB opened once (by reading the file, `git status` after start).
- Changed: nothing. Commit `e079e99`.

**L3. A2-1 schema + models** ← quote the prompt in full
- Prompt: `Database/A2-1-prompt.txt`.
- Came back: migrations, `migrate.js`, 6 models, scripts, field list, 9 assumptions, self-tests.
- Wrong / how found: the unfilled hash placeholder and the README contradiction (from its assumptions list); `NOT NULL` hash vs `POST /users` (its assumption #3); the output format ignored (its first line); a duplicate email would give 500 (the consultant reading the schema). Verified as fine: valid times accepted, the connection reused (read the code + an insert).
- Changed: decisions in A2-2.
- Evidence: `A2-1-prompt.png`, `A2-1-reply*.png`, **[ADD]** SQLite viewer + grep screenshots.

**L4. A2-2**
- Prompt: `Database/A2-2-prompt.png`.
- Came back: confirmation **[ADD screenshot]**.
- Wrong / how found: none.
- Changed: decisions recorded (NOT NULL hash; events CASCADE with a reason; duplicate email → 400 in A6). Commit `d841d50`.

**L5. Part A audit + fix**
- Prompt: `Database/A-audit-1-prompt.txt`.
- Came back: the PASS/FAIL table: #1 PARTIAL (loose CHECKs), #6 FAIL (clean-clone install).
- Wrong / how found: the AI's A2 schema accepted 6.5 credits and empty emails (the audit's direct inserts); a clean clone failed `npm install` on our Windows PC (`node-gyp`: "missing any VC++ toolset"). We held back the AI's `.npmrc` fix because the consultant suspected the AI's sandbox; Claude Code runs on our PC, so the failure was real. The consultant's own test failed for a different reason (header download blocked) but showed the mechanism: npm runs `node-gyp rebuild` even though better-sqlite3 ships `prebuilds/`, and `--ignore-scripts` fixes it.
- Changed: interrupted the half-applied fix; tightened the CHECKs (verified: inserts rejected); Node 22+ only after the lockfile evidence; `.npmrc` held back, then added (`ignore-scripts=true`) once we confirmed the failure was real on our PC. Commits `6a7ffbd`, **[ADD]** (the `.npmrc` commit).
- Evidence: **[ADD]** audit table screenshot, fix reply screenshot, the audit's install error ("missing any VC++ toolset"), the consultant's test showing the mechanism, Pablo's clean-clone screenshot with the `.npmrc` in place.

**L6. B0 auth exploration**
- Prompt: `Auth/B0-1-prompt.txt`.
- Came back: comparisons + recommendations (section 7).
- Wrong / how found: it assumed `POST /api/users` was our sign-up (we know the brief requires `/api/auth/signup`); it proposed `/api/auth/me` (not in the brief). Its 72-character claim was checked and true.
- Changed: accepted JWT, localStorage, bcryptjs, bytes, 24h; cost 10 instead of timing 12; rejected the sign-up exception and `/me`.
- Evidence: `B0-1-prompt.png`, **[ADD]** reply screenshot or share link.

**L7. B1-1 prompt + plan**
- Prompt: `Auth/B1-1-prompt.txt`.
- Came back: an 8-line plan + 5 mismatches (`B1-1-reply.png`).
- Wrong / how found: our BUILD list was stale (`findByEmail` existed, `POST` already hashed); the README justification was missing; `docs/` didn't exist (all reported by the AI with file references); its advice to edit the quoted prompt (we rejected it).
- Changed: kept `findByEmail` and added `findByEmailWithHash`; split the README work; fixed the path for later prompts.

**L8. B1-2 build**
- Prompt: `Auth/B1-2-prompt.txt` (part 1).
- Came back: the full auth implementation, 10/10 curl tests, extras, 14 assumptions.
- Wrong / how found: `GET /api/users` exposed emails (its open question Q8 + `curl` with no token); its "31/31" came from its own script, not the Runner; `change-me` would work as a real secret; the lockfile engines were stale.
- Changed: decisions sent in B1-3.
- Evidence: **[ADD]** build reply screenshot, our own curl/Runner screenshots.

**L9. B1-3 review fixes**
- Prompt: `Auth/B1-2-prompt.txt` (parts 2 and 3).
- Came back: user GETs protected, Postman request 16, re-runs passed; it corrected our reviewer (sign-up was already repeatable).
- Wrong / how found: our own review claim was wrong (the AI showed the existing timestamp).
- Changed: Q3 (removed three Settings selects; sort options from `/api/options`).
- Evidence: **[ADD]** reply screenshot.

**L10. README auth text**
- Came back: the AI found "one origin, so no cookies" inaccurate (it should say no CORS).
- Changed: fixed the wording. Commit `d3e321c`.

---

## 11. Evidence index and what's still missing

**In the repo (`AI/Prompts/`):**

| File | Supports |
|---|---|
| `Planning/PLAN-1-draft.txt` | The draft planning prompt (never sent) |
| `Planning/PLAN-2-prompt.txt` / `.png` | The planning prompt as sent |
| `Planning/PLAN-3-reply.png`, `-2.png` | The plan's step-by-step rundown |
| `Planning/CONSULT-1-prompt.txt` / `.png` | The consultant role prompt |
| `AI/Tools/skills/prompt-refiner/SKILL.md` | Our prompt-refiner skill (the class method, scorecard, weights) |
| `Database/A2-1-prompt.txt` / `.png` | **The Part A prompt (quote in full)** |
| `Database/A2-1-reply.png`, `-2`, `-3` | The schema/models reply, assumptions, self-checks |
| `Database/A2-2-prompt.png` | Iteration 2 message |
| `Database/A-audit-1-prompt.txt` | The audit prompt + reply + "I stopped you" follow-up (as text) |
| `Auth/B0-1-prompt.txt` / `.png` | The B0 exploration prompt + reply (as text) |
| `Auth/B1-1-prompt.txt` | The auth implementation prompt |
| `Auth/B1-1-reply.png` | The 8-line plan + the 5 mismatches |
| `Auth/B1-2-prompt.txt` | Iterations 2–4 of the Part B conversation (our messages) |

**Still to capture (do this soon, while the sessions still exist):**
- [ ] **`/export` the full Claude Code session** → `AI/Prompts/full-session-transcript.txt` (a backup of everything).
- [ ] **A share link of the consultant conversation** (claude.ai → Share). One link covers many claims in sections 5–7.
- [ ] B0 reply: screenshot or share link.
- [ ] A2-2 reply (the confirmation).
- [ ] Audit result table, **especially row #1**, plus the fix reply (the diffs and the rejected inserts).
- [ ] SQLite viewer (tables + FKs) and the `grep '\${'` output.
- [ ] B1 build reply (the diffs + the curl table) and the B1-3 reply.
- [ ] **Our own** Postman Runner pass (16 requests), the team's verification.
- [ ] The audit's install error on our PC ("missing any VC++ toolset"), the consultant's test showing the mechanism (`node-gyp rebuild` despite `prebuilds/`, fixed by `--ignore-scripts`), and Pablo's clean-clone result **with the `.npmrc` in place** (the final confirmation).
- [ ] A screenshot of the prompt-refiner run on the consultant prompt (the 2.4 → 9.3 scorecard), from the consultant conversation.
- [ ] `AI/log.md` created from section 10.

---

## 12. Part C: what the report still needs

1. **The hooks exploration chat** (Explorer, before C2). Save it as `Hooks/C2-1-prompt.txt` + screenshots or a share link. Ask, for **our** app: what `useReducer`, `useRef`, `useMemo` and custom hooks (e.g. a `useFetch`/`useApi`) are for; where each would help in our pages (forms with field errors, lists with loading/error/empty states, filters); trade-offs; and a recommendation for one or two to implement. No code. Get the consultant to review the prompt first.
2. **Implement at least one:** the plan is a custom **`useApi`** hook (C2). For the report: show the **before/after** (repeated `useState` + `useEffect` for loading/error/data on every page, vs one hook call), say **what it improved** (less duplicated code, consistent loading/error/empty states), and say **what we kept, changed or wrote ourselves**.
3. Fill in the **New hook** row of the table (section 9).
4. Make sure C0 (`/api/options`) and C9 (Settings without the three selects) happen, because the README already describes them.
5. Afterwards: an **AI review of the report draft** against the brief (the "Review" row). Record which suggestions we applied and which we rejected.

---

## 13. Report outline with a page budget (5–6 pages)

| Section | Pages | Content |
|---|---|---|
| Names + title | — | Both names at the top |
| **1. Introduction** | ~0.5 | Study Flow in two lines; the tools (Claude Code as builder, Claude as consultant/reviewer, separate exploration chats, the prompt-refiner skill applying the class method); how we split the work: both on every part, AI roles split by function (section 3); the loop (section 4) |
| **2. Problems to solve** | ~0.75 | Persistence: we were new to migrations, FKs, ON DELETE and SQL aggregates. Auth: new to JWT, hashing, 401/403. Hooks: only knew useState/useEffect/useContext. Also what we didn't know: e.g. SQLite has no booleans, foreign keys are off by default, CHECKs pass on NULL, bcrypt's 72-byte limit |
| **3. Implementation** | ~3–3.5 | **Persistence (~1.25):** the A2-1 prompt quoted in full, how it was designed (five elements + skill), the iteration log (L3–L5), the audit. **Auth (~1):** B0's options, what we chose and rejected (section 7), B1's plan → build → review. **Hooks (~0.75):** exploration, `useApi`, before/after. **The required table (~0.5)** |
| **4. Conclusions** | ~0.75 | Saved / cost time (section 8); **the error we caught: the loose CHECKs**; the reviewer being wrong twice; what we'd do differently |

Tip: use cropped screenshots, not full screens. Put long prompts in a smaller font or as a figure, and still quote A2-1 in full.

---

## 14. For the AI: where to find everything, by report section

Section 11 lists every evidence file. This table works the other way round: for each part of the report, which sections of this file give the facts, which evidence files back them up, and which repo files show the result.

| Report part | Facts (this file) | Evidence (screenshots / prompts) | Code and repo files to cite |
|---|---|---|---|
| 1. Introduction: app, tools, team split | §3, §4 | `AI/Prompts/Planning/CONSULT-1-prompt.txt` + `.png`, `PLAN-2-prompt.png`, `AI/Tools/skills/prompt-refiner/SKILL.md` | `README.md` (top: the app and resources) |
| 2. Problems to solve | §5.1, §5.4, §5.7, §13 (row 2) | `PLAN-2-prompt.txt` (what we asked to plan), `B0-1-prompt.txt` (what we didn't know about auth) | — |
| 3. Persistence | §5.3–§5.6, §6, §10 (L2–L5) | `Database/A2-1-prompt.txt` (**quote in full**) + `.png`, `A2-1-reply*.png`, `A2-2-prompt.png`, `A-audit-1-prompt.txt`; still to add: SQLite viewer, grep, audit table, fix reply, clean clone | `migrations/001_init.sql`, `002_users.sql`, `src/db/connection.js`, `src/db/migrate.js`, `src/models/*.js`, `seed.sql`; commits `e079e99`, `d841d50`, `6a7ffbd` |
| 3. Authentication | §5.7–§5.11, §7, §10 (L6–L10) | `Auth/B0-1-prompt.txt` + `.png`, `B1-1-prompt.txt`, `B1-1-reply.png`, `B1-2-prompt.txt`; still to add: B0 reply, B1 build and review replies, our Runner pass | `src/middleware/auth.js`, `src/controllers/authController.js`, `src/routes/auth.js`, `src/controllers/usersController.js` (the 403), `src/validators/usersValidator.js` (bytes), README "Authentication" + "Design decisions", `postman/studyflow.postman_collection.json`; commits `073f7be`, `d3e321c` |
| 3. New hooks | §12 | *(Part C: `Hooks/C2-1-prompt.txt` + screenshots, to be created)* | *(`client/src/` hook file, after C2)* |
| 3. Required table | §9 | the same files as the rows above | — |
| 4. Conclusions | §6, §8 | Audit table row #1 + rejected-insert proof (the "error we caught"); `B1-1-reply.png` (the AI's mismatches); the B1-3 reply (AI correcting our reviewer) | `migrations/001_init.sql` (the tightened CHECKs) |

Rules for the AI: only cite a file listed here or in §11; if a row says "still to add", write `[Figure: missing, <what>]` rather than describing an image you haven't seen.

## 15. Ready prompt for Pablo's AI (to draft the report)

```
ROLE AND CONTEXT
You are helping a 2-person student team (Néstor Pérez, Pablo Laguna) write the AI report for Practice 2 of Web Application Programming (G247, CUNEF). The brief is Practice_2_Full_Stack_Application.pdf, section 6 (attached). Our full AI workflow, timeline, decisions and evidence list are in AI/WORKFLOW.md (attached); its section 14 says where the facts and evidence for each report section are. Our iteration log is AI/log.md (attached).

GOAL
Draft AI/ai-report-p2.docx: 5 to 6 pages, both names at the top, in exactly these four sections: 1. Introduction, 2. Problems to solve, 3. Implementation, 4. Conclusions. Section 3 covers Persistence, Authentication and New hooks, and includes the table "Task | AI use and justification | Verification and contribution of the team" with rows Database schema, Models, Auth, New hook, Review.

LIMITS
- Use only facts from WORKFLOW.md and log.md. Do not invent errors, checks, results or numbers. Where WORKFLOW.md says [CONFIRM] or [ADD], leave a visible placeholder like [CONFIRM: …] instead of guessing.
- Quote the A2-1 prompt in full, exactly as in AI/Prompts/Database/A2-1-prompt.txt. Quote every other prompt exactly as sent, never corrected.
- After every claim, put a placeholder for its evidence: [Figure: <file name from the evidence index>].
- Make clear what we changed or rejected and why; the brief marks down reports where every answer was accepted unchanged.
- Say honestly which text was drafted by an AI (including parts of the README and this draft).
- Plain, clear English; no marketing tone; no filler.

OUTPUT FORMAT
First, an outline with a page budget per section; wait for our OK. Then the full draft, section by section, with the figure placeholders. End with a list of every [CONFIRM] and [Figure] placeholder still to fill.
```

After the draft: check every fact against this file, replace every placeholder, rewrite it in your own words where it doesn't sound like us, then run the **AI review** of the draft (the brief's "Review" row) and record what we applied and rejected.

---

## 16. Defence prep: likely questions (both of us should be able to answer)

**Part A**
- *Why `?` placeholders?* The value goes to SQLite separately from the SQL text, so input can never change the query (SQL injection). Our filter only joins our own fixed strings; the search term is a bound value (`%term%`).
- *Why `PRAGMA foreign_keys = ON`?* SQLite ships with FKs **off**; without it, ON DELETE does nothing.
- *Why CASCADE on events, when its courseId is optional?* A course's classes and exams mean nothing without it; events with no course are unaffected. SET NULL was also defensible.
- *Why migrations instead of one schema file?* Numbered, run once, recorded in a `migrations` table, so `db:migrate` applies only what's new and `db:reset` rebuilds from zero.
- *Why did you edit 001/002 instead of adding 003?* Nothing had been deployed, and SQLite can't alter a CHECK without rebuilding the table.
- *Why `x = CAST(x AS INTEGER)`?* `CAST(6.5 AS INTEGER)` is 6, so 6.5 ≠ 6 is rejected; it matches the "whole number" validators.
- *A CHECK on an optional column, when the value is NULL?* A CHECK that evaluates to NULL passes, so empty optional fields are allowed.
- *How do booleans work?* SQLite has none; stored as 0/1 with `CHECK (x IN (0,1))`; the models convert them to true/false.
- *How are the filter and `/stats` in SQL?* `WHERE … LIKE ? AND semester = ?`, built from fixed pieces; `COUNT`, `SUM`, `ROUND(AVG())`, `GROUP BY semester`.
- *Why does a duplicate email give 400, not 500?* The controller checks first (`emailCheck.js`) and adds a field error; the UNIQUE constraint is the safety net behind it.

**Part B**
- *Why JWT and not sessions?* Section 7, first row.
- *Where is the token, and what's the risk?* localStorage; XSS can steal it; mitigations: React escaping, no `dangerouslySetInnerHTML`, 24h, rotate the secret.
- *401 vs 403, with examples.* No/bad/expired token on `POST /api/tasks` → 401; user 1 doing `PUT /api/users/2` → 403.
- *Why 403 before 404?* You may not touch other accounts at all, so whether they exist doesn't concern you (and we don't reveal which ids exist).
- *Why compare as numbers?* `:id` from the URL is a string; the token's id is a number. Without converting, even your own account would get 403.
- *Hash vs encrypt? Why bcrypt?* Encryption is reversible with a key that would sit next to the DB; a hash isn't. bcrypt is slow and salted, so precomputed tables don't work; SHA-256 is too fast.
- *Why 72 bytes?* bcrypt's input limit; accented letters take 2 bytes, so we count bytes.
- *Where is the secret? What if it leaks?* `.env`, never committed; the server refuses to start without it. If it leaks, change it, and every token becomes invalid.
- *Why are `GET /api/users` protected but other GETs public?* The user list exposes emails.
- *Why the same message for a wrong email and a wrong password?* So nobody can find out which emails have accounts.

---

## Pablo's checklist (in order)

- [ ] Read this file; ask Néstor about anything unclear.
- [ ] Make **your own commits** for the checks below (the grader reads the history, and so far every Practice 2 commit is Néstor's).
- [ ] Clean clone on your machine, **with the `.npmrc` in place** (it's in the repo): Node 22+, `git clone` → `npm install` → `cp .env.example .env` → `npm run db:reset` → `npm start`. Screenshot it. This is the final confirmation that the `.npmrc` fix works.
- [ ] Postman Runner, all 16 requests, after `db:reset`. Screenshot it.
- [ ] Capture the missing evidence (section 11).
- [ ] Create `AI/log.md` from section 10 and fix anything that's wrong.
- [ ] After Part C: fill in the hooks parts (section 12).
- [ ] Draft the report with the prompt in section 15, check it, run the AI review, finalize `AI/ai-report-p2.docx`.
