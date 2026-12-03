# Quadro · Workout Spreadsheet Viewer

Quadro is a mobile-friendly viewer and editor for workout plans built in Google Sheets or Excel. It opens the spreadsheet as a full-screen grid, keeps internal links inside the viewer, and lets you enter values or choose from dropdowns with a tap. It works with your own workbook layouts.

[Open Quadro](https://mattboxx.github.io/quadro-workout-sheet-viewer/fogli/) · [Preview the example workout template](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit?usp=drivesdk) · [Make your own copy](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy)

The example is a blank, Italian-language workout template. Sign in to Google to make your own copy. The viewer interface is also in Italian.

## Open a workbook

| Source | How to open it | Where edits go |
| --- | --- | --- |
| Excel workbook (`.xlsx` or `.xlsm`) | Choose the file under **Apri foglio**. | Download an updated workbook from **Scarica copia**. Excel recalculates the formulas when you open it. |
| Public Google Sheets link | Paste the link under **Apri foglio**. | Edit the imported copy and download it. Anyone with the link must be able to view the source. |
| Connected Google Sheets workbook | Choose **Collega Google Fogli**, then select a file you can edit. | Quadro sends edits in batches to the selected spreadsheet. |

### Train from your phone

- Tap a link to jump to a section, or use **⋯** to switch, search, or reorder tabs. Choose a default tab under **Impostazioni → Scheda iniziale** to start there each day.
- Tap an editable cell to enter a value. Dropdown choices open directly, and tapping a choice applies it. Use **Svuota** to clear an existing value when the workbook allows blanks. For typed values, the check confirms the draft and × cancels the current edit. Numeric fields offer a numeric keypad.
- For a connected sheet, **Salva modifiche** sends the batch immediately. Quadro also attempts to save after a short pause and keeps pending edits in the current browser when the connection drops. Check the save status before switching devices or clearing browser data.
- Grid letters, row numbers, and cell addresses are hidden by default. Turn on **Impostazioni → Coordinate della griglia** to see them.
- Tap the timer icon next to a duration such as **Pausa 3:00**. On iPhone, Quadro can also use a system timer through Shortcuts.

### Use your own workbook

Use ordinary worksheet links and explicit dropdown or input validation rules. Formulas, formula spill cells, links, and protected cells stay read-only. You can adjust the editable-cell rule in **Impostazioni → Campi modificabili**. Choose a rule that matches the workbook so colored warnings are kept separate from inputs. Complex Excel validation formulas and dynamic dropdowns may still require the original spreadsheet app.

### iPhone timer and Home Screen

Open [Quadro in Safari](https://mattboxx.github.io/quadro-workout-sheet-viewer/fogli/) and choose **Share → Add to Home Screen**. To use the system timer, select **Timer iPhone** in Quadro settings, open [Timer Quadro](https://www.icloud.com/shortcuts/c712a69c56534045a817f77669b4f0a6), and tap **Add Shortcut** in the Shortcuts app. Back in Quadro settings, use **Prova 5 secondi** to test it and **Applica** to save your timer preference.

If you installed Quadro before the GitHub rename, add the current address to the Home Screen. iOS may treat it as a separate installation. Check your workbook and sync status before removing the old icon.

## Development and hosting

Quadro is a static site hosted on GitHub Pages from the root of `main`. No build step or subscription is needed to run it. From the repository root, start a local preview:

```sh
python -m http.server 8769 --bind 127.0.0.1
```

Open [the local viewer](http://127.0.0.1:8769/fogli/). Local files and public links work without Google credentials. For connected Google Sheets, see [Google Cloud and deployment configuration](CONFIGURAZIONE.md). The published OAuth client remains subject to its Google access settings. For a fork, configure your own Google Cloud project.

- `fogli/` contains the viewer, workbook parser, and Google Sheets adapter.
- `google.js` handles Google authorization and API requests. `sw.js` caches the app shell for offline use.
- `test/` includes browser checks for mobile editing, navigation, and Google sync with mocked writes. The [Italian user guide](fogli/README.md) lists the available browser-test options.

[Italian user guide](fogli/README.md) · [Privacy notice](https://mattboxx.github.io/quadro-workout-sheet-viewer/privacy.html) · [Report an issue](https://github.com/Mattboxx/quadro-workout-sheet-viewer/issues)
