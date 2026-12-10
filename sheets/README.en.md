<p align="center"><img src="../icon-180.png" width="88" alt="Quadro"></p>

<p align="center"><a href="README.md">Italiano</a> · <strong>English</strong> · <a href="../README.en.md">Project</a></p>

# Quadro · Spreadsheet reader

## 🧭 Create your workout plan with AI

No particular workbook is required. Build a plan from scratch, adapt the advanced template, or retain your existing workbook.

**[Copy the universal prompt](../README.en.md#universal-prompt)**. Have your agent read the [Quadro workbook authoring specification](../QUADRO-AUTHORING.md) for exact adaptive layout rules, examples and acceptance checks. For built-in progression and autoregulation, consider the [advanced template](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy). It is optional and works in an ordinary Google Sheets copy.

For the AI to create or adapt your workbook directly, connect Google Drive and Google Sheets to the assistant if those integrations are available, and check its editing capabilities. This connection is separate from connecting Google inside Quadro.

When your workbook is ready, open Quadro → **Open spreadsheet → Connect Google Sheets** and select it. No script setup is needed.

## 📱 The reader

Quadro is hosted on [GitHub Pages](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/). It opens Excel files, copies from Google Sheets links and Google spreadsheets connected through optional sign-in. The site is static; the browser stores the last copy and local edits on your device.

Quadro follows the device language when it is Italian or English. To choose manually, open **Settings → Language** and tap **Apply**. Workbook data and sheet names stay in their original language.

## 📲 Add Quadro to your Home Screen

Open [Quadro](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) in the browser you will use at the gym. On iPhone, in Safari, choose **Share → Add to Home Screen**, enabling Open as Web App if offered. On Android, in Chrome, use **⋮ → Install app** or **Add to Home screen**, if available. Open the new icon and connect your workbook in that installation. You can also keep using the browser.

## Using Quadro

1. From **Open spreadsheet**, select **Connect Google Sheets** to save directly to your workbook. You can also paste a public Google Sheets link to open a copy. To import .xlsx or .xlsm, expand **Excel files**.
2. Use **⋯** to switch sheets or search by name in workbooks with many tabs. The **Reorder** icon to the left of **Sheets** lets you drag tabs by the handle or move them with arrows. Tap the **Done** checkmark to return to the list. Quadro remembers the order for each workbook on the device. To display grid letters and row numbers, enable **Grid coordinates** in **Settings** and tap **Apply**. Tap an internal link to reach its destination and use Back to return to the previous position.
3. Tap a dropdown cell to view its options and tap an option to choose it. Scroll long lists. Close with **×** to leave the cell unchanged. To clear a selected value, tap **Clear** when the workbook permits a blank. Numeric inputs open the numeric keypad. Use the keyboard icons to switch between the full keyboard and numbers. In **⋯ → Settings → Editable cells**, you can change the input-recognition rule.
4. In a connected Google spreadsheet, Quadro highlights the edited cell. Its address is shown if **Grid coordinates** is enabled. Tap another cell or the checkmark to confirm a draft value. **×** closes and cancels the current edit. Use **Clear** to remove a value; leaving the field empty retains the previous value. Confirmed edits are sent together after a short pause. **Save changes** immediately sends edits, including a valid value in the currently open field. The counter updates when Google acknowledges the save. For Excel files or copies opened from links, choose **⋯ → Open spreadsheet → Excel files → Download a copy** to export changes.
5. In **⋯ → Settings → Home sheet**, select a tab and tap **Apply**. In the same browser Quadro returns there at the first access of each new day and when Google is disconnected. For the rest of the day it reopens the last-used sheet. From another tab, tap the Home icon to return immediately.
6. Tap the timer icon next to a duration in the workbook, such as **3:00** beside “Rest 3:00”. Pause, resume or close the countdown. It continues when navigating between sheets.

To use the optional system timer on iPhone, choose **iPhone timer** in Quadro settings. Open **Add Timer Quadro** and tap **Add Shortcut** in Shortcuts. Return to Quadro, tap **Try 5 seconds** and then **Apply**. The built-in timer does not require Shortcuts.

If the shortcut opens another web app after the move to `/sheets/`, add Quadro to the Home Screen from the new address and try again. Before removing an older installation, verify that all drafts have synced.

Formulas, their spill cells, links and protected cells are excluded from editing. Dropdowns support literal lists, explicit ranges and simple named ranges. Unresolved dynamic dropdowns and formula-based Excel validations require the original workbook. The file/public-link import limit is 20 MB; connected Google spreadsheets are subject to Drive's 10 MB export limit.

## Training offline

Open the workbook once online, in the same browser or web app you will use in the gym. When the **⋯** menu shows **Available offline**, Quadro has saved a local copy. You can reopen it, navigate sheets and enter data without connectivity.

For Excel, you can also download the updated copy offline. With connected Google Sheets, the counter **on this device** identifies pending changes. Quadro retries while it is open and connectivity is available. If Google access expires, tap **Reconnect Google**. Google formula results refresh on sync.

## If Google asks you to allow cookies

Open Quadro directly in Safari or Chrome in a normal tab. After signing in, **Choose a Google spreadsheet** shows previously authorized workbooks. Use **Choose from Drive** to authorize a new one. Local Excel files and public links open without Google sign-in.

Quadro reuses the temporary permission in the same browser. If it expires, continue editing your copy and use **Reconnect Google** when online. If a cell was changed in Google Sheets, open the pending review counter to confirm your value or remove it from the draft. Batch sending resumes after the conflict is resolved.

## Local development

From the repository root run `python -m http.server 8769 --bind 127.0.0.1` and open `http://127.0.0.1:8769/sheets/`. The initial screen shows **Open spreadsheet**. Imported workbook data remains in the browser.

The `test/quadro-mobile.mjs` test uses Playwright WebKit. Set `QUADRO_XLSX` to use a test workbook, `QUADRO_PUBLIC_TEST=1` to read a public Google sample, and `QUADRO_LIVE_TEST=1` to test writes with mocked APIs. The local `test/quadro-layout.mjs` checks a local test workbook, Google references and every tab at four viewport sizes. Use `QUADRO_XLSX` and `QUADRO_NATIVE` to specify test data. The bundled `fflate` 0.8.2 package is distributed with its license.

[Versione italiana](README.md) · [Project README](../README.en.md)
