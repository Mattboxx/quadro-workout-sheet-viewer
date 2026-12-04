# Quadro · Workout Spreadsheet Viewer

Quadro is a mobile-friendly viewer and editor for workout plans built in Google Sheets or Excel. It opens the spreadsheet as a full-screen grid, keeps internal links inside the viewer, and lets you enter values or choose from dropdowns with a tap. It works with your own workbook layouts.

[Open Quadro](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) · [Preview the example workout template](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit?usp=drivesdk) · [Make your own copy](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy)

The example is a blank, Italian-language workout template. Sign in to Google to make your own copy. Quadro supports English and Italian. It follows your device language by default, with English as the fallback. Change this under **Settings → Language**. Workbook text and dropdown options come from the original spreadsheet.

**Building a plan with an AI assistant?** [Copy the workbook-authoring prompt](#workbook-authoring-prompt). Italian and English versions are included.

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

Copy one block into your assistant, fill in the first three lines and attach your plan if you have one. Both prompts use the [blank workout template](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy) as a layout reference. Each works on its own. Quadro reads ordinary spreadsheet cells, so your program can have different exercises, tab names, languages and cycle lengths.

<details open>
<summary>Italiano · Prompt da copiare</summary>

```text
Il mio programma, le mie preferenze e gli eventuali file di partenza: […]
Formato da consegnare (Excel .xlsx, Google Fogli nativo o entrambi): […]
Lingua, unità, dispositivo e modalità d’uso (file, link pubblico o Google collegato): […]

Crea o adatta la mia scheda perché possa usarla in palestra da Quadro, con il telefono in verticale. Consegnami il foglio funzionante. Aprilo qui per il collaudo:
https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/
Riferimento facoltativo per vedere come sono organizzate le celle:
https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy
Mantieni esercizi, frequenza, progressioni e terminologia del mio programma salvo modifiche richieste. Se parti da un diario esistente, lavora su una copia e verifica che dati, formule, convalide e collegamenti preesistenti siano preservati. Per una copia distribuibile usa dati vuoti e destinazioni interne alla copia.

1. Progetta partendo da ciò che farò fra due serie. Dalla pagina iniziale devo raggiungere la seduta e il primo campo da compilare con pochi tocchi. Tieni vicine le sedute abituali e quella facoltativa. Mostra cosa fare adesso, cosa registrare e quale passo viene dopo. Se ci sono settimane, collega la prima ancora aperta e rendi lo storico raggiungibile. Distingui prossima, completata e futura con testo e colore. Usa la sequenza delle sedute anche quando cambiano i giorni. La pagina iniziale deve poter essere scelta dall’utente nelle impostazioni di Quadro.

2. Usa una griglia verticale. Metti i dati essenziali nelle prime 2–4 colonne visibili. Per ogni esercizio disponi titolo, prescrizione leggibile, campi effettivi e indicazione successiva. Esempio di card, dove le parentesi quadre indicano celle di input realmente vuote:
   A:D  Panca piana
   A:D  3 × 6–8 rip · RIR 2 · Pausa 3:00
   A    Carico (kg)     B [ ]     C RIR finale    D [ ]
   A    Serie 1 (rip)   B [ ]     C Serie 2 (rip) D [ ]
   A    Serie 3 (rip)   B [ ]
   Usa A:D come unione orizzontale solo per il titolo o la prescrizione. Lascia ogni input indipendente. Imposta testo a capo, altezze sufficienti, buon contrasto e titoli brevi. Sposta dettagli e colonne di servizio a destra o in un foglio nascosto. Evita spazi vuoti iniziali, intere colonne formattate e comandi sovrapposti alle celle. Per i progressi affianca ai grafici un valore leggibile con unità e periodo.

3. Rendi ogni input riconoscibile anche con le coordinate nascoste. Preferisci un’etichetta statica subito a sinistra. Nelle tabelle usa una riga di intestazioni statiche in grassetto con almeno due etichette, entro otto righe sopra il campo, e ripetila nei blocchi lunghi quando serve. Specifica kg totali, per mano o di zavorra, ripetizioni per lato, secondi e significato del RIR. Per il RIR dell’ultima serie usa «RIR finale». Scegli e dichiara la scala utilizzata. Scrivi numeri e date come valori nativi e metti le unità nell’etichetta o nel formato. Un numero con «kg» digitato accanto diventa testo.

4. Progetta per la regola di modifica automatica predefinita. Applica una convalida nativa specifica a ogni input, anche se vuoto. In Excel puoi inoltre sbloccare esplicitamente le celle di input e proteggere il resto. Per note libere usa ad esempio una convalida di lunghezza testo compatibile con il formato scelto. Materializza con stile/riempimento le celle vuote previste e limita gli intervalli ai blocchi usati. Quadro genera le celle vuote mancanti da una singola area di convalida solo fino a 4.000 celle. Il giallo è un aiuto visivo. In modalità automatica il solo colore non basta, salvo il caso specifico di una cella gialla con «Nota», «Note» o «Obiettivo» statico a sinistra. Sono disponibili anche le modalità solo convalida e colore esatto. Se suggerisci quest’ultima, riserva quel riempimento esclusivamente agli input.

5. Separa istruzioni, avvisi, link, formule, espansioni di formule e valori calcolati dagli input. Usa protezioni reali dove servono, con eccezioni per i campi compilabili dall’account previsto. Una protezione Google di solo avviso consente ancora la modifica. Per una serie permanentemente inutilizzata ometti l’input oppure proteggilo. Per serie attivate da una formula, usa uno stato esplicito, un grigio chiaro condizionale come #E6E6E6 distinguibile dal riempimento di base e una formula che escluda le serie inattive dai calcoli. Verifica sia la disattivazione sia la riattivazione. Un grigio statico generico non garantisce il blocco.

6. Scegli controlli che si usano con un tocco. Per ripetizioni usa interi, per carichi decimali, per date una convalida data. In Google usa i vincoli numerici nativi disponibili e verifica anche i decimali indesiderati nei campi interi. Per le scelte usa elenchi nativi con voci brevi e distinte oppure un intervallo A1 fisso, anche denominato, di massimo 1.000 celle sorgente. Per la scelta semplice evita liste dipendenti basate su formule, selezioni multiple, pulsanti disegnati e macro. Configura esplicitamente obbligatorio/facoltativo, rifiuto dei valori errati e possibilità di svuotare. Lascia davvero vuoto un campo mai compilato. Uno zero valido, per esempio RIR 0 o zavorra 0, deve restare distinguibile dal vuoto.

7. Crea collegamenti di cella con un’etichetta che indichi l’azione («Apri la prossima seduta», «Imposta il carico»). Porta sempre a una cella visibile precisa. In Google usa il vero gid della linguetta di destinazione e il suo indirizzo, per esempio #gid=<gid_reale>&range=B12. In Excel crea un collegamento interno nativo con destinazione 'Gambe A'!B12. L’ID Google non identifica una linguetta Excel. Dopo copie, rinomine ed esportazioni prova il collegamento nel file effettivamente consegnato. Per i link dinamici prova ogni ramo, compreso quello senza dati. Metti il link in una cella dedicata e il valore calcolato in un’altra. Una freccia nel testo da sola non è cliccabile.

8. Per far comparire il timer inserisci una durata precisa nel testo VISIBILE di una cella di lettura, per esempio «Pausa 3:00», «Recupero 90 sec» o «Cardio 12:00». Il formato è minuti:secondi. Usa una cella separata per ogni timer. «3:00» isolato, un orario numerico e «Pausa 2:00–3:00» non sono formati affidabili per il pulsante. Se prescrivi un intervallo, mostra a parte la durata scelta. Il lettore riconosce durate da 1 secondo a 6 ore. Metti il cardio nel punto in cui va svolto e separa il tempo prescritto dai minuti effettivi facoltativi. Il foglio fornisce la durata, l’utente sceglie il tipo di timer in Quadro.

9. Affida i calcoli al foglio. Organizza configurazioni e incrementi vicino ai rispettivi esercizi. Mostra quali valori servono per partire, un esempio di prima compilazione, l’unità e l’effetto dell’opzione. Se la scheda è adattiva, mostra per ogni esercizio il carico suggerito e la ragione della decisione. Usa carico e ripetizioni effettivi e i segnali previsti dal programma. Distingui serie parziali, sedute saltate, facoltative e mai compilate. Mantieni lo storico valido, conta solo le serie svolte e tratta le transizioni di blocco/ciclo e i rientri se previsti. Un avviso deve dire quale dato manca e dove inserirlo. Le funzioni opzionali del modello (1RM, volumi, rientro, ecc.) servono solo se richieste dal mio programma.

10. Usa formule supportate dalle piattaforme di consegna e dalla loro sintassi locale. Ricalcola e salva l’XLSX con i risultati delle formule in cache prima della consegna. L’importazione locale e da link pubblico mostra l’istantanea salvata; il ricalcolo completo avviene nel foglio di origine o riaprendo la copia in Excel. Google collegato aggiorna i risultati dopo la sincronizzazione. Usa regole condizionali semplici con uno stato in chiaro e controlla i colori nelle modalità promesse. Evita dipendenze operative da VBA, Apps Script, componenti aggiuntivi o formule esterne. Tieni il file entro 20 MB per file/link e l’export Drive entro 10 MB per Google collegato. Per i file Excel, il lettore ammette fino a 40 MiB per elemento decompresso e 120 MiB totali.

11. Solo se riprendi il calendario comprimibile del modello, usa il testo esatto «Altre settimane» in A4 o A6 e quattro celle «SETT. 1» … «SETT. 4» (oppure «WEEK 1» … «WEEK 4») nella riga immediatamente sotto. Quadro comprime le sette righe successive quando le coordinate sono nascoste. Riserva quelle righe al calendario. Per altri layout bastano normali link di settimana. Le scorciatoie speciali del modello non richiedono di rinominare i fogli di un altro programma.

12. Collauda su una copia. Apri ogni linguetta a 320 e 390 px in verticale. Con coordinate nascoste, percorri home → seduta → inserimento → prossima seduta. Prova collegamenti, menu da un tocco, tastierino RIR, decimali, scelta vuota, zero, valore fuori limite, serie grigia, protezioni e timer pesi/cardio. Cambia un input e verifica a mano il risultato atteso, anche a inizio e fine ciclo. Per Excel o link pubblico scarica la copia e riaprila in Excel. Per Google collegato registra più celle, verifica l’invio in blocco e rileggi i valori nel foglio. Se prometti l’offline prova apertura già inizializzata, perdita di rete, bozza conservata, riapertura e sincronizzazione. Consegna il file o il link corretto, una breve guida al primo uso e un esito per ogni prova: input, atteso, osservato, PASS/FAIL/NON ESEGUITO. Specifica piattaforme e dispositivi realmente provati.
```

</details>

<details>
<summary>English · Copyable prompt</summary>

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

3. Make inputs understandable with grid coordinates hidden. Use a static label immediately to the left. For tables, use at least two static bold labels on a header-only row within eight rows above the field. Repeat headers in long blocks as needed. Specify total, per-hand or added weight, reps per side, seconds and which set RIR refers to. Use “Final RIR” for the last set and declare the scale. Store numbers and dates as native values. Put units in the label or number format.

4. Target the default Automatic editing rule. Give each input, including blanks, a specific native validation. In Excel you can also explicitly unlock input cells and protect the rest. For free text, use a supported rule such as text length where available. Materialize intended empty fields with a style/fill. Bound validations to the actual blocks. Quadro synthesizes missing blank cells only for individual validation areas of up to 4,000 cells. Yellow is a visual cue. In Automatic mode color alone is insufficient, except for yellow fields immediately right of the static Italian labels “Nota”, “Note” or “Obiettivo”. Validation-only and exact-fill modes are also available. Reserve the chosen fill for inputs if recommending exact-fill mode.

5. Keep instructions, warnings, links, formulas, spill results and calculated values separate from inputs. Apply actual protection where needed and allow the intended account to edit input ranges. Google warning-only protections still allow edits. Omit or protect permanently unused set inputs. If a formula varies the set count, display the state, apply a conditional light gray such as #E6E6E6 that differs from the base fill, and exclude inactive sets from calculations. Test both disabling and re-enabling the cell. Static gray alone is unreliable in a generic plan.

6. Use whole numbers for reps, decimals for loads and native date validation for dates. Use available native numeric constraints in Google and test fractional values in integer fields. Use short, unique choices in native dropdowns, either literal or sourced from a fixed A1 range or simple named range of at most 1,000 source cells. Avoid formula-dependent lists, multiselect chips, drawing buttons or macros for essential actions. Specify whether blanks are allowed and invalid values rejected. Keep untouched inputs empty. Preserve valid zero values such as RIR 0 and zero added load.

7. Use meaningful cell links such as “Open next session” and “Set starting load”. Target a specific visible cell. In Sheets, use the actual destination tab ID, e.g. #gid=<real_gid>&range=B12. In Excel use a native internal location such as 'Lower A'!B12. An XLSX sheet index is not a Google gid. Verify destinations after copying, renaming or exporting, in each deliverable. Test every branch of dynamic links, including the empty state. Give the link its own cell beside the calculated text. An arrow in plain text is not a link.

8. Put one explicit duration in the visible text of each read-only timer cell, e.g. “Rest 3:00”, “Rest 90 sec” or “Cardio 12:00”. The clock notation is minutes:seconds. A bare “3:00”, a numeric time serial or “Rest 2:00–3:00” is unsuitable. When a range is useful, display the chosen timer duration separately. Recognized durations run from one second to six hours. Put cardio where it takes place and use a separate optional input for actual minutes. The user chooses the timer type in Quadro.

9. Keep program logic in workbook formulas. Group setup values and increments with their exercises. Explain required starting values, units and what each option changes. For an adaptive plan show the suggested load and reason, using actual load, reps and the program’s other signals. Distinguish partial, skipped, optional and unlogged work. Count performed sets, retain valid history and handle cycle changes and return from a break where relevant. Make each missing-data warning point to the exact input. Include features such as estimated 1RM, volume tracking or return sessions only when the program calls for them.

10. Use formulas and locale syntax supported by the target spreadsheet engines. Recalculate and save the XLSX with cached formula results before delivery. Local files and public links open as snapshots; full recalculation takes place in the source spreadsheet or when the downloaded copy is reopened in Excel. Connected Google refreshes results after sync. Use simple conditional rules with visible status text. Verify the colors in each promised mode. Avoid runtime dependencies on VBA, Apps Script, add-ins or external formulas. Stay within 20 MB for files/public links and 10 MB for the connected Drive export. For Excel imports the decompressed limits are 40 MiB per archive entry and 120 MiB total.

11. Optional reference-template behavior: to use the collapsible calendar, put the exact Italian marker “Altre settimane” in A4 or A6. On the very next row put four labels “WEEK 1” … “WEEK 4” or “SETT. 1” … “SETT. 4”. With grid coordinates hidden, Quadro collapses the seven following rows. Reserve them for the calendar. Other layouts can use ordinary week links. Keep your own tab names.

12. Run acceptance checks on a copy. Inspect every tab at 320 and 390 px portrait. With coordinates hidden, go from home to a session, a labeled input and the next session. Test links, one-tap choices, numeric RIR entry, decimals, clearing, valid zero, rejected values, inactive sets, protections, rest and cardio timers. Change an input and independently check the expected calculation at the beginning and end of the cycle. For file/public-link mode download and reopen in Excel. For connected Google enter several cells, send the batch and read the values back from Sheets. If claiming offline support, test after first opening online, disconnect, edit, reopen and reconnect to sync. Deliver the workbook or native link, a quick-start note, and the input, expectation, observation and PASS/FAIL/NOT RUN for each check. Name the platforms and devices actually tested.
```

</details>

### iPhone timer and Home Screen

Open [Quadro in Safari](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) and choose **Share → Add to Home Screen**. To use the system timer, select **iPhone timer** in Quadro settings, open [Timer Quadro](https://www.icloud.com/shortcuts/d1c1385c7af04743afa9ad81454c1185), and tap **Add Shortcut** in the Shortcuts app. Back in Quadro settings, use **Try 5 seconds** to test it and **Apply** to save your timer preference.

The previous `/fogli/` address in this repository redirects to `/sheets/`. The GitHub project root and the Home Screen app scope stay the same.

If iPhone opens a different web app after the timer shortcut runs, add Quadro to the Home Screen from `/sheets/` and test again. Check that edits have synced before removing a previous installation.

## Work offline

Open the workbook once online in the browser or installed web app you plan to use. The sheet menu shows **Available offline** when that installation has the app and a local copy. You can reopen the last workbook, navigate it, and edit it without a connection.

Excel files can be edited and exported offline. For a connected Google spreadsheet, the counter shows changes **on this device** until they can be sent. Quadro retries while it is open and sends the batch when the connection is back and Google access is valid. If access has expired, use **Reconnect Google**. Google formula results refresh when Google is reachable again. Wait for the save confirmation before switching devices or clearing site data.

## Development and hosting

Quadro is a static site hosted on GitHub Pages from the root of `main`. No build step or subscription is needed to run it. From the repository root, start a local preview:

```sh
python -m http.server 8769 --bind 127.0.0.1
```

Open [the local viewer](http://127.0.0.1:8769/sheets/). Local files and public links work without Google credentials. For connected Google Sheets, see [Google Cloud and deployment configuration](CONFIGURAZIONE.md). The published OAuth client remains subject to its Google access settings. For a fork, configure your own Google Cloud project.

- `sheets/` contains the viewer, workbook parser, and Google Sheets adapter.
- `google.js` handles Google authorization and API requests. `sw.js` caches the app shell for offline use.
- `test/` includes browser checks for mobile editing, navigation, and Google sync with mocked writes. The [Italian user guide](sheets/README.md) lists the available browser-test options.

[Italian user guide](sheets/README.md) · [Privacy notice](https://mattboxx.github.io/quadro-workout-sheet-viewer/privacy.html) · [Report an issue](https://github.com/Mattboxx/quadro-workout-sheet-viewer/issues)
