# Configurazione Google Fogli e pubblicazione

**Italiano** · [English](CONFIGURAZIONE.en.md)

Questa guida è per chi gestisce un deployment proprio, non per l'atleta che usa il sito ufficiale. Quadro non richiede configurazione Google Cloud per aprire Excel locali o importare link Google Fogli pubblici. Per collegare Google Fogli in lettura e scrittura nel proprio deployment, usa un progetto Google Cloud sotto il tuo controllo.

## Google Cloud

1. Abilita Google Sheets API, Google Drive API e Google Picker API. Annota il numero di progetto.
2. Configura Google Auth Platform. Aggiungi lo scope `https://www.googleapis.com/auth/drive.file`. L'accesso ai file viene autorizzato mediante Picker. Mentre l'app è in test, aggiungi gli account Google che la useranno come utenti di test.
3. Crea un client OAuth di tipo **Applicazione web**. Per il deployment ufficiale l'origine JavaScript è `https://mattboxx.github.io` e l'URI di reindirizzamento è `https://mattboxx.github.io/quadro-workout-sheet-viewer/`. Per un fork usa il tuo host e il tuo percorso. Mantieni lo slash finale nell'URI di reindirizzamento.
4. Per il test OAuth locale, aggiungi `http://localhost:8769` come origine JavaScript e `http://localhost:8769/` come URI di reindirizzamento. Apri il lettore esattamente su quell'host e porta.
5. Crea una chiave API con restrizioni per Google Picker. Limita la chiave a Google Picker API e i referrer web al tuo lettore, a `https://docs.google.com/*` per Picker incorporato e alle eventuali origini di anteprima locale.
6. Inserisci client ID OAuth, chiave Picker e numero progetto in `config.js` come `clientId`, `pickerKey` e `projectNumber`. Usa lo stesso progetto Cloud per tutti e tre. Non includere segreti client nel sito statico o nel repository.
7. Collauda su una copia. In Quadro scegli **⋯ → Apri foglio → Collega Google Fogli**, seleziona la copia, modifica un valore consentito e conferma il risultato in Google Fogli.

Google torna alla radice del progetto. Quadro verifica la risposta, rimuove il frammento di autorizzazione temporaneo e apre `sheets/`. Google controlla la durata del token di accesso. Quadro riusa la sessione valida e apre la copia in cache quando è scaduta. **Ricollega Google** permette di riutilizzare la sessione browser quando disponibile. Google può comunque chiedere accesso o scelta dell'account.

[OAuth per applicazioni web client-side](https://developers.google.com/identity/protocols/oauth2/javascript-implicit-flow) · [Configurazione Google Picker](https://developers.google.com/workspace/drive/picker/guides/web-picker)

## GitHub Pages

Configura Pages per pubblicare dalla cartella `/` del ramo `main`. Mantieni `.nojekyll`, gli asset statici, il manifest e il service worker nei relativi percorsi attuali. Non pubblicare dati personali di allenamento, esportazioni dei fogli o credenziali. Il modello nel README è quello pubblico vuoto.

Se cambia l'URL del progetto, registra la nuova radice come redirect Google autorizzato prima della pubblicazione. Apri il lettore in `sheets/`, verifica l'installazione sulla Home e aggiorna l'URL di ritorno del comando rapido iPhone facoltativo.

## Recuperare una sincronizzazione in sospeso

- **Offline:** riapri Quadro nello stesso browser e sullo stesso foglio quando torna la connessione.
- **Sessione Google scaduta:** scegli **Ricollega Google**. Le bozze restano associate al foglio nel browser attuale.
- **Conflitto o cella bloccata:** apri la finestra di revisione, controlla la destinazione, aggiorna o rimuovi il valore interessato e riprova. Una cella protetta dal foglio resta in sola lettura.
- Prima di cambiare dispositivo o cancellare i dati del browser, attendi la conferma di salvataggio e verifica le registrazioni importanti in Google Fogli.
