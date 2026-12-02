# Configurazione del lettore

Il sito è statico. Per il collaudo locale, da `app/` esegui `python -m http.server 8765 --bind 127.0.0.1` e apri `http://localhost:8765/fogli/`. La griglia mostra subito l'esempio se il browser non ha già una copia. Usa una copia privata del foglio per verificare il collegamento.

Su GitHub Pages è disponibile l’esempio. Il collegamento a Google si attiva quando `config.js` contiene gli identificatori di un progetto configurato con i passaggi seguenti.

## Google Cloud

1. Nella Google Cloud Console crea un progetto e annota il **numero del progetto**. Abilita Google Sheets API, Google Drive API e Google Picker API.
2. In Google Auth Platform configura il nome dell’app e il contatto. Scegli audience esterna, mantieni modalità **Test** e aggiungi come tester l’account che aprirà il foglio. Aggiungi l’ambito `https://www.googleapis.com/auth/drive.file`. L’app chiede l’accesso per i file selezionati nel Picker.
3. Crea un client OAuth **Applicazione web**. Origini JavaScript autorizzate `https://mattboxx.github.io` e `http://localhost:8765`. URI di reindirizzamento autorizzati `https://mattboxx.github.io/scheda-palestra/` e `http://localhost:8765/`. Il percorso e lo slash finale dell’URI devono combaciare. GitHub identifica l’account attuale come `Mattboxx`.
4. Crea una chiave API. Limita la chiave a **Siti web** con i referrer `https://mattboxx.github.io/*`, `https://docs.google.com/*` per il selettore incorporato e `http://localhost:8765/*` per il collaudo locale. Limita le API a **Google Picker API**.
5. In `config.js` inserisci `clientId`, `pickerKey` e `projectNumber`. Il client secret rimane fuori dal sito. Mantieni gli stessi identificatori per i tre servizi.
6. Su una copia apri **⋯ → Apri foglio → Collega Google Fogli**. Scegli il foglio nel selettore, salva un valore e rileggilo nell’originale. L’accesso per altri utenti dipende dalle impostazioni di pubblicazione di Google Auth Platform.

La pagina di consenso Google si apre nella stessa scheda del browser. La pagina alla radice elabora la risposta OAuth e apre Quadro. Il frammento viene rimosso subito. Il token è nella sessione del browser. Dopo la scadenza usa **Ricollega Google** dal menu.

[OAuth per web app statiche](https://developers.google.com/identity/protocols/oauth2/javascript-implicit-flow), [modello GIS](https://developers.google.com/identity/oauth2/web/guides/use-token-model), [Google Picker](https://developers.google.com/workspace/drive/picker/guides/web-picker)

## GitHub Pages

1. Il repository è `Mattboxx/scheda-palestra`. La sorgente Pages è il ramo `main`, cartella `/`.
2. Pubblica i file statici, le icone, il manifest, `sw.js`, `.nojekyll` e il programma di esempio sintetico. Le istruzioni originali, le cartelle `privato/`, gli Excel e qualsiasi esportazione personale restano fuori. Non inserire ID del foglio o token nei file.
3. La pagina è `https://mattboxx.github.io/scheda-palestra/fogli/`. La radice apre lo stesso lettore. In Safari su iPhone puoi usare **Condividi → Aggiungi alla schermata Home → Apri come app web** e ripetere la verifica su una copia.

[Uso come app web su iPhone](https://support.apple.com/it-it/guide/iphone/iphea86e5236/ios)

## Riprovare una sincronizzazione

- **Offline** conserva i dati già letti e le modifiche in attesa. Quando torna la rete il tentativo riparte se l’app è aperta.
- **Accesso Google scaduto** richiede di autorizzare il browser. Le modifiche in attesa si mantengono nello stesso contesto e foglio.
- **Cella bloccata** mostra la destinazione. Usa **Collegamento → Rileggi struttura** se la scheda è stata spostata. Se la cella ora contiene una formula o è priva di convalida, la modifica può essere rimossa dalla coda con **Scarta modifiche bloccate**.
- Per cambiare foglio o dispositivo attendi **Salvato nel foglio ✓**. Il foglio contiene i dati confermati e la coda locale contiene solo quelli ancora in attesa.
