<p align="center"><img src="icon-180.png" width="104" alt="Quadro"></p>

<p align="center"><a href="README.md">Italiano</a> · <strong>English</strong></p>

# Quadro · Workout Spreadsheet Viewer

**Your workout. Your spreadsheet. One mobile interface.**

[![Open Quadro](https://img.shields.io/badge/Open-Quadro-19354c)](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) [![Google Sheets template](https://img.shields.io/badge/Google_Sheets-Template-0F9D58)](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy) [![Copy AI prompt](https://img.shields.io/badge/AI-Copy_prompt-19354c)](PROMPT.en.md)

Quadro is a mobile web app for reading and editing workout plans in Google Sheets or Excel. It displays the spreadsheet full screen, keeps internal links inside the viewer, and lets you enter values and choose dropdown options with a tap. It does not impose a particular workout layout.

[Open Quadro](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) · [Preview the public template](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit) · [Make your own copy](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy)

The example is a blank Italian-language workout template with an advanced training engine that runs in an ordinary Google Sheets copy. No Apps Script, triggers, add-ons, external database or account other than Google is needed. Quadro is optional for the workbook and independent of it. The reader also opens Excel files, but calculation of the advanced template is supported in native Google Sheets, not certified in Excel. Quadro follows the device language (Italian or English, English fallback), adjustable in **Settings → Language**. Workbook text and dropdown options retain their original language.

## 🧭 Create your own program

**[Copy the universal prompt (English)](PROMPT.en.md)**. The AI guides you a few questions at a time, from program choice to your first workout.

| Path | When to choose it |
| --- | --- |
| 📝 From scratch | You want any structure, including a very simple one. |
| ⚙️ Advanced template | Recommended for strength and hypertrophy with adaptive progression when it fits your needs. Keep it unchanged or personalize it. |
| 📎 Existing plan | Keep or improve a previous program, even from a document or exercise list. |

Attach a plan, PDF, Word document, plain text, Excel or Google spreadsheet, readable photo or exercise list, or start with no material. Choose your own goals and level of customization. The template is optional but serves as a visual and functional mobile reference and a source of reusable solutions. The assistant inspects relevant mechanisms before reinventing them, verifies dependencies and adapts only what is needed.

**Connect Google to your AI:** enable Google Drive and Google Sheets in the assistant's integrations if available, and verify read/write access. Do not make private workbooks public. If the AI cannot edit files, use attachments and manual instructions. This access is separate from the Google connection in Quadro.

### 📲 From workbook to first workout

The AI explains the example (only if you choose it), asks what you want to change, shows the full plan and a mobile preview, asks for one approval, builds or adapts the workbook and tests it. It then guides you through adding Quadro to your Home Screen, connecting Google, navigating, timing and saving, including offline use when available. Actual actions and tests depend on the assistant's tools.

[Quadro user guide](sheets/README.en.md) · [iPhone timer and Home Screen](#iphone-timer-and-home-screen)

### 📋 Quick-start prompt

For all instructions even without repository access, copy the [complete prompt](PROMPT.en.md). Alternatively use this quick start:

```text
Help me design my personal workout workbook for Quadro:
https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/
Help me choose from scratch, the advanced template or my previous plan.
Recommend the advanced template for strength, hypertrophy or both when
its adaptive engine and structure fit my needs. Do not impose it.
If I choose the template, explain the actual sessions, all planned
exercises, programming and advanced progression in plain language,
then ask whether I want to keep it unchanged, make small edits or
adapt it extensively. For other paths, skip template-specific questions.
For every path, inspect relevant existing solutions before inventing
new formulas. Reuse selectively, verify dependencies and avoid
unnecessary complexity.
If Google Drive and Sheets are not connected to my AI, recommend their
integrations and check actual native read/write capability. If editing
is unavailable, say so and guide me manually. Never ask for credentials
or public sharing.
Read and follow the complete English prompt:
https://github.com/Mattboxx/quadro-workout-sheet-viewer/blob/main/PROMPT.en.md
Public template to inspect:
https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit
I may attach my old routine, PDF, Word, text, Excel, Google Sheets,
a readable photo or a list of exercises I enjoy.
Guide me step by step, with at most 2–3 related questions per turn;
wait for my replies, skip answered questions and recommend choices
when I am unsure. Do not invent missing information.
Ask about freely chosen goals (not just strength or hypertrophy),
experience, time, equipment, preferences and what I want to retain.
If requested, turn a prior plan into weekly or session-based progression,
without forced increases. Show the complete program and a mobile
sample session, explain trade-offs and obtain one approval before
building or editing. Work only on my private copy; preserve real logs,
calculations and useful features. For small changes keep the rest intact,
including layout and algorithms. Effective Quadro compatibility is the
shared requirement. Use the template as a visual/functional reference,
native Google Sheets, portrait layout, native validation, internal links
and recognized timer labels, e.g. "Rest 2:30" or "Cardio 12:00".
Do not impose RIR, cycles or algorithms. No Apps Script or Quadro changes.
Test with synthetic data on a copy; deliver the workbook, then follow
section 6 of the full prompt. Explain Quadro, its purpose and Home Screen
setup on iPhone or Android. Guide connection of my private Google Sheet,
navigation, essential settings, first entry, timers, saving and offline use.
The iPhone system timer shortcut is optional. Follow:
https://github.com/Mattboxx/quadro-workout-sheet-viewer/blob/main/sheets/README.en.md
Give one concrete instruction at a time, wait for my reply and verify
actual use. If you cannot create the file or read a source, say so and
guide me manually; never invent access or results.
Start by asking only about my starting point and goal if not already known.
Wait for my reply.
```

### 📚 Technical references

[Authoring](#workbook-authoring-prompt) · [Advanced template](#adapt-the-example-template) · [History](STORICO.md#english) · [Architecture](AGENTS.en.md)

## Open a workbook

| Source | How to open it | Where edits go |
| --- | --- | --- |
| Connected Google Sheets workbook | Choose **Connect Google Sheets**, then select a file you can edit. | Quadro sends edits in batches to the selected spreadsheet. |
| Public Google Sheets link | Paste the link under **Open spreadsheet**. | Edit the imported copy and download it. Anyone with the link must be able to view the source. |
| Excel workbook (`.xlsx` or `.xlsm`) | Under **Open spreadsheet → Excel files**, choose a file. | Use **Open spreadsheet → Excel files → Download a copy**. Excel recalculates the formulas when you open it. |

### Train from your phone

- Tap a link to jump to a section, or use **⋯** to switch, search, or reorder tabs. Choose a default tab under **Settings → Home sheet** to start there each day.
- Tap an editable cell to enter a value. Dropdown choices open directly, and tapping a choice applies it. Use **Clear** to clear an existing value when the workbook allows blanks. For typed values, the check confirms the draft and × cancels the current edit. Numeric fields offer a numeric keypad.
- For a connected sheet, **Save changes** sends the batch immediately. Quadro also attempts to save after a short pause and keeps pending edits in the current browser when the connection drops. Check the save status before switching devices or clearing browser data.
- Grid letters, row numbers, and cell addresses are hidden by default. Turn on **Settings → Grid coordinates** to see them.
- Tap the timer icon next to a duration such as **Rest 3:00**. On iPhone, Quadro can also use a system timer through Shortcuts.

### Use your own workbook

Use ordinary worksheet links and explicit dropdown or input validation rules. Formulas, formula spill cells, links, and protected cells stay read-only. You can adjust the editable-cell rule in **Settings → Editable cells**. Choose a rule that matches the workbook so colored warnings are kept separate from inputs. Complex Excel validation formulas and dynamic dropdowns may still require the original spreadsheet app.

## Workbook authoring prompt

Use the [universal prompt](PROMPT.en.md) for the interview and end-to-end workflow. This technical reference covers layout, input rules, links, timers and testing. It applies proportionally to the requested features; no mandatory advanced parameters.

<details>
<summary>Open the complete technical authoring prompt</summary>

```text
My program, preferences and any existing workbook: […]
Deliverable (Excel .xlsx, native Google Sheets, or both): […]
Language, units, device and opening mode (file, public link or connected Google): […]

Build or adapt my workout workbook for one-handed use in portrait in Quadro. Deliver the working workbook. Open it here for acceptance testing:
https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/
Optional layout reference:
https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy
Keep my exercises, frequency, progression and terminology unless I request changes. Work on a copy of an existing log and verify that prior entries, formulas, validations and links survive. Use blank data and links within the copy for a shareable template.

1. Start with the gym workflow. Make the current session and its first input reachable in a few taps from a home tab the user can select in Quadro settings. Keep regular and optional sessions together. Show what to do, what to record and what comes next. In a multiweek plan, link the first open week and keep history accessible. Label completed, next and future weeks in words and color. Let session order work across changing weekdays.

2. Put essential information in the first 2–4 visible columns. Stack exercise cards vertically. Example (brackets represent truly blank input cells):
   A:D  Bench press
   A:D  3 × 6–8 reps · RIR 2 · Rest 3:00
   A    Load (kg)      B [ ]     C Final RIR     D [ ]
   A    Set 1 (reps)   B [ ]     C Set 2 (reps)  D [ ]
   A    Set 3 (reps)   B [ ]
   Merge horizontally only for titles or prescriptions. Keep inputs separate. Wrap text, size rows for the longest label and use contrasting colors. Move secondary details to the right or a helper tab. Avoid leading blank space, styled whole columns and shapes over cells. Give charts a readable numeric result with unit and period.

3. Make inputs understandable with grid coordinates hidden. Use RIR only when required by the program; the card above is illustrative, not mandatory. Use a static label immediately to the left. For tables, use at least two static bold labels on a header-only row within eight rows above the field. Repeat headers in long blocks as needed. Specify total, per-hand or added weight, reps per side, seconds and which set RIR refers to. Use “Final RIR” for the last set and declare the scale. Store numbers and dates as native values. Put units in the label or number format.

4. Target the default Automatic editing rule. Give each input, including blanks, a specific native validation. In Excel you can also explicitly unlock input cells and protect the rest. For free text, use a supported rule such as text length where available. Materialize intended empty fields with a style/fill. Bound validations to the actual blocks. Quadro synthesizes missing blank cells only for individual validation areas of up to 4,000 cells. Yellow is a visual cue. In Automatic mode color alone is insufficient, except for yellow fields immediately right of the static Italian labels “Nota”, “Note” or “Obiettivo”. Validation-only and exact-fill modes are also available. Reserve the chosen fill for inputs if recommending exact-fill mode.

5. Keep instructions, warnings, links, formulas, spill results and calculated values separate from inputs. Apply actual protection where needed and allow the intended account to edit input ranges. Google warning-only protections still allow edits. Omit or protect permanently unused set inputs. If a formula varies the set count, display the state, apply a conditional light gray such as #E6E6E6 that differs from the base fill, and exclude inactive sets from calculations. Test both disabling and re-enabling the cell. Static gray alone is unreliable in a generic plan.

6. Use whole numbers for reps, decimals for loads and native date validation for dates. Use available native numeric constraints in Google and test fractional values in integer fields. Use short, unique choices in native dropdowns, either literal or sourced from a fixed A1 range or simple named range of at most 1,000 source cells. Avoid formula-dependent lists, multiselect chips, drawing buttons or macros for essential actions. Specify whether blanks are allowed and invalid values rejected. Keep untouched inputs empty. Preserve valid zero values such as RIR 0 and zero added load.

7. Use meaningful cell links such as “Open next session” and “Set starting load”. Target a specific visible cell. In Sheets, use the actual destination tab ID, e.g. #gid=<real_gid>&range=B12. In Excel use a native internal location such as 'Lower A'!B12. An XLSX sheet index is not a Google gid. Verify destinations after copying, renaming or exporting, in each deliverable. Test every branch of dynamic links, including the empty state. Give the link its own cell beside the calculated text. An arrow in plain text is not a link.

8. Put one explicit duration in the visible text of each read-only timer cell, e.g. “Rest 3:00”, “Rest 90 sec” or “Cardio 12:00”. The clock notation is minutes:seconds. A bare “3:00”, a numeric time serial or “Rest 2:00–3:00” is unsuitable. When a range is useful, display the chosen timer duration separately. Recognized durations run from one second to six hours. Put cardio where it takes place and use a separate optional input for actual minutes. The user chooses the timer type in Quadro.

9. Keep program logic in workbook formulas. Group setup values and increments with their exercises. Explain required starting values, give an example of initial entry, state units and what each option changes. For an adaptive plan show the suggested load and reason, using actual load, reps and the program’s other signals. Distinguish partial, skipped, optional and unlogged work. Count performed sets, retain valid history and handle cycle changes and return from a break where relevant. Make each missing-data warning point to the exact input. Include features such as estimated 1RM, volume tracking or return sessions only when the program calls for them.

10. Use formulas and locale syntax supported by the target spreadsheet engines. Recalculate and save the XLSX with cached formula results before delivery. Local files and public links open as snapshots; full recalculation takes place in the source spreadsheet or when the downloaded copy is reopened in Excel. Connected Google refreshes results after sync. Use simple conditional rules with visible status text. Verify the colors in each promised mode. Avoid runtime dependencies on VBA, Apps Script, add-ins or external formulas. Stay within 20 MB for files/public links and 10 MB for the connected Drive export. For Excel imports the decompressed limits are 40 MiB per archive entry and 120 MiB total.

11. Optional reference-template behavior: to use the collapsible calendar, put the exact Italian marker “Altre settimane” in A4 or A6. On the very next row put four labels “WEEK 1” … “WEEK 4” or “SETT. 1” … “SETT. 4”. With grid coordinates hidden, Quadro collapses the seven following rows. Reserve them for the calendar. Other layouts can use ordinary week links. Keep your own tab names.

12. Run acceptance checks on a copy. Inspect every tab at 320 and 390 px portrait. With coordinates hidden, go from home to a session, a labeled input and the next session. Test links, one-tap choices, numeric RIR entry, decimals, clearing, valid zero, rejected values, inactive sets, protections, rest and cardio timers. Change an input and independently check the expected calculation at the beginning and end of the cycle. For file/public-link mode download and reopen in Excel. For connected Google enter several cells, send the batch and read the values back from Sheets. If claiming offline support, test after first opening online, disconnect, edit, reopen and reconnect to sync. Deliver the workbook or native link, a quick-start note, and the input, expectation, observation and PASS/FAIL/NOT RUN for each check. Name the platforms and devices actually tested.

PRIORITIES AND REFERENCES
Use the English universal prompt (https://github.com/Mattboxx/quadro-workout-sheet-viewer/blob/main/PROMPT.en.md) for the interview, design and final Quadro onboarding. Apply this technical reference only to relevant features: no mandatory weeks, RIR, cycle or timer for plans that do not use them. Native Google Sheets is the supported engine for the advanced template; Excel guidance applies only to other files or when specifically requested, and does not certify the template in Excel. Inspect relevant existing template solutions before reinventing formulas; do not copy the full engine. Disclose any tests or edits you cannot perform.
```

</details>

### iPhone timer and Home Screen

Open [Quadro in Safari](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) and choose **Share → Add to Home Screen** (enable Open as Web App if offered). On Android, open Chrome → ⋮ → Install app or Add to Home screen, if available. To use the system timer, select **iPhone timer** in Quadro settings, open [Timer Quadro](https://www.icloud.com/shortcuts/d1c1385c7af04743afa9ad81454c1185), and tap **Add Shortcut** in the Shortcuts app. Back in Quadro settings, use **Try 5 seconds** to test it and **Apply** to save your timer preference. Shortcuts is optional; the built-in timer does not require it.

The previous `/fogli/` address in this repository redirects to `/sheets/`. The GitHub project root and the Home Screen app scope stay the same.

If iPhone opens a different web app after the timer shortcut runs, add Quadro to the Home Screen from `/sheets/` and test again. Check that edits have synced before removing a previous installation.

## Adapt the example template

The example is more than a log: its formulas suggest loads, sets and recovery decisions. Use it as a base when its structure fits. The workbook is originally Italian; translation is optional. The map below is a reference, not a substitute for inspecting the current copy.

<details>
<summary>Explore the advanced template — exercises, programming and limits</summary>

### Get started

1. [Preview the template](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit) in read-only mode.
2. [Make your own copy](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy): sign in to Google and choose Make a copy. It belongs to you; the original stays read-only.
3. Use your copy in Google Sheets or open it in [Quadro](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) with **Open spreadsheet → Connect Google Sheets**.
4. Read the overview below, then use the [universal prompt](PROMPT.en.md) or the [technical adaptation reference](#adaptation-prompt).

### 1. Overview

- **Four base sessions and one optional session:** Pull (Tirata), Legs A (Gambe A), Push (Spinta), Legs B (Gambe B), optional Shoulders (Spalle). Days are flexible; keep the proposed order.
- **24 weeks** in six four-week blocks. Sets, reps, RIR (reps in reserve) and rest vary by block.
- **Automatic loads:** after a workout, recorded load, reps and final RIR help determine next-session guidance.
- **Automatic deload** when both preceding weeks meet the performance and fatigue criteria; manual override is available.
- **All calculations live in the workbook**: ordinary Google Sheets formulas, no scripts, triggers, add-ons or external setup. A Drive copy is sufficient; Quadro is optional.
- **History:** actual log entries are retained until edited. Calculated prescriptions are not necessarily immutable. Configure before starting, keep general settings stable, and retain a named Google Sheets version for exceptional global changes. Use Opzioni for supported changes and Controllo rows 65–67 for checks. [Optional values-only snapshot](STORICO.md#english).

### 2. Exercises

| Session | Exercises in order | Built-in options |
| --- | --- | --- |
| Pull (Tirata) | Weighted pull-ups + back-off · barbell row · rear delt raises · lateral raises · biceps curl · forearms · cable crunch · stationary bike | Cable variants for rear/lateral raises; supported row is a disabled spare slot |
| Legs A (Gambe A) | Smith Bulgarian split squat · hip thrust · seated leg curl · leg extension · 45° back extension · standing calf raise | Back squat instead of Bulgarian (Personalizza rows 73–98) |
| Push (Spinta) | Bench press + back-off · weighted dips · lateral raises (1 set) · triceps pushdown · dragon flag + cable crunch · stationary bike | Flyes instead of dips; optional incline bench (Personalizza B38); ab wheel, weighted or hanging crunch |
| Legs B (Gambe B) | Barbell RDL · leg extension · seated leg curl · adductor · abductor · seated calf raise | Optional extra calf set per session, including Legs A, with good recovery (Personalizza B39) |
| Shoulders (Spalle, optional) | Smith military press, 2 sets + 1 back-off · raise circuit · optional circles | Choose whether to do military press here, in Push or skip it |

**Roles.** Each exercise role has its own prescriptions.

| Role | Examples | Reps | RIR | Rest |
| --- | --- | --- | --- | --- |
| Main lift | Pull-ups, bench, row, dips, military, Bulgarian, hip thrust, RDL | 4–12 by block | 3 in first week of block, then 2 | 2:30–4:00 |
| Back-off | Lighter sets after pull-ups, bench or military | 6–12 | 3 | 2:30 |
| Secondary | Leg curl, extension, curl, pushdown, supported row | 8–12 or 10–15 | 3 · 2 · 1 · 2 | 2:00 |
| Isolation | Raises, adductor, abductor, forearms, calves | 10–15 or 12–20 (exceptions such as calves) | 3 · 2 · 1 · 2 (forearms and back extensions 3) | 1:30–2:00 |
| Core | Dragon flag, cable crunch and alternatives | 4–15 | 1–3 | 1:30 |

### 3. The 24-week cycle

| Block | Weeks | Main lifts | Secondary | Isolation |
| --- | --- | --- | --- | --- |
| Base and calibration | 1–4 | Bench/pull-ups 6–8, row/dips 8–10, legs 8–12, RDL 6–10 | 8–12 | 10–15 |
| Hypertrophy I | 5–8 | 8–10 (Bulgarian/hip thrust 8–12, RDL 6–10) | 10–15 | 12–20 |
| Strength I | 9–12 | Bench/pull-ups 4–6, others 6–8 | 8–12 | 10–15 |
| Hypertrophy II | 13–16 | Bench/pull-ups/legs 8–12; row/dips 8–10; RDL 6–10 | 10–15 | 12–20 |
| Strength II | 17–20 | As Strength I | 8–12 | 10–15 |
| Strength and hypertrophy | 21–23 | Bench/pull-ups 6–10, others as base | 8–12 | 10–15 |
| Comparison | 24 | Reduced sets to compare end-of-cycle results | | |

Week 1 reduces many three-set exercises to two for calibration. Read planned and performed sets in Volumi for the actual week and chosen variants, including glute work. The indirect-set coefficient in Opzioni is a configurable accounting convention, not a physiological measurement.

### 4. How loads are decided

After each session, the workbook reads actual load, reps per set and final RIR.

- **Add reps:** keep the same load until all sets reach the top of the range with the required margin.
- **Microincrease:** add one equipment increment at the top of the range with margin; possibly two increments only after comparable performances with ample margin and the increment limits satisfied.
- **Large increment:** if one step exceeds 10% of total load and the increase is not sustainable, extend the target within the margin configured in Opzioni (default +2 reps); then suggest microloads or another implement.
- **Hold:** when RIR is below target or weekly recovery is poor (1–2/5).
- **Reduce:** after a negative session (poor technique, reps below minimum or RIR well below target), use a graded correction on total load according to Opzioni (default 5% prudent, 15% maximum), rounded to the equipment increment. If the increment requires an excessive reduction, calibrate instead. Two comparable negative performances suggest reviewing volume.
- **Plateau:** three comparable sessions without progress, with good recovery.
- **Block change:** estimated 1RM, total kg × (1 + (last-set reps + RIR)/30), subject to eligibility and transition limits of −20% to +7.5% of the previous total. A single-rep estimate uses total kg.
- **Added weight:** for pull-ups and dips use bodyweight from Monitoraggio plus added load.
- **Deload:** half sets rounded up, RIR 4, about 12% lower load, rest reduced by 30 seconds subject to the minimum. From week 3, each of the two preceding weeks needs at least two declines, recovery or sleep ≤ 2/5 and at least four valid performances across two or more sessions. Override in Recupero with Scarica or Non scaricare.
- **Adaptive rest:** add 30 seconds after negative performance, poor recovery or a >20% rep drop from set 1 to 2.
- **Special states:** Sotto tono (off day) keeps the reference; Rientro (return) lightens work; Stop mentale and Causa incerta are logged without lowering load; joint pain suspends guidance.

### 5. What can change

| Change | Difficulty | Where |
| --- | --- | --- |
| Built-in variants: squat, flyes, cables, incline, core, calves, military | Easy | Personalizza and session menus |
| Same-role/same-muscle substitution | Easy | Controlled whole-name change, formulas and validations; Massimali B47 where relevant; Personalizza increment and note |
| Remove exercise | Easy | Supported option or base sets 0 in relevant Calcoli rows, preserving conditional formulas |
| Exceptional supported mid-cycle engine change | Easy | Opzioni A43:C54; keep the initial value unchanged |
| Sets, reps, RIR or rest | Medium | Calcoli E–I, per week |
| Different muscles | Medium | Also update Volumi mapping |
| Bodyweight plus added load ↔ external load | Medium | Calcoli L and AX, text and notes |
| Add exercise in Pull | Medium | Enable spare supported-row slot, Calcoli row 10, and rename |
| No spare slot, new sessions or different cycle length | Hard; generally prefer a new workbook | New engine rows, log cards and checks |

Work only on a copy. Check movement pattern, muscle group, role, resistance, progression, Volumi and Tempi against the athlete's goal and available time.

### 6. Changing the goal

Many Calcoli rows share progression logic, but some have special dependencies. Check family, variants, links and load units first.

| Goal | Possible approach |
| --- | --- |
| Strength | Low-rep main lifts (e.g. 3–6), RIR 1–3, long rest, fewer accessories, blocks aligned with end-of-cycle comparison |
| Hypertrophy | Sustainable muscle-specific volume, 6–12 to 12–20 reps, RIR 0–3 as appropriate, priority accessories |
| General fitness, beginner, return | Stable easy-to-learn exercises, RIR 2–4 where appropriate, broad ranges, moderate volume |
| Home dumbbells | Dumbbell/bodyweight movements, suitable increments, broader rep ranges |
| Different sessions, e.g. full body | Reuse compatible slots, verify agenda and Volumi; build from scratch if the structure does not fit |

**Engine limits (not Quadro requirements):**
- Four base sessions plus optional shoulders, 24 weeks, fixed exercise slots (9 in Pull/Push, 6 in each leg session, 3 in Shoulders).
- Agenda follows recorded sessions, not calendar days. With three days per week, a program week averages 9–10 days.
- At most four sets per exercise; integer reps 0–50, integer RIR 0–10. Estimated 1RM eligibility: RIR 0–3 and reps + RIR ≤ 10.
- RIR-guided double progression; fixed 1RM percentages, velocity, time under tension and timed circuits are not native progression modes. Choose a different engine when those are essential.
- Back-offs are tied to the same-session main lift. Some slots have special logic (Bulgarian/back squat, military, dips/flyes, incline, core, cable raises, extra calves, added load).
- Block transition uses four-week blocks; RIR change at start of block or changed rep range may trigger recalculation.
- A session with all sets zero may be closed by the agenda while reminders still depend on leg sessions; verify before relying on it.

</details>

### Adaptation prompt

Use this detailed reference only for path B. Read the actual workbook before applying any changes.

<details>
<summary>Open the complete technical adaptation prompt</summary>

```text
Program goal (same as the template or new: strength, hypertrophy, general fitness, home training…), level and training experience: […]
Available equipment, days per week, minutes per session, limitations or discomfort: […]
What I would like to remove, add or change, even vaguely: […]
Access to my copy (connected Google Sheets / attached .xlsx / none, guide me by hand): […]
Constraint: the copied Google Sheet must work standalone, without Apps Script, triggers, add-ons or external services. Quadro is optional. Protect logged weeks and use the mid-cycle change log for supported options.
Units (kg or lb): […]
Link to my copy, if I already made one: […]

Original template, read-only: https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit
To make your own copy in your Google Drive: https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy
Quadro, to use the copy from a phone: https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/

You are an experienced strength coach and a Google Sheets expert. I have a personal copy of Quadro's example workout template (https://github.com/Mattboxx/quadro-workout-sheet-viewer). The template is in Italian; its algorithms are elaborate and its formulas already tested, and I want to use them as a base. I may change only a few exercises or the goal of the whole program. Either way, keep the engine and change only the data that drives it (exercises, sets, reps, RIR, rest, smallest increments), without breaking the calculations, and keep it consistent with the scientific evidence for my goal. Reply in my preferred language; translate my workbook only if I explicitly request it (see TRANSLATING THE WORKBOOK). Work in four phases, asking only missing questions and one design approval before editing. Continue approved reversible work without repetitive permission requests. Stop for concrete data risks or unapproved structural changes.

BEFORE YOU START
If I do not have a copy yet, tell me to open the copy link, sign in to Google and choose "Make a copy": the copy is saved to my Drive and is the one we will work on. Then tell me I can use it directly in Google Sheets or optionally open it in Quadro with "Open spreadsheet → Connect Google Sheets". Never edit the original template. If you can open web addresses, you can also study the original template by downloading it read-only as .xlsx: https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/export?format=xlsx

PHASE 1 · EXPLAIN THE CURRENT MODEL
Explain it simply, with one table per session, covering the exercises, the cycle blocks and how loads and deloads are decided (see CURRENT MODEL). If you can read my copy, first check that it matches the description and report differences, such as Back squat, Croci (flyes), incline bench or exercises already changed.

PHASE 2 · ASK WHAT I WANT TO CHANGE
Ask a few questions at a time. First ask whether I want to keep the template's goal or change it. If I change it, ask about goal, level, days, time and equipment, then propose the structure yourself. Only if I want program changes, ask which exercises to remove, add or replace and why (equipment, discomfort, preferences), and my muscle priorities. Do not suggest changes I did not ask for unless there is a safety or consistency problem; explain it if so.

PHASE 3 · PROPOSE THE PLAN
For each change, state:
- what changes;
- why it is consistent: movement pattern, muscles, role, reps, RIR, rest;
- weekly sets per muscle before and after;
- how hard it is in the workbook (easy, medium, hard) and which cells it touches.
If translation is requested, add the translation plan: what you will translate, what must stay in Italian and why, and how you will check it.
If the goal changes, first present the complete new program: one table per session with the exercise for each slot, its role and, for each block, sets, reps, RIR and rest; then weekly sets per muscle. Explain why it suits the goal and where the engine can only approximate it (see ENGINE LIMITS).
If a request is hard to implement, offer the simplest alternative that achieves the same goal. Separate what has strong evidence from what is a practical choice. Verify sources when accessible; prioritize relevant systematic reviews, meta-analyses and guidelines. Distinguish evidence, operating conventions and preferences. Do not invent references. Wait for my approval.

PHASE 4 · APPLY AND VERIFY
- If you can edit the sheet, work only on my copy. Read the cells before and after each change and check that no formula returns an error.
- If you cannot, give me step-by-step instructions, sheet by sheet, with exact cells and old → new values. Group repeated edits, e.g. "Calcoli, column F, rows 8, 38, 68 … 698: 8 → 10".
- Do not have me re-import an Excel file as a new Google Sheet: tab IDs would change and internal links would stop working.
- Apply the exercise changes first and check them, then translate only if requested.
Finally, walk me through this check on a test copy without real training data. Open the edited session at week 1 in Google Sheets (and in Quadro if I use it) and check the name, prescription and guide load. Enter test data (kg, reps, final RIR), then check the message under the sets and "Prossima: X kg". Check Volumi and Tempi. Then delete the test data.

CURRENT MODEL (Italian names as they appear in the workbook)
- Sessions: Tirata (pull), Gambe A (legs A), Spinta (push), Gambe B (legs B) are required; Spalle (shoulders) is optional. Any weekdays.
  Tirata: weighted pull-ups + back-off, barbell row, rear delt raises, lateral raises, biceps curl, forearms, cable crunch, stationary bike. Free slot, switched off: supported row.
  Gambe A: Smith-machine Bulgarian split squat (or Back squat), hip thrust, seated leg curl, leg extension, 45° back extension, standing calf raise.
  Spinta: bench press + back-off, weighted dips (or dumbbell flyes), lateral raises (1 set), triceps pushdown, dragon flag + cable crunch (or ab wheel, weighted crunch, hanging crunch), stationary bike. Optional incline bench.
  Gambe B: barbell RDL, leg extension, seated leg curl, adductor, abductor, seated calf raise.
  Spalle: Smith-machine military press, 2 sets + 1 back-off (or in Spinta, or skipped), raise circuit, optional circles.
- 24-week cycle in six 4-week blocks: Base e calibrazione (1–4), Ipertrofia I (5–8), Forza I (9–12), Ipertrofia II (13–16), Forza II (17–20), Forza e massa (21–23), Confronto (24, reduced sets). Week 1 uses 2 sets to calibrate.
- Roles (Famiglia column in Calcoli):
  main lift (power, legs, hinge): 4–12 reps depending on the block; RIR 3 in the block's first week, then 2; rest 2:30–4:00;
  back-off: 6–12 reps, RIR 3, rest 2:30;
  secondary (mid): 8–12 or 10–15 reps, RIR 3/2/1/2 across the 4 weeks, rest 2:00;
  isolation (iso, calf): 10–15 or 12–20 reps, RIR 3/2/1/2, rest 1:30–2:00;
  core (core, leva, corpo libero): 4–15 reps.
  Strength blocks drop main lifts to 4–6 or 6–8; hypertrophy blocks raise them to 8–12 and accessories to 10–15 or 12–20.
- Calculate actual program volume from Volumi and Muscoli for the selected variants; distinguish direct, indirect, planned and performed sets. The indirect-set coefficient in Opzioni is an accounting convention, not a physiological measurement.
- Loads: double progression using the equipment's smallest increment.
  Same load until every set reaches the top of the range at the planned RIR; then +1 increment, or +2 only after two comparable performances with a wide margin and the increment limits satisfied.
  If one increment exceeds 10% of total load and the increase is not sustainable, extend the target within the configured Opzioni margin (default +2 reps), then suggest microloads or other equipment.
  Hold with a lower RIR than planned or weekly recovery of 1–2/5.
  After a negative performance the engine may reduce load using a graded correction on total load according to Opzioni (default 5% prudent, 15% maximum), rounded to the increment. If the increment requires an excessive correction, it suggests calibration. Two comparable negative performances suggest reviewing volume.
  A plateau is flagged after three comparable sessions without progress.
  At a block change the load comes from estimated 1RM, total kg × (1 + (last-set reps + final RIR) / 30) when eligible; for a single rep use total kg. The transition is limited to −20% / +7.5% of the preceding total.
  For pull-ups and dips the total is bodyweight (from Monitoraggio) plus added weight.
- Deload: half the sets rounded up, RIR 4, about −12% load, rest −30 s subject to the minimum. Automatic from week 3 when each of the 2 previous weeks has at least 2 performance drops, recovery or sleep ≤ 2/5 and at least 4 valid performances across 2 or more sessions. The user can choose «Scarica» (deload) or «Non scaricare» (skip it) in Recupero.
- Adaptive rest: +30 s after a negative session, with poor recovery, or when reps drop more than 20% from set 1 to set 2.
- Other states: «Sotto tono» (off day) keeps the reference; «Rientro» lightens sessions after a break; «Stop mentale» and «Causa incerta» do not lower loads; joint pain suspends guidance. Calves +1 set after 2 weeks of good recovery, if enabled in Personalizza B39.

WHAT CAN BE CHANGED, EASIEST FIRST
1. Built-in variants: Back squat, flyes, cable variants, incline bench, core alternatives, extra calf set, military press placement. Chosen from menus.
2. Same-role, same-muscle swap: change the name everywhere, the increment and note in Personalizza, and any instruction text in the session.
3. Remove an exercise: base sets (Calcoli column E) to 0 in its 24 rows. The card stays, shows as not planned and leaves volume and time totals.
4. Change sets, reps, RIR or rest: Calcoli columns E–I, per week, keeping the block alternation.
5. Exercise for different muscles: as above, plus updating the Volumi formulas.
6. Weighted bodyweight ↔ external load: Calcoli columns L (bodyweight) and AX (added weight), texts and notes.
7. Add an exercise: reuse a free slot (in Tirata, "Rematore supportato", Calcoli row 10, off in every week) and rename it. New cards, new sessions or a different cycle length are not recommended: they need new Calcoli rows, new cards in the logs and new checks. Suggest that only if there is no alternative, and explain the work.
8. Change the goal: keep the engine and rewrite the data. The parts to change are:
   - the exercises in the slots;
   - Calcoli columns E–I, AR, AS and AT, week by week;
   - block names, which are text in the formulas of the weekly headers in the logs (e.g. «Base e calibrazione»);
   - increments, notes and available minutes in Personalizza;
   - the Volumi mapping.
   Session tabs may be renamed only after checking text-based dependencies, links and rules.

ENGINE LIMITS
- 4 base sessions plus optional Spalle, 24 weeks, fixed slots: 9 in Tirata and Spinta, 6 in Gambe A and Gambe B, 3 in Spalle. Some slots have special logic. Check role, load units, dependencies, variants and back-offs before replacing an exercise.
- The agenda advances when the 4 base sessions are closed, not by calendar. With 3 training days a week, a program week averages about 9–10 days; check that this fits the user's goal. A session with every set at 0 counts as closed, but the bodyweight, recovery and sleep reminder depends on the leg sessions: test before suggesting it.
- At most 4 sets per exercise (Serie 1–4 columns). Reps are whole numbers from 0 to 50, RIR whole numbers from 0 to 10. The 1RM estimate uses sets with RIR 0–3 and reps + RIR up to 10.
- Progression: RIR-guided double progression with the smallest increment. It does not handle fixed 1RM percentages, velocity, time under tension or timed circuits; approximate them with rep ranges and RIR.
- Back-off rows take their load from the same week's main lift, at 80–95% of its total: row 9 from 7, 26 from 22, 728 from 727, and likewise in later weeks. Keep them paired.
- Slots with their own logic: 11–12 (cable variant), 16–17 (Bulgarian / Back squat), 21 and 36 (extra calf set), 23 and 727–729 (military press and Spalle), 24 and 799 (dips / flyes), 25 (incline bench), 29–30 and 823–825 (core), 7, 9 and 24 (added weight). For very different exercises prefer the other slots.
- The engine uses 4-week blocks (INT((week−1)/4)). A different RIR at the start of a block recalculates loads from estimated 1RM; a RIR change inside a block does not. A different rep range recalculates loads in any week.

TECHNICAL MAP
- Tabs:
  INIZIA QUI (home and agenda);
  Tirata, Gambe A, Spinta, Gambe B, Spalle (fac.) (logs);
  Cardio, Monitoraggio, Recupero, Rientro;
  Progressi, Massimali, Calcola 1RM;
  Personalizza (settings) and Opzioni (engine options and mid-cycle changes);
  Controllo;
  GUIDA;
  Tempi, Volumi, Muscoli, Rinnovo;
  Calcoli, Archivio and Storico (hidden: show them from the sheet list).
- Logs: one block per week. Tirata and Spinta every 75 rows from row 16, Gambe A and Gambe B every 51 rows from 16, Spalle every 30 rows from 12.
  Each card has: a title (static text, sometimes with an extra such as "· cambia variante ➡️"); a prescription (formula); validated inputs (kg, final RIR, sets 1–4, Sforzo, Tecnica, Nota / stato); an outcome (formula with a link) and "Prossima: X kg".
- Calcoli: one row per exercise per week.
  Rows 7–726, the four sessions: row = slot + 30 × (week − 1). Week-1 slots:
  7 weighted pull-ups · 8 barbell row · 9 pull-up back-off · 10 supported row (off) · 11 rear delt raises · 12 lateral raises · 13 biceps curl · 14 forearms · 15 cable crunch (Tirata) ·
  16 Bulgarian/Back squat · 17 hip thrust · 18 leg curl · 19 leg extension · 20 45° back extension · 21 standing calf raise ·
  22 bench press · 23 military press in Spinta (active only if chosen) · 24 weighted dips · 25 incline bench · 26 bench back-off · 27 lateral raises (Spinta) · 28 pushdown · 29 dragon flag · 30 cable crunch (Spinta) ·
  31 RDL · 32 leg extension · 33 leg curl · 34 adductor · 35 abductor · 36 seated calf raise.
  Rows 727–798: Spalle, 3 per week (military press, back-off, circuit). 799–822: flyes. 823–894: core alternatives, 3 per week. 895–918: optional circles.
- Calcoli columns you may change:
  C name (text);
  D role (label);
  E base sets (0 = off; some cells are formulas tied to a choice, e.g. incline bench or Back squat: edit the numbers inside the formula);
  F min reps;
  G max reps (formula =IF(CE…;MIN(max;F…+1);max): change both constants);
  H RIR;
  I base rest in seconds;
  AR max rest;
  AS seconds per set and AT transition and warm-up seconds (used by Tempi);
  L bodyweight and AX added weight (pull-ups and dips only).
  J and K read the increment and starting load from Personalizza: check which row each exercise reads, because some rows share it (back-offs use their main lift's row) and some Personalizza labels differ from the exercise name. Every other Calcoli column is the engine: do not touch it. Calcoli runs to column DT; CU:DS contains the weekly option matrix (CV:DS for the 24 weekly values), and DT contains helper cells. Verify the actual structure before editing.
- Personalizza: rows 7–36 starting kg (C), increment (D), note (E), known 1RM (F); rows 37–39 choices; 43–46 available minutes; 48–49 start date and first week; 54–55 back-offs; 58–72 shoulders, variants, Back squat, flyes, accessories.
- Opzioni: rows 7–22 are engine parameters, with the starting value in column B. Before the cycle starts you may change them in B. Once it has started, leave B alone and log the change in A43:C54 ("Modifiche a ciclo avviato": option, first week it applies, numbered as in the logs, and new value). For parameters supported by the change log, earlier weeks keep the old value. Other global inputs can still recalculate them. The hidden Storico tab can hold a manually saved values-only snapshot; it is not an automatic archive. Controllo rows 65–67 flag missing snapshots, detected recalculations, and engine or diary errors. Before changing global settings, retain a named version or private copy. Do not rewrite logged weeks. See STORICO.md in the repository.
- Volumi: each week has a 17-row muscle breakdown. Planned sets use Calcoli W and performed sets use BD, with circuits and variants handled by the actual formulas. Verify both summaries and the legend; Muscoli provides additional details.
- Exercise names appear in three ways:
  1. as static text in the logs (24 times), Calcoli C, Personalizza B, Volumi, Rinnovo, Controllo and INIZIA QUI;
  2. inside some formulas: card titles built as ="Alzate laterali · "&variant, and Massimali, which compares the exercise picked in menu B47 with main-lift names (e.g. "Trazioni zavorrate", "Dips zavorrate", "Bulgarian squat multipower");
  3. in menus: Massimali B47 lists the main lifts, sometimes under a short name such as «Military multipower». Progressi and Personalizza have the Bulgarian / Back squat menu.
  To rename: show hidden sheets, then use Edit → Find and replace on all sheets, matching case and with "Also search within formulas". Replace the full name, never a single word. Check the replacement count. Then update by hand the menu items that contain the name, because Find and replace does not change data validation. Finally reread notes that mention the old exercise.
- Texts compared by formulas: menu items and states, such as Dips, Croci, Bulgarian, Back squat, In Spinta, 5ª seduta, Saltata, Sotto tono, Rientro, Circuito, Solo cavo, Rotella, Crunch peso, Sbarra, Scarica, Non scaricare, Fatto and the Nota / stato items. Do not change them. If unavoidable, search all formulas, conditional formatting and validations and update them together.
- Formulas: the file uses Italian locale settings. The formula bar shows Italian function names and «;» as separator. Through the API write English names with «;». TEXT() formats use a decimal point, e.g. "0.0#". A LET variable name must not match an Italian function name.
- Quadro: preserve input validations; Automatic editing also supports other cases documented in the authoring prompt. Phones show the first 4 columns. Internal links look like #gid=<id>&range=A1; a copy of the file keeps the IDs.

SCIENTIFIC RULES
- Swap within the same movement pattern (horizontal or vertical push or pull, squat or lunge, hip hinge, isolation of the same area) and the same prime movers. Weigh stability, resistance profile and technical risk.
- Keep the role and its rep range: heavy low-rep work only on stable compound lifts with good technique; isolation and machines from 8–10 reps up.
- Volume: more weekly sets give more hypertrophy on average, with diminishing returns. Start from the current volume, change it gradually (a few sets per muscle per block) and use the configurable indirect-set coefficient in Opzioni, not as a physiological measurement.
- Frequency: distribute work according to goals, volume, recovery and availability. Two exposures can be practical, not a mandatory threshold.
- Effort: RIR 0–3 works for hypertrophy. Heavy main lifts usually stay at RIR 2–3; do not take technical lifts to failure.
- Rest: 2–4 minutes on compound lifts, 1–2 on isolation.
- Progression: pick equipment with a suitable smallest increment. If the increment is large relative to the load, use a wider rep range.
- If the goal stays the template's, keep the six-block structure and the RIR wave. If it changes, design a periodization that suits the new goal, week by week. Either way keep the push/pull and quad/hamstring balance unless I ask otherwise.
- Check in Tempi that each session fits the available minutes. If time is limited, retain goal-priority exercises and cut lower-value work first, regardless of category.
- Pain or medical conditions: do not diagnose; recommend a professional and suggest better-tolerated variants.

TRANSLATING THE WORKBOOK (OPTIONAL)
Only if I request an English workbook, translate my copy into English: tab names, headings, labels, instructions, notes, the GUIDA tab and the guide sections of INIZIA QUI, exercise names, menu items and the text that formulas display (card titles, prescriptions, outcome messages, warnings, link labels). The result must work exactly like the Italian original.
- Displayed text vs compared text. A text that is only displayed can be translated where it is. A text that formulas compare must change everywhere at once, or the logic breaks silently. That covers menu items (Sotto tono, Saltata, Rientro, Scarica, Non scaricare, Facile, Giusta, Molto dura, Pulita, Da migliorare, the Nota / stato items, Dips, Croci, Bulgarian, Back squat, In Spinta, 5ª seduta…) and status codes (MANCANO DATI, DATI NON VALIDI, VERIFICA DATI, OK, SALTATA, PARZIALE, Normale, Scarico, Fatto, Da fare…). Change it in all formulas on all tabs, in conditional formatting rules, in data validation lists and in values already entered in cells.
- Method: replace the quoted literal inside formulas, e.g. "Saltata" → "Skipped" including the quotes, so longer strings are not hit by accident. Then fix what a replace cannot: validation lists, conditional formatting and cell values.
- Watch for:
  - formulas that test a prefix with a fixed length, e.g. LEFT(AO7;11)="MICROCARICO" or LEFT(x;7)="SCARICO": update the length too;
  - texts built by joining pieces ("Serie "&n, "SETT. "&n);
  - codes that start with another code (SCARICO and SCARICO FATICOSO).
- Before each compared-text change, search every formula, rule and validation for the exact text. After the whole translation, compare the computed values of Calcoli, INIZIA QUI and every session against the values before: the only differences allowed are the translated words.
- Keep these exact labels for the optional shortcuts that recognize them in /sheets/:
  - "Altre settimane", the collapsible week calendar; Quadro shows its own translated label;
  - "Conferma Rientro →", the inline confirm button;
  - "Peso medio sett. 1" (Monitoraggio) and "Nuovo peso (kg)" / "Peso ciclo nuovo" (Rinnovo) are also labels recognized by the historical reader. Preserve or verify them and workbook dependencies when using that compatibility; they are not universal /sheets/ requirements.
  Week labels may become "WEEK 1" … "WEEK 24", because Quadro accepts SETT. or WEEK. Write timers as "Rest 3:00": Quadro's timer recognises rest, recovery, timer and cardio followed by a duration.
- Tab names: renaming a tab updates normal references automatically, and internal links use tab IDs, so they keep working. Conditional formatting reads Calcoli through text such as INDIRECT("Calcoli!BS3"): keep the names Calcoli and Archivio (both hidden), or update those rules.
- Locale: the file uses Italian settings (decimal comma). You may keep them. If you switch to an English locale, check number entry, TEXT() formats and dates afterwards.
- Units: keep kg unless I ask for lb. For lb, review smallest increments, starting loads and every kg limit in formulas and validations (e.g. 0–1000 kg loads, 30–350 kg bodyweight).
- Without direct access to the sheet, a full translation by hand is not realistic, because there are thousands of formulas. In that case translate only the texts that formulas do not compare: labels, instructions, notes, GUIDA, exercise names demonstrated not to participate in comparisons. Give me a short Italian–English glossary for the menus and messages that stay in Italian.
- Check: open every tab in Quadro at phone width. Make sure every menu opens and accepts a choice. Enter test data in week 1 of each session and check the outcome messages, "next load", the INIZIA QUI agenda and the deload decision in Recupero. Then delete the test data.

DO NOT
- Insert or delete rows or columns in the logs or in Calcoli.
- Rename tabs or move cards without verifying dependencies and obtaining approval for structural changes.
- Remove validation from inputs.
- Touch the engine columns.
- Change an Opzioni starting value after the cycle has started: use the "Modifiche a ciclo avviato" log. Do not rewrite logged weeks or describe manual snapshots as automatic.
- Add Apps Script, triggers, add-ons, external services or circular formulas to freeze history: the template must work with a plain Google Drive copy.
- Edit the public template.
- Re-import an .xlsx as a new sheet.
- Change texts that formulas compare without updating the comparisons.

PRIORITY: this is a reference for path B, not a second questionnaire. Follow the universal prompt's workflow, explain the model before template-specific questions and skip unnecessary questions if I want to keep it intact. Verify current workbook data, references, formulas and dependencies before editing. Ask about language/units only when relevant; do not automatically translate. For exceptional changes use the Opzioni log when the parameter is supported; manual snapshots are optional, not prerequisites for training. With fixed settings, demonstrate a reproducible defect before proposing structural history changes. Use the universal prompt for proportional testing and guided Quadro onboarding.
```

</details>

## Work offline

Open the workbook once online in the browser or installed web app you plan to use. The sheet menu shows **Available offline** when that installation has the app and a local copy. You can reopen the last workbook, navigate it, and edit it without a connection.

Excel files can be edited and exported offline. For a connected Google spreadsheet, the counter shows changes **on this device** until they can be sent. Quadro retries while it is open and sends the batch when the connection is back and Google access is valid. If access has expired, use **Reconnect Google**. Google formula results refresh when Google is reachable again. Wait for the save confirmation before switching devices or clearing site data.

## Development and hosting

Quadro is a static site hosted on GitHub Pages from the root of `main`. No build step or subscription is needed to run it. From the repository root, start a local preview:

```sh
python -m http.server 8769 --bind 127.0.0.1
```

Open [the local viewer](http://127.0.0.1:8769/sheets/). Local files and public links work without Google credentials. For connected Google Sheets, see [Google Cloud and deployment configuration](CONFIGURAZIONE.en.md). The published OAuth client remains subject to its Google access settings. For a fork, configure your own Google Cloud project.

- `sheets/` contains the viewer, workbook parser, and Google Sheets adapter.
- `google.js` handles Google authorization and API requests. `sw.js` caches the app shell for offline use.
- `test/` includes browser checks for mobile editing, navigation, and Google sync with mocked writes. The [user guide](sheets/README.en.md) lists the available browser-test options.

[user guide](sheets/README.en.md) · [Privacy notice](https://mattboxx.github.io/quadro-workout-sheet-viewer/privacy.html) · [Report an issue](https://github.com/Mattboxx/quadro-workout-sheet-viewer/issues)

[Versione italiana](README.md)
