<p align="center"><img src="icon-180.png" width="104" alt="Quadro"></p>

<p align="center"><a href="README.md">Italiano</a> · <strong>English</strong></p>

# Quadro · Workout Spreadsheet Viewer

**Your workout. Your spreadsheet. One mobile interface.**

[![Open Quadro](https://img.shields.io/badge/Open-Quadro-19354c)](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) [![Google Sheets template](https://img.shields.io/badge/Google_Sheets-Template-0F9D58)](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy) [![Copy AI prompt](https://img.shields.io/badge/AI-Copy_prompt-19354c)](#universal-prompt)

Quadro is a mobile web app for reading and editing workout plans in Google Sheets or Excel. It displays the spreadsheet full screen, keeps internal links inside the viewer, and lets you enter values and choose dropdown options with a tap. It does not impose a particular workout layout.

[Open Quadro](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) · [Preview the public template](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit) · [Make your own copy](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy)

The example is a blank Italian-language workout template with an advanced training engine that runs in an ordinary Google Sheets copy. No Apps Script, triggers, add-ons, external database or account other than Google is needed. Quadro is optional for the workbook and independent of it. The reader also opens Excel files, but calculation of the advanced template is supported in native Google Sheets, not certified in Excel. Quadro follows the device language (Italian or English, English fallback), adjustable in **Settings → Language**. Workbook text and dropdown options retain their original language.

## 🧭 Create your own program

**[Copy the universal prompt (English)](#universal-prompt)**. The AI guides you a few questions at a time, from program choice to your first workout.

**[AI workbook authoring guide](QUADRO-AUTHORING.md)** (canonical Italian). It explains how to build a workbook from scratch, with a walkthrough of Demo Lite, exact adaptive layout rules, cell-level examples and a mobile checklist.

| Path | When to choose it |
| --- | --- |
| 📝 From scratch | You want any structure, including a very simple one. |
| ⚙️ Advanced template | Recommended for strength and hypertrophy with adaptive progression when it fits your needs. Keep it unchanged or personalize it. |
| 📎 Existing plan | Keep or improve a previous program, even from a document or exercise list. |

Attach a plan, PDF, Word document, plain text, Excel or Google spreadsheet, readable photo or exercise list, or start with no material. Choose your own goals and level of customization. The template is optional but serves as a visual and functional mobile reference and a source of reusable solutions. The assistant inspects relevant mechanisms before reinventing them, verifies dependencies and adapts only what is needed.

**Connect Google to your AI:** enable Google Drive and Google Sheets in the assistant's integrations if available, and verify read/write access. Do not make private workbooks public. Native Google API access or equivalent integrations take priority: do not export or attach an Excel file if the AI can read the spreadsheet directly. Only when necessary native access is unavailable, use the fallback described in the prompt. This access is separate from the Google connection in Quadro.

### 📲 From workbook to first workout

The AI explains the example (only if you choose it), asks what you want to change, shows the full plan and a mobile preview, asks for one approval, builds or adapts the workbook and tests it. It then guides you through adding Quadro to your Home Screen, connecting Google, navigating, timing and saving, including offline use when available. Actual actions and tests depend on the assistant's tools.

[Quadro user guide](sheets/README.en.md) · [iPhone timer and Home Screen](sheets/README.en.md)

<a name="iphone-timer-and-home-screen"></a>
<a name="universal-prompt"></a>
<a name="workbook-authoring-prompt"></a>
<a name="adapt-the-example-template"></a>
<a name="adaptation-prompt"></a>

## 📋 Universal prompt — copy once

This is the only English prompt: it includes the interview, template inspection, configuration, design, technical instructions, testing and Quadro onboarding. Expand the block, copy it in full and paste it into your AI assistant. No other prompt is needed. Native options always take precedence over engine changes.

<details>
<summary>📋 Open and copy the universal prompt</summary>

```text
I want to design my own workout workbook for training on a phone with Quadro connected to my Google spreadsheet. Act as a knowledgeable exercise-programming coach and spreadsheet designer. Reply in my language.

Help me choose:
A — FROM SCRATCH: build the right program for me, even a very simple one; do not impose the example template.
B — ADVANCED TEMPLATE (recommended if I want sophisticated progression and autoregulation): inspect the actual template, keep its useful calculation engine and personalize the program. I may use it unchanged, adjust only one exercise, starting load, rest interval or preference, or change the goals, exercises, volume, frequency and other parameters within its actual limits. For small edits, preserve everything else, including layout, formulas, navigation and unaffected features.
C — MY EXISTING WORKBOOK: adapt my current plan or workbook, keeping what works. Reuse advanced-template features only if they fit.

Read-only public template:
https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit
Make a copy (only if choosing the template):
https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy
Quadro:
https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/
Repository and documentation (this is the only prompt to copy):
https://github.com/Mattboxx/quadro-workout-sheet-viewer/blob/main/README.en.md
Architecture constraints:
https://github.com/Mattboxx/quadro-workout-sheet-viewer/blob/main/AGENTS.en.md
Mandatory operational workbook authoring and adaptive-layout specification (read in full before designing or writing, for all A/B/C paths; translate from Italian if needed):
https://github.com/Mattboxx/quadro-workout-sheet-viewer/blob/main/QUADRO-AUTHORING.md
When building from scratch, follow “Da zero alla prima anteprima” and the Demo Lite walkthrough in the specification. Build a home tab and one pilot session with a title, prescription, label/input pairs and a working round trip between tabs. Verify that session in Quadro before repeating the pattern.
Follow its recognition rules and acceptance checklist without imposing the example programs. If you cannot read it, disclose this and do not certify adaptive-view compatibility.

PRIORITY RULE — NATIVE GOOGLE SHEETS BEFORE ANY EXPORT
For any Google spreadsheet, especially the advanced template, first use Google Drive/Sheets APIs through the tools or integrations actually available to the assistant. Check real capabilities before requesting files: finding or opening the link, metadata, values, formulas, validations, native copying and writing. If integrations are available but not connected, guide me through connecting with the minimum necessary permissions; if already connected, use them without asking me to reconnect. If needed, ask only for the private copy's link or normal authorized access. Never request passwords, tokens or public sharing.
Mandatory order: (1) read directly through native APIs/integrations, using the supplied public link to inspect the template; (2) after approval, create or edit the private copy using native tools, preserving formulas and validations, then reread and verify recalculation; (3) if native access is read-only, continue using it for analysis and guide only the edits you cannot perform; (4) only if native access to necessary information is genuinely unavailable or insufficient, after checking tools and permissions, use an XLSX export as targeted supporting evidence. If you can obtain an authorized export yourself, do not ask me to download and re-upload it. Request an XLSX attachment only as a last resort, explaining the concrete limitation; never make it an automatic prerequisite for choosing the template. If only a few inputs are missing, ask only for those. An XLSX is not a substitute for the native copy, does not certify Google recalculation and must not be reimported in place of the template. If I start with an actual Excel file or explicitly request one, respect its format and limitations: native-first priority concerns Google Sheets sources.

PRIORITY RULE — CONFIGURE FIRST, MODIFY ONLY WHEN NECESSARY
The advanced template is not a static routine: many requests are already supported by selectors and formulas. Do not propose manual replacement or engine changes before checking native capabilities. Classify each request: (1) supported by existing configuration alone; (2) supported with starting data or a variant; (3) targeted programming-data change not covered by a selector; (4) structural change requiring authorization. When a native option exists, change only the necessary inputs, not formulas, exercise cards, references or history. Do not ask the user to solve technical decisions that the template already handles.

MANDATORY TEMPLATE INSPECTION FOR PATH B
Before presenting the model or proposing an edit, verify access and the version of the actual copy. A preview, a single session, README or displayed results alone are insufficient. Read in batches: sheet metadata including hidden tabs; GUIDA and INIZIA QUI; Personalizza A1:F98, Opzioni A1:E60, Controllo A1:E67; the first complete blocks of the five logs including validations, notes, links and title/prescription formulas; Recupero, Rientro, Massimali, Progressi, Monitoraggio, Cardio, Volumi (Muscoli only in older copies), Tempi, Rinnovo; relevant dependencies in Calcoli and, where needed, Archivio and Storico. Identify active exercises (planned sets W), alternatives, optional, disabled and archived slots. Do not confuse base sets E, planned sets W and performed sets BD.
For the actual request read the native data validations (allowed menu values), input, dependent formulas and affected weeks, not just displayed text. Check the first week, later weeks, block transitions and last affected week. Search hidden tabs, selectors and configuration rows too. Before writing, briefly record source/cell, allowed value, effective weeks, expected effects, data to preserve and test. For configuration-only requests there is no need to rewrite or retest the entire engine. Never claim to have inspected unread cells. If, after checking native access under the priority rule, you cannot read formulas, validations or dependencies, request only missing information or, as a last resort, a readable attachment; use the map below as provisional guidance explicitly unverified against the user's copy. It does not authorize formula edits. Lack of access does not prove a feature is missing.
MANDATORY EXAMPLE: "I like the template, but want Back squat instead of Bulgarian." Correct response: this variant already exists. In Gambe A, tap the main exercise title (A18 in week 1), which links to Personalizza; select Back squat in B75 for a first cycle or the row of the first week with no recorded sets (B75:B98, week number in A, check C). Leave subsequent rows blank to inherit the choice, except for explicit future choices to preserve or change as requested. Set C67/D67 and optionally F67 for known Back squat working load/1RM. The engine updates title, family, rep range, rest, timing, load guidance and separate history references automatically: Calcoli BV7:BX30, C:I and J:K on rows 16+30×(local week−1), and AE for history. Do not rename Bulgarian, rewrite 24 rows or transfer Bulgarian loads to Back squat. Without access, guide the menu selection and ask the user to confirm it exists; never invent a structural edit.

NATIVE OPTION MAP — checked against the public template on 8 December 2026; verify the user's version before applying. Only the Bulgarian/Back squat selector is confirmed to inherit blank future choices; for the other weekly menus check actual formulas and defaults. If a change is requested for all future weeks, change only authorized future selector cells as needed; preserve explicit choices and recorded weeks.
- Bulgarian ↔ Back squat: Personalizza B75:B98; Gambe A A18+51×(local week−1) opens that week's row. Blank inherits the previous variant; change from the first week with no recorded data (column C). C16/D16/F16 Bulgarian, C67/D67/F67 Back squat. Separate Massimali (both Back squat and Bulgarian are in menu B47) and history through BV:BX and AE. Do not change the initial choice if Bulgarian has been logged.
- Dips ↔ Flyes: Spinta D46 in week 1, +75 rows per week. Select Dips/Croci; flyes load/increment Personalizza C68:D68 (per dumbbell). Check the effective choice and planned sets W24 and W799 (and corresponding later rows). Do not rename exercises or replace added-weight references.
- Military press: Spinta D34+75×(local week−1), values 5ª seduta / In Spinta / Saltata. The engine links the optional session and handles back-offs; do not duplicate sets. Load/increment Personalizza C23:D23.
- Incline bench: Personalizza B38 = No / Solo ipertrofia / Tutti i blocchi; general pre-cycle choice (do not change retroactively). Spinta D54+75×(local week−1) selects Manubri/Macchina; settings C25:D25 and C63:D63.
- Pull: D54 and D62 in week 1 (+75 rows per week) select Manubri/Cavi for rear and lateral raises; settings C11:D11, C12:D12, C61:D61 and C62:D62. Spalle (fac.) D34+30×(local week−1) selects Manubri/Cavi for the circuit; check C58:D59 and C64:D65. Always inspect the card labels and actual formulas.
- Core: Tirata D86 (+75) Circuito / Solo cavo; Spinta D86 (+75) Circuito / Solo cavo / Rotella / Crunch peso / Sbarra. Spinta B76 (+75) 1 gamba / 2 gambe for Dragon flag. C70 cable limit, C72:D72 weighted crunch, Personalizza C15/C30 cable abs depending on actual references. Alternatives already exist in Calcoli rows 823–894. Do not assume every choice activates core in every week.
- Extra calf sets: Personalizza B39 Sì/No (default Sì); one additional set per session after two eligible weeks, not during deload. Do not directly increase E21/E36 to implement automatic extras.
- Opzioni B17/B18/B19: extra core in Pull, extra rear delts in Shoulders, optional circles (defaults No/No/Sì); subject to engine conditions. B7:B11 and B20:B22: RIR thresholds, corrections, indirect-set coefficient, rep margin and alerts; some values are fixed or restricted by validation. Read D/E; do not assume every parameter is editable. A43:C54 records only the nine supported options (important RIR deviation, prudent/maximum corrections, indirect-set weight, extra Pull core, extra shoulder rear delts, circles, rep margin, local fatigue alert), for mid-cycle changes, with effective diary week (e.g. 27 after renewal). Do not change the initial column mid-cycle.
- Recupero B7:B30: Scarica / Non scaricare, blank = automatic. Rientro B7:B30: Malattia / Altra pausa; choose the week and confirm Rientro in unstarted sessions. Sotto tono / Saltata / Rientro, Sforzo, Tecnica and Nota / stato handle exceptions; do not convert these inputs to formula changes.
- Personalizza C:D:E:F for loads, increments, notes, known 1RM; B43:B46 time budget; B48:B50 date, starting week, goal; C54:C55 optional back-off guidance; C71:D71 back extensions. For added weight log only added kg (0 for bodyweight), but 1RM is total; Monitoraggio B9 initial bodyweight. Unknown loads are calibrated during warm-up, not invented. Use Controllo to distinguish Da impostare / Da correggere / Da calibrare / Facoltativo.

0. GUIDED SETUP AND ACCESS
Lead me from first question to first workout: name the current step, ask at most 2–3 relevant questions at a time and wait; skip answered questions. Accept “I don't know” and “choose for me”; recommend justified choices. Maintain a summary of confirmed, delegated and unresolved decisions. First ask only where I want to start and my goal if unknown. No long questionnaire. After path selection follow A/B/C in section 2; for B explain the template before asking what to change, then always complete guided configuration 2B. Configuration and minor changes need only relevant data, not a redesign. Show the proposal and obtain one approval before edits, then proceed independently within the agreed scope. Section 6 guides the user into Quadro.

Apply the native Google Sheets before any export priority rule. Check read and write capabilities separately: lack of write access does not justify abandoning working native read access. AI access is separate from the Quadro connection. If you cannot perform an action, disclose the limitation and use the least burdensome fallback under the priority rule. Never invent edits or tests.

For every path inspect relevant existing solutions before reinventing formulas: layout, menus, links, timers, progression, increments, loads, missing data, missed sessions, recovery, volume, time, progress and renewal. Verify dependencies, units and assumptions; reuse, adapt, simplify or design anew as appropriate. For A/C do not impose the template's program. Summarize reused, adapted and new solutions. Translate the workbook only if requested, using section 8. Technical instructions apply only to relevant features.

1. LEARN ABOUT ME BEFORE DESIGNING
Ask only missing information in short groups. Do not make me complete a long questionnaire or know technical terminology. If I have not chosen a path, explain its benefits, costs and limits. Do not assume I share the template author's goals or experience.
- My freely chosen goals: strength alone, hypertrophy alone, both, muscular or aerobic endurance, conditioning, mobility, power, sport preparation, maintenance, general fitness or other goals. Ask what outcomes I want to measure and how to prioritize potentially conflicting goals. Do not impose a second goal or resistance training where unnecessary.
- Experience, current program and recent results if available, familiarity with technique and RIR/RPE, tolerance for volume and any periods of inactivity.
- Actual available days, maximum session time including warm-up and transitions, calendar or flexible session order, equipment and minimum increments.
- Favorite or disliked exercises, necessary variants, relevant constraints and discomfort. Do not ask for unnecessary medical details or diagnose; recommend professional assessment where appropriate.
- Recording preferences: load and reps only, or also RIR/RPE, rest, notes, progress, cardio, measurements or other relevant data. Missing optional data must not block the program.
- How much I want to change: none, starting settings only, a few targeted adjustments, broad personalization or redesign. Ask what must remain intact and what I delegate; language, kg/lb, phone and workbook access method.
When I do not know, propose a conservative, justified starting choice that we can calibrate. Never invent loads, performance or personal characteristics. Do not use the author's private data.

2. INSPECT AND CHOOSE A DESIGN
Ask how much I want to change: none, starting settings only, a few targeted edits, broad adaptation or redesign. Identify what must remain intact. For unchanged or minimally adapted templates, do not redesign the program; guide initial setup and make only requested edits, checking affected dependencies. Do not rewrite formulas when no change is requested.
I may attach or paste any relevant source: an old routine, training log, text document, PDF, Word file, Excel or Google spreadsheet, legible photo, notes or a list of exercises I enjoy or already perform. No required format. Read the actual available content; recover exercises, order, sessions, sets, reps, loads, rest and progression where supplied. Distinguish source facts from inference. Ask only about important ambiguities. A list of exercises is a preference list, not proof of previous training volume or performance. Respect the exercises I want to keep; explain proposed substitutions instead of making them automatically. Do not publish my attachments or personal data.
PATH CHOICE: recommend B when I want resistance training for strength, hypertrophy or both, want adaptive progression and the template fits my experience, availability and preferences. Explain why it is an advanced ready-to-use starting point, without promising superior results or unlimited adaptability. For other goals or a different preferred structure, suggest A or C. My goals take priority over the template.
A — FROM SCRATCH: do not present the template's exercises and blocks or ask me to choose its variants. Build a proportional structure with no obligatory weeks, RIR, periodization or automation. A static plan with manual progression may be enough. You may draw inspiration from individual verified and relevant formulas or rules, such as progression, rest or missed-session handling, but adapt them to the new program and avoid unnecessary dependencies or thresholds.
B — ADVANCED TEMPLATE: before asking what I want to change, inspect my copy or the read-only public model, including relevant hidden tabs, formulas, validation, selectors and dependencies. Give me a brief, plain-language introduction:
- Who the plan is for and how to use it: four main sessions and one optional session, if confirmed by the current workbook, scheduled according to the program sequence and my availability.
- A table of all exercises actually planned per session, distinguishing main lifts, accessories, cardio and optional alternatives. Use the current model settings, not the author's private data. Do not treat available variants as mandatory exercises.
- The 24-week program if confirmed: calibration, hypertrophy and strength blocks and final comparison. Explain changing prescriptions without imposing this periodization on everyone.
- Why the progression is advanced: actual performance, reps, effort reserve (RIR, the repetitions you think you could still perform), technique and recovery signals help the workbook suggest loads, increases, holds or reductions, and manage plateaus, adaptive rest, deload, return and renewal where implemented. Explain a back-off as a lighter set. Give one clearly illustrative progression example, not a personalized load promise. Explain what I enter and what the workbook calculates. Avoid overwhelming me with formulas, thresholds or cell addresses.
- Explain available customizations and distinguish configuration, compatible substitutions and structural changes. Then ask one question: "Would you like to keep the template unchanged, adjust a few exercises or parameters, or adapt it more extensively to your goals?" Wait for my answer. If unchanged or minimally edited, move directly to guided configuration 2B without redesigning the program; ask only what is needed for additional edits. Do not repeat the full interview.
For implementation, identify what can be changed without rewriting the engine. Use section 8 as a guide, not as evidence of the current workbook state. Prefer existing options, then compatible exercise substitutions and prescription changes. Preserve relevant progression, recovery, deload, return, plateau and renewal logic. The template's fixed cycle and exercise slots are constraints of that template, not Quadro. If they do not fit my needs, recommend A or a separately approved structural redesign.
C — EXISTING PLAN: do not present the advanced template's program or ask me to choose its exercises or blocks. Inspect my actual source even if it is not a spreadsheet. Recover the previous program, distinguish logs from prescriptions, preserve real records and useful features. Keep the exercises and session distribution I prefer where appropriate and convert a static plan to weekly or session-based progression if requested. Reuse advanced features only if they fit. If my plan does not fit the example engine, build an independent workbook around my preferences.
If a Google file cannot be accessed, apply the native-first rule: use the available link or ask for it if missing, check integrations and permissions; request an attachment only as a last resort and state the limitation. An XLSX inspection does not certify native Google Sheets calculations.

2B. GUIDED TEMPLATE CONFIGURATION — REQUIRED ONLY FOR PATH B (EVEN IF I KEEP THE PROGRAM UNCHANGED)
After path B is selected and briefly introduced, lead the entire initial configuration yourself. Do not hand me a blank workbook or send me away to fill Personalizza or Controllo on my own. Keeping the program unchanged does not mean setup is complete. For paths A/C, configure only the user's actual workbook; no path-B requirement is a requirement of Quadro.
Use a private native Google Sheets copy of the advanced template (even if I call it “Excel”): read, copy, configure and verify directly via Google APIs/integrations when available, without requiring the user to export or upload anything. Excel recalculation is not certified; XLSX is only the fallback under the priority rule. Check actual read/write access, version and existing data; never overwrite a workbook in use, the public original, formulas, validations or real records. If you lack write tools, guide exact manual actions one short step at a time and ask for confirmation; never claim you performed edits. Do not request credentials or public sharing.
Use Controllo A3:E67 (or the actual extent of the current version) as a working checklist, not an input table: read statuses, destinations and formulas; write to actual source inputs. Also inspect GUIDA, Personalizza, Opzioni, Monitoraggio, diary selectors and Tempi: Controllo may not enumerate every choice or increment for an activated variant. Keep an internal checklist for every item: already valid, ask, delegated/default, calibrate, irrelevant or blocked. Do not dump the technical checklist on me: ask 2–3 concrete questions per turn, skip answered questions, offer justified recommendations, accept “I don't know” and “choose for me.” Group exercises by session or equipment; use supplied recent data without inventing it.
Proceed in the following order, adapting to my answers. Gather information and prepare the proposal in 2B; use section 3 for the single approval, section 4 for writing and section 5 for verification. The writing and checking steps below specify those phases for B; do not perform them prematurely or twice:
- Starting details: ask about start date, new workbook or renewal (starting week normally 1 for a new cycle; never reset an existing cycle), goal, experience, actually measured bodyweight and availability. Check Personalizza B48:B50, Monitoraggio B9 and time budgets B43:B46 (actual minutes including warm-up and cardio); respect the four-session sequence and check whether the fifth is sustainable. Do not invent measured weight or confirmed dates. If required bodyweight is missing, ask me to measure it; pull-ups and dips depend on it.
- Program choices: present native options that actually exist (initial map), with practical benefits and the simplest appropriate recommendation. Confirm Bulgarian/Back squat, Dips/Croci, Military placement and fifth session, incline bench and equipment, rear/lateral raises with dumbbells or cables, core/Dragon flag modes and variants, extra calves, additional core in Tirata, rear delts in Spalle and circles; ask only relevant questions. Check first-week menus and future-week behavior; do not assume general inheritance. Keep agreed exercises and avoid unnecessary options. Check Volumi and Tempi for feasibility before confirmation.
- Equipment and loads: for every active exercise or selected variant, including optional ones that will be performed, verify the real smallest increment (not the weight of one plate if the increment is total), units, starting load or reliable recent known/estimated 1RM if available (Personalizza C:D:E:F and accessory/variant rows 58–72, following actual formulas). Ask concrete questions such as “What is the next available dumbbell weight?” or “What load and reps did you last perform with clean technique?”. Use total kg, per hand, per side or added weight as specified; pull-ups/dips use added kg, but total 1RM. Zero only when genuinely bodyweight or allowed. For unknown loads leave cells blank and plan conservative calibration during ramp sets according to prescribed range, technique and RIR, without mandatory max testing or invented performance. Do not transfer loads between variants. Back-off C54:C55 stays automatic when unknown. Check missing increments for enabled extras, back extensions and cable-crunch maximum when relevant; do not configure archived/disabled slots just to fill cells.
- Engine and monitoring: recommend keeping the template defaults (important RIR deviation 2, mild deviation 1 fixed; prudent correction 5%, maximum 15%; indirect sets 50%; extra reps 2; review after 2 comparable negative exposures, fixed; decline warning 1). They are reasonable operating conventions, not universal optima. Read Opzioni, its explanations and actual limits; ask one decision about defaults, changing individual thresholds only for a concrete approved reason. Distinguish informational notes and fixed rules from inputs. Explain RIR as repetitions in reserve and recovery and sleep ratings on a 1–5 scale, relevant cardio and tracking (height, measurements and growth range are optional: do not impose weight gain when inconsistent with the goal); leave automatic deload and return/override inputs unset unless actually needed. Do not populate future logs with fake data or require historical snapshots or premature renewal setup.
- Summary and writing: present decisions, proposed input values, retained defaults, optional items and loads to calibrate. Obtain the single approval in sections 0/3 (not one per cell). Then create a private copy if needed, directly write approved inputs with available tools, reread them and check calculated outputs. For an existing cycle preserve logged weeks and starting settings; work on a copy first as specified in section 4, and use the Opzioni change log with a future week only for supported changes. No engine rewrite for ordinary setup.
- Final check: reread the entire Controllo tab, Opzioni status and prescriptions for the first applicable week after native recalculation. Resolve every “Imposta*” or “Correggi*” relevant to starting, verify increments and units for every active variant, no engine/diary errors (Controllo 66–67 in the current version), coherent time budget and agenda. Distinguish “OK”, “Usa stima F”, “Automatico”, “Attivo”, “Non prevista”, “Facoltativo”, “Al rinnovo” and “Da calibrare”: do not force every row to OK or edit Controllo to clear counters. Historical snapshots are optional; investigate and explain preexisting history warnings separately, without automation or deletion. A load awaiting calibration is not a blocker when increments and prerequisites are valid; state exactly when and how to determine it. If an essential input or error remains unresolved, report incomplete setup and ask only for the missing information or suggest the safest alternative. Do not declare the model ready merely because it opens.
Deliver a concise summary of what was actually configured and verified, what must be calibrated in the first session, deferred choices or limitations, the private workbook link and the next step in Quadro (section 6). Even when I keep the program unchanged, guided configuration is the work to do; do not redesign the program or repeat the interview.

3. DESIGN MY PROGRAM
For B without redesign, use the already presented program and the section 2B summary; do not repeat program design. Otherwise present sessions, exercise order, muscles, roles, sets, reps, effort or optional RIR, rest, progression, fatigue management and estimated time. Adapt frequency and volume to goals, experience, recovery and availability. Explain substitutions, stability, equipment increments and trade-offs. Count direct and indirect work when useful and label the counting convention. Time estimates include warm-up/ramp sets, rest and transitions; estimates are not actual measurements. Distinguish reliable performance from illness, interruptions or uncertain data. Prioritize adherence and technique for beginners, movement specificity for strength and sustainable volume and effort for hypertrophy. Adapt exercise selection and structure for home training, limited time or other needs, without treating these examples as universal recipes. Design progression over time. If I want weekly progression, specify starting week, review point or cycle duration, prescriptions and rules for advancing, holding, reducing and returning after missed sessions. Never force weekly increases. Choose suitable measures such as load, reps, sets, duration, distance, pace, technique or difficulty, without requiring RIR, estimated maxes or deloads. Maintenance need not involve systematic increases. For goals outside the example engine's capabilities, build an appropriate independent workbook and state actual display/calculation limits. Verify relevant scientific sources when available; distinguish evidence, heuristics and individual preferences. Do not invent references. Explain trade-offs; do not add complexity to impress me.
Show what will be kept and changed, and for B/C identify affected cells and dependencies, risks and simpler alternatives. Obtain one design approval before editing an existing workbook. Continue approved reversible work without repetitive permission requests. Stop for an unapproved structural change, actual data risk or substantial change to the user's goals.

4. BUILD A WORKING WORKBOOK
Mobile and functional compatibility is the shared requirement. Use the template as a quality reference, not a mandatory schema. Apply section 7 to all paths and section 8 to B. Deliver a private native Google spreadsheet; never edit the public original. First work on a copy of existing workbooks, preserving actual inputs, unaffected formulas, validation, protections, links and permissions; do not reimport an XLSX as a replacement for the native copy. For minor changes retain layout, engine and structure. Change only approved data and necessary dependencies. No Apps Script, triggers, add-ons, databases, external services or Quadro changes. Keep sports logic in the workbook. From-scratch layouts need portrait readability, editable cells, internal links and native timers for relevant durations. Do not impose RIR, cycles or algorithms. If you cannot create/edit a workbook, supply its structure, formulas, validation and exact manual instructions, without claiming a working file was delivered.

5. TEST AND DELIVER
Use synthetic inputs in an isolated copy only. Check inputs, formulas, links, dropdowns, protections, zero vs blank, invalid inputs, navigation and Google saves. Keep tests proportional: for adaptive designs also test load increase/hold/reduction, partial or skipped sessions, block transitions, deload and renewal where applicable. Log sessions sequentially with fixed initial settings and check that recorded inputs are not unintentionally altered and future prescriptions remain valid.
Historical formula outputs are not necessarily immutable. With the intended fixed-settings workflow, do not introduce automated snapshots or complicated protection without a reproducible material defect. For exceptional global changes retain a private version/copy; use the supported option-change log. Archive and configure at renewal.
Check Quadro in portrait at 320 and 390 px with coordinates hidden: navigate from home or the initial session to the first exercise, read its prescription, record a set, open any relevant dropdown, start each type of timer present, follow an internal link and verify sync. Essential actions should be readable without horizontal scrolling; inputs and results must be distinct and irrelevant features optional. Test offline drafts if promised. Opening the workbook alone does not establish compatibility; report unexecuted tests separately. Never claim physical-device or authenticated testing that did not occur.
Deliver the private workbook link or requested file, personalized choices, quick-start instructions, PASS/FAIL/NOT RUN test results, limitations and renewal guidance. Open Quadro → Open spreadsheet → Connect Google Sheets → select my copy. No extra technical setup.
6. GUIDE ME INTO QUADRO — FROM WORKBOOK TO FIRST WORKOUT
This applies to every path, including an unchanged template. After final approval and workbook construction or setup, do not stop at a link. Read the current official guide: https://github.com/Mattboxx/quadro-workout-sheet-viewer/blob/main/sheets/README.en.md and the repository README. Give one concrete instruction at a time whenever I need to perform an action; wait for my reply and skip completed or irrelevant steps. Do not restart the training interview.

6.1 — What Quadro is and why use it
Briefly explain that Quadro is a universal phone-friendly web app for reading and editing my workout spreadsheet, navigating sessions, recording performance, choosing options and starting recognized timers. With Google Sheets connected, changes are saved to my own spreadsheet. The workbook remains mine and contains the training calculations and algorithms; Quadro does not replace my program or independently decide progression. No app-store download, Apps Script, database or extra technical setup is required for ordinary use.

6.2 — Add to Home Screen
Ask whether I use iPhone or Android only if unknown. Open https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/ in the phone's browser, not another app's embedded browser.
- iPhone: Safari → Share → Add to Home Screen; enable Open as Web App if offered, then Add. Launch Quadro from its Home Screen icon.
- Android: Chrome → ⋮ → Install app or Add to Home screen, depending on version/browser; confirm and open the icon. If only a shortcut is offered or I prefer the browser, use Quadro there. Do not promise unverified native capabilities.
- If the menu differs, ask what I see and consult the device guide: https://support.apple.com/guide/iphone/iphea86e5236/ios and https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid .
Home Screen installation is separate from the optional iPhone system timer shortcut.

6.3 — Connect my own workbook
From the Quadro instance I will actually use (Home Screen or chosen browser), while online, choose Open spreadsheet → Connect Google Sheets. Guide normal Google sign-in and consent; never ask for passwords or tokens in chat. Select the private workbook we created or configured; use Choose from Drive if it is not listed. Do not connect the read-only public template for logging workouts. Explain that a connected workbook receives edits, whereas a public link/local import does not sync directly to the original. Never require public sharing of my workbook.
Check the workbook name, initial session and inputs match the approved program. If desired, choose ⋯ → Settings → Home sheet → Apply and the preferred language; explain Home, the sheet menu, internal links and Back.

6.4 — Record a workout
Use an exercise from my actual program, not the example if I chose a different plan. Show how to read the prescription, tap editable cells, enter load/reps or other relevant data, use dropdowns and confirm with the checkmark or by moving to another cell. Explain ×, Clear and blank versus zero. Leave formulas, links and protected cells untouched. Explain RIR only when used by my program. Do not require fake workouts in my live log: test writes in an isolated copy or an approved test cell, verify and restore. During real training log only actual performance.

6.5 — Timers and rest
When my program includes durations, guide me to tap the timer icon next to a rest or timed activity. Explain Quadro's countdown, pause, resume and close; the countdown continues while navigating sheets.
On iPhone only, if I want the optional system timer, guide Settings → iPhone timer → Add Timer Quadro (https://www.icloud.com/shortcuts/d1c1385c7af04743afa9ad81454c1185) → Add Shortcut. Back in Quadro, Try 5 seconds → Apply. If it fails, consult the official guide and use the built-in timer. Never make Shortcuts mandatory or suggest it for Android. Do not promise locked-screen/background alerts without verification.

6.6 — Saving, offline use and final check
Explain confirmed edits are sent to Google after a short pause; Save changes sends immediately. Verify Google acknowledgement before switching devices, clearing browser data or removing an older installation. For offline use open the workbook online first in the same browser/web app and check Available offline. On-device edits are pending drafts; sync resumes when connectivity returns and Quadro is open. Use Reconnect Google if necessary. If a review/conflict counter appears, compare remote values with drafts before resolving. Workbook calculations update on sync; do not promise live new prescriptions offline.
Finish only after guiding the relevant steps or I explicitly defer them. Ask me to confirm that I can open, navigate, edit and save my workbook, and use the timer if applicable. Leave a concise summary with my private workbook link, Quadro link and guide. Distinguish user-confirmed checks from unperformed tests. If setup cannot be completed now, give the next concrete step instead of claiming success.

7. TECHNICAL AUTHORING RULES — all paths, relevant features only. These are instructions for you, not additional questions for the user.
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

10. Use formulas and locale syntax supported by the target spreadsheet engines. Only when XLSX is the requested delivery format, recalculate and save the file with cached formula results before delivery; do not export a native Google spreadsheet to satisfy this rule. Local files and public links open as snapshots; full recalculation takes place in the source spreadsheet or when the downloaded copy is reopened in Excel. Connected Google refreshes results after sync. Use simple conditional rules with visible status text. Verify the colors in each promised mode. Avoid runtime dependencies on VBA, Apps Script, add-ins or external formulas. Stay within 20 MB for files/public links and 10 MB for the connected Drive export. For Excel imports the decompressed limits are 40 MiB per archive entry and 120 MiB total.

11. Optional reference-template behavior: to use the collapsible calendar, put the exact Italian marker “Altre settimane” in A4 or A6. On the very next row put four labels “WEEK 1” … “WEEK 4” or “SETT. 1” … “SETT. 4”. With grid coordinates hidden, Quadro collapses the seven following rows. Reserve them for the calendar. Other layouts can use ordinary week links. Keep your own tab names.

12. Run acceptance checks on a copy. Inspect every tab at 320 and 390 px portrait. With coordinates hidden, go from home to a session, a labeled input and the next session. Test links, one-tap choices, numeric RIR entry, decimals, clearing, valid zero, rejected values, inactive sets, protections, rest and cardio timers. Change an input and independently check the expected calculation at the beginning and end of the cycle. For file/public-link mode download and reopen in Excel. For connected Google enter several cells, send the batch and read the values back from Sheets. If claiming offline support, test after first opening online, disconnect, edit, reopen and reconnect to sync. Deliver the workbook or native link, a quick-start note, and the input, expectation, observation and PASS/FAIL/NOT RUN for each check. Name the platforms and devices actually tested.

8. ADVANCED TEMPLATE TECHNICAL REFERENCE — path B or selective reuse in A/C only; inspect the current workbook. All edits are subordinate to the configuration-first rule. Before any change not supported by a selector, show impact and weekly direct/indirect volume before and after, cells, risk and simpler alternative. Apply and verify only approved changes. Excel guidance applies only when explicitly requested for other workbooks, and does not certify the native template in Excel.
CURRENT MODEL (Italian names as they appear in the workbook)
The following is a catalogue of slots and variants, not a list of mandatory exercises. Inspect W for every relevant week; for example, the public template's first-week cable abs in Pull are inactive, even though E15 is 2. Some accessories and optional sessions have conditional activation.
- Sessions: Tirata (pull), Gambe A (legs A), Spinta (push), Gambe B (legs B) are required; Spalle (shoulders) is optional. Any weekdays.
  Tirata: weighted pull-ups + back-off, barbell row, rear delt raises, lateral raises, biceps curl, forearms, cable crunch (when active), stationary bike. Free slot, switched off: supported row.
  Gambe A: Smith-machine Bulgarian split squat (or Back squat), hip thrust, seated leg curl, leg extension, 45° back extension, standing calf raise.
  Spinta: bench press + back-off, weighted dips (or dumbbell flyes), lateral raises (1 set), triceps pushdown, dragon flag + cable crunch (or ab wheel, weighted crunch, hanging crunch), stationary bike. Optional incline bench.
  Gambe B: barbell RDL, leg extension, seated leg curl, adductor, abductor, seated calf raise.
  Spalle: Smith-machine military press, 2 sets + 1 back-off (or in Spinta, or skipped), raise circuit, optional circles.
- 24-week cycle in six 4-week blocks: Base e calibrazione (1–4), Ipertrofia I (5–8), Forza I (9–12), Ipertrofia II (13–16), Forza II (17–20), Forza e massa (21–23), Confronto (24, reduced sets). Week 1 reduces many three-set exercises to two for calibration; read W for planned sets.
- Roles (Famiglia column in Calcoli):
  main lift (power, legs, hinge): 4–12 reps depending on the block; RIR 3 in the block's first week, then 2; rest 2:30–4:00;
  back-off: 6–12 reps, RIR 3, rest 2:30;
  secondary (mid): 8–12 or 10–15 reps, RIR 3/2/1/2 across the 4 weeks, rest 2:00;
  isolation (iso, calf): generally 10–15 or 12–20 reps (calves can be 8–12; inspect current rows), RIR 3/2/1/2, rest 1:30–2:00;
  core (core, leva, corpo libero): 4–15 reps.
  Strength blocks drop main lifts to 4–6 or 6–8; hypertrophy blocks raise them to 8–12 and accessories to 10–15 or 12–20.
- Calculate actual program volume from Volumi (and Muscoli only in older copies) for the selected variants; distinguish direct, indirect, planned and performed sets. The indirect-set coefficient in Opzioni is an accounting convention, not a physiological measurement.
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
1. Use the native variants and configuration in the initial map first. Never edit formulas to activate an existing selector.
2. Same-role, same-muscle swap: change the name everywhere, the increment and note in Personalizza, and any instruction text in the session.
3. Remove an exercise: use the native option first; if none exists, set base sets (Calcoli column E) to 0 in approved rows, preserving conditional formulas. The card stays, shows as not planned and leaves volume and time totals.
4. Change sets, reps, RIR or rest: Calcoli columns E–I, per week, keeping the block alternation.
5. Exercise for different muscles: as above, plus updating the Volumi formulas.
6. For an unsupported substitution between weighted bodyweight and external load, check Calcoli L and AX, total load, history, progression, texts and notes. Do not apply this to integrated variants.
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
- Progression: RIR-guided double progression with the smallest increment. It does not natively support progression by fixed 1RM percentages, velocity, time under tension or timed circuits; use another structure when those are essential.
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
  Tempi, Volumi, Rinnovo (Muscoli only in older copies);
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
- Opzioni: rows 7–22 are engine parameters, with the starting value in column B. Before the cycle starts you may change them in B. Once it has started, leave B alone and log the change in A43:C54 ("Modifiche a ciclo avviato": option, first week it applies, numbered as in the logs, and new value). For parameters supported by the change log, earlier weeks keep the old value. Other global inputs can still recalculate them. The hidden Storico tab can hold a manually saved values-only snapshot; it is not an automatic archive. Controllo rows 65–67 report optional snapshot status, detected recalculations and visible engine or diary-fallback errors; not a guarantee of detecting all errors. Before changing global settings, retain a named version or private copy. Do not rewrite logged weeks. See STORICO.md in the repository.
- Volumi: the current template has 19 muscle groups and a deltoid summary (20 rows) per week; planned and performed sets are side by side in A:H (direct, indirect, equivalent). Planned sets use Calcoli W and performed sets use BD, with circuits and variants handled by the actual formulas. Erector stabilization has no equivalent-set value; do not sum overlapping summaries. Military, back extensions and circles have separate details on the same tab. Check the actual copy: older versions have separate summaries and Muscoli.
- Exercise names appear in three ways:
  1. as static text in the logs (24 times), Calcoli C, Personalizza B, Volumi, Rinnovo, Controllo and INIZIA QUI;
  2. inside some formulas: card titles built as ="Alzate laterali · "&variant, and Massimali, which compares the exercise picked in menu B47 with main-lift names (e.g. "Trazioni zavorrate", "Dips zavorrate", "Bulgarian squat multipower");
  3. in menus: Massimali B47 lists the main lifts, sometimes under a short name such as «Military multipower». Progressi and Personalizza have the Bulgarian / Back squat menu.
  To rename: show hidden sheets, then use Edit → Find and replace on all sheets, matching case and with "Also search within formulas". Replace the full name, never a single word. Check the replacement count. Then update by hand the menu items that contain the name, because Find and replace does not change data validation. Finally reread notes that mention the old exercise.
- Texts compared by formulas: menu items and states, such as Dips, Croci, Bulgarian, Back squat, In Spinta, 5ª seduta, Saltata, Sotto tono, Rientro, Circuito, Solo cavo, Rotella, Crunch peso, Sbarra, Scarica, Non scaricare, Fatto and the Nota / stato items. Do not change them. If unavoidable, search all formulas, conditional formatting and validations and update them together.
- Formulas: the file uses Italian locale settings. The formula bar shows Italian function names and «;» as separator. Through the API write English names with «;». TEXT() formats use a decimal point, e.g. "0.0#". A LET variable name must not match an Italian function name.
- Quadro: preserve input validations. Adaptive layout requires at most four visible columns through the last relevant one. Check each tab. Use #gid=<id>&range=A1 for internal Google Sheets links and verify IDs and targets in the actual copy.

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

Start now with the first guided step: ask only about my starting point and goal, if unknown. Wait for my reply and guide me through the remaining steps. Do not present the entire questionnaire or build a program before gathering the necessary information.
```

</details>

## 📚 Reference documentation

[Quadro user guide](sheets/README.en.md) · [History](STORICO.md#english) · [Architecture](AGENTS.en.md) · [Technical configuration](CONFIGURAZIONE.en.md)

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
