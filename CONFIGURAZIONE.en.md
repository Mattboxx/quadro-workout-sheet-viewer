# Google Sheets and deployment configuration

[Italiano](CONFIGURAZIONE.md) · **English**

This guide is for maintainers of their own deployment, not athletes using the official site.

Quadro needs no Google Cloud configuration to open local Excel files or import public Google Sheets links. To connect Google Sheets for live reads and writes in your own deployment, use a Google Cloud project you control.

## Google Cloud

1. Enable the Google Sheets API, Google Drive API, and Google Picker API. Note the project number.
2. Set up Google Auth Platform. Add the `https://www.googleapis.com/auth/drive.file` scope. File access is granted through the Picker. While the app is in testing, add the Google accounts that will use it as test users.
3. Create an OAuth client of type **Web application**. For the official deployment, the JavaScript origin is `https://mattboxx.github.io` and the redirect URI is `https://mattboxx.github.io/quadro-workout-sheet-viewer/`. For a fork, use your own host and project path. The redirect URI includes the trailing slash.
4. For local OAuth testing, add `http://localhost:8769` as a JavaScript origin and `http://localhost:8769/` as a redirect URI. Open the viewer on that exact hostname and port.
5. Create a restricted API key for Google Picker. Restrict its API to Google Picker API and its website referrers to your viewer, `https://docs.google.com/*` for the embedded Picker, and any local preview origins you use.
6. Put the OAuth client ID, Picker API key, and project number in `config.js` as `clientId`, `pickerKey`, and `projectNumber`. Use the same Cloud project for all three. Keep client secrets out of the static site and the repository.
7. Test on a workbook copy. In Quadro, choose **⋯ → Open spreadsheet → Connect Google Sheets**, select the copy, edit an allowed value, and confirm the result in Google Sheets.

Google returns to the project root. Quadro checks the response, removes the temporary authorization fragment, and opens `sheets/`. Google controls access-token lifetime. Quadro reuses a valid session and opens the cached workbook when a session has expired. **Reconnect Google** lets Google reuse the browser session when available. Google can still ask you to sign in or choose an account.

[OAuth for client-side web apps](https://developers.google.com/identity/protocols/oauth2/javascript-implicit-flow) · [Google Picker setup](https://developers.google.com/workspace/drive/picker/guides/web-picker)

## GitHub Pages

Configure Pages to publish from `main`, folder `/`. Keep `.nojekyll`, the static assets, the manifest, and the service worker at their current relative paths. Keep personal workout data, workbook exports, and credentials out of the public branch. The example template linked in the README is the public blank workbook.

If the project URL changes, register the new root as an authorized Google redirect before publishing. Open the viewer at `sheets/`, then verify the Home Screen installation and update the optional iPhone Shortcut return URL.

## Recover a pending sync

- **Offline**. Reopen Quadro in the same browser and workbook when the connection returns.
- **Google session expired**. Choose **Reconnect Google** to reauthorize. Pending edits stay with that workbook in the current browser.
- **Conflict or blocked cell**. Open the review dialog, check the destination, update or remove the affected entry, and retry. A cell protected by the source workbook stays read-only.
- Before switching devices or clearing browser data, wait for the save confirmation and verify critical entries in Google Sheets.
