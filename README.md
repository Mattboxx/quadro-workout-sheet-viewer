<p align="center"><img src="icon-180.png" width="104" alt="Quadro"></p>

<p align="center"><strong>Italiano</strong> · <a href="README.en.md">English</a></p>

# Quadro · Lettore di schede di allenamento

**Il tuo allenamento. Il tuo foglio. Un'unica interfaccia mobile.**

[![Apri Quadro](https://img.shields.io/badge/Apri-Quadro-19354c)](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) [![Modello Google Fogli](https://img.shields.io/badge/Google_Fogli-Modello-0F9D58)](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy) [![Copia prompt IA](https://img.shields.io/badge/AI-Copia_prompt-19354c)](PROMPT.md)

Quadro è una web app per leggere e modificare schede di allenamento in Google Fogli o Excel da smartphone. Mostra il foglio a schermo intero, mantiene i link interni e permette di compilare valori e menu con un tocco. Non impone la struttura di una scheda.

[Apri Quadro](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) · [Anteprima del modello pubblico](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit) · [Crea una copia](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy)

Il modello di esempio è vuoto, in italiano, con un motore di allenamento evoluto che funziona in una normale copia Google Fogli. Non servono Apps Script, trigger, add-on, database esterni o un account diverso da Google. Quadro è facoltativo per il foglio e indipendente da esso. Il lettore apre anche Excel, ma il ricalcolo del modello evoluto è supportato in Google Fogli nativo, non certificato in Excel. Quadro segue la lingua del dispositivo (italiano o inglese; fallback inglese), modificabile in **Impostazioni → Lingua**. Testi e menu del foglio restano nella lingua originale.

## 🧭 Crea la tua scheda

**[Copia il prompt universale (italiano)](PROMPT.md)**. L'IA ti guida con poche domande per volta, dalla scelta del programma fino al primo allenamento.

| Percorso | Quando sceglierlo |
| --- | --- |
| 📝 Da zero | Vuoi qualsiasi struttura, anche molto semplice. |
| ⚙️ Modello evoluto | Consigliato per forza e ipertrofia con progressione adattiva, se adatto alle tue esigenze. Puoi mantenerlo intatto o personalizzarlo. |
| 📎 Scheda esistente | Vuoi conservare o migliorare il programma precedente, anche da un documento o elenco. |

Allega una scheda, PDF, Word, testo, Excel, Google Fogli, foto o lista di esercizi; oppure parti senza materiale. Scegli liberamente obiettivi e grado di personalizzazione. Il modello non è obbligatorio, ma è il riferimento visivo e funzionale per il layout mobile e una fonte di soluzioni riutilizzabili. L'assistente consulta i meccanismi pertinenti prima di reinventarli, verifica le dipendenze e adatta solo ciò che serve.

**Collega Google all'IA:** se disponibile, attiva Google Drive e Google Fogli nelle integrazioni dell'assistente e verifica lettura/scrittura. Non rendere pubblico il foglio privato. Se l'IA non può modificare il file, usa allegati e istruzioni manuali. Questo accesso è separato da quello in Quadro.

### 📲 Dal foglio al primo allenamento

L'IA presenta il modello (solo se lo scegli), ti chiede cosa vuoi cambiare, mostra il programma e un'anteprima mobile, chiede un'unica approvazione, crea o adatta il foglio e lo collauda. Ti guida poi nell'aggiunta di Quadro alla Home, nel collegamento Google, nella navigazione, nei timer e nel salvataggio, anche offline quando disponibile. Le azioni e i test dipendono dagli strumenti dell'assistente.

[Guida a Quadro](sheets/README.md) · [Timer iPhone e schermata Home](#iphone-timer-and-home-screen)

### 📋 Prompt rapido

Per avere tutte le istruzioni anche senza accesso al repository, copia il [prompt completo](PROMPT.md). In alternativa usa questo avvio rapido:

```text
Aiutami a progettare la mia scheda personale per allenarmi con Quadro:
https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/
Fammi scegliere tra una scheda da zero, l'adattamento del modello evoluto
o il miglioramento di un mio foglio esistente. Consiglia il modello
evoluto per forza, ipertrofia o entrambe, se i suoi algoritmi adattivi
e la struttura sono adatti alle mie esigenze. Non imporlo per altri
obiettivi o se preferisco un programma diverso. Se scelgo il modello,
prima spiegami in parole semplici le sedute, tutti gli esercizi,
la programmazione e come funziona la progressione avanzata. Poi chiedimi
se voglio mantenerlo intatto, cambiare pochi dettagli o adattarlo molto.
Se scelgo da zero o la mia vecchia scheda, salta le domande specifiche
sul modello. In tutti i percorsi studia prima le soluzioni pertinenti
che il modello contiene già: riusa o adatta quelle utili, verificandole,
prima di progettare nuove formule. Non imporre il motore completo.
Se Google Drive e Google Fogli non sono collegati alla mia IA, consigliami
di collegarli tramite le integrazioni disponibili. Verifica lettura e
scrittura native; se non puoi modificare il file, dichiaralo e guidami
manualmente. Non chiedere credenziali o condivisione pubblica.
Leggi e applica il prompt universale nella mia lingua:
https://github.com/Mattboxx/quadro-workout-sheet-viewer/blob/main/PROMPT.md
Modello pubblico da consultare per le soluzioni pertinenti:
https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit
Posso allegare la mia vecchia scheda, PDF, Word, testo, Excel, Google Fogli,
foto leggibili o semplicemente elencare gli esercizi che mi piacciono.
Conducimi passo dopo passo: fai al massimo 2–3 domande collegate per
turno, aspetta le mie risposte, salta quelle già risolte dagli allegati.
Se non so scegliere, consigliami tu e spiega brevemente perché.
Analizza ciò che invio senza inventare dati mancanti. Chiedimi obiettivi
liberi (anche diversi da forza e massa), esperienza, tempo, attrezzatura,
preferenze e ciò che voglio conservare. Se lo desidero, adatta il mio
programma precedente a una progressione settimanale o per seduta,
senza imporre aumenti sistematici. Mostrami il programma completo e
un'anteprima di una seduta su smartphone, spiega i compromessi e chiedi
un'unica approvazione prima di costruire o modificare il foglio. Crea o adatta
soltanto la mia copia privata, preservando i dati reali, i calcoli e le
funzioni utili. Posso usare il modello intatto o chiedere poche modifiche:
conserva il resto, inclusi grafica e algoritmi. Il requisito comune è
la compatibilità effettiva con Quadro. Studia il modello come riferimento
visivo e funzionale, anche per un foglio da zero. Usa Google Fogli nativo,
layout verticale, convalide, link interni e timer nativi per le durate
previste, es. "Pausa 2:30" o "Cardio 12:00". Non imporre RIR, cicli o
algoritmi. Non richiedere Apps Script né modificare Quadro
per il mio programma. Collauda su una copia con dati sintetici e
consegna il foglio, ma non fermarti al link. Segui la sezione 6 del prompt
universale: spiegami cos'è Quadro, perché mi serve e come aggiungerlo
alla Home su iPhone o Android. Guidami nel collegamento del mio Google
Foglio privato, nella navigazione, nelle impostazioni essenziali, nella
prima registrazione, nei timer, nel salvataggio e nell'uso offline.
Il timer di sistema iPhone con Comandi Rapidi è facoltativo. Usa la guida
https://github.com/Mattboxx/quadro-workout-sheet-viewer/blob/main/sheets/README.md
Dammi una sola istruzione concreta alla volta, aspetta la mia risposta e
verifica con me l'utilizzo effettivo. Se non puoi creare il file o leggere
una fonte, dichiaralo e guidami a mano; non inventare risultati o accessi.
Inizia chiedendomi solo da dove voglio partire e il mio obiettivo,
se non li conosci già. Aspetta la mia risposta.
```

### 📚 Riferimenti tecnici

[Costruzione](#workbook-authoring-prompt) · [Modello evoluto](#adapt-the-example-template) · [Storico](STORICO.md) · [Vincoli architetturali](AGENTS.md)

<a name="open-a-workbook"></a>
## Apri un foglio

| Origine | Come aprirlo | Dove vanno le modifiche |
| --- | --- | --- |
| Google Fogli collegato | **Collega Google Fogli**, poi scegli un file modificabile. | Quadro invia le modifiche in blocco al foglio selezionato. |
| Link Google pubblico | Incolla il link in **Apri foglio**. | Modifica la copia importata e scaricala; il link deve essere leggibile da chiunque lo possieda. |
| File Excel (.xlsx o .xlsm) | **Apri foglio → File Excel**, scegli un file. | **Apri foglio → File Excel → Scarica copia**. Excel ricalcola all'apertura. |

### Allenati dal telefono

- Tocca i link per navigare; usa **⋯** per cambiare, cercare o riordinare i fogli. Imposta la pagina iniziale con **Impostazioni → Scheda iniziale**.
- Tocca un input per compilare o scegliere una voce. **Svuota** cancella un valore se consentito; spunta conferma, × annulla la modifica in corso. Tastierino numerico per i numeri.
- **Salva modifiche** invia subito il blocco; Quadro tenta anche l'invio dopo una breve pausa. Le bozze restano nel browser se manca rete; verifica la conferma prima di cambiare dispositivo o cancellare i dati.
- Le coordinate sono nascoste per impostazione predefinita; attivale in **Impostazioni → Coordinate della griglia**.
- Tocca il simbolo del timer accanto a «Pausa 3:00». Su iPhone è disponibile anche il timer di sistema via Comandi Rapidi.

### Usa il tuo foglio

Usa link di cella ordinari e convalide native esplicite. Formule, espansioni, link e celle protette sono in sola lettura. Regola il criterio in **Impostazioni → Campi modificabili** per distinguere input e avvisi. Convalide Excel complesse e menu dinamici non risolvibili possono richiedere il foglio originale.

<a name="workbook-authoring-prompt"></a>
## Prompt tecnico di costruzione

Usa il [prompt universale](PROMPT.md) per l'intervista e il percorso completo. Questo riferimento tecnico approfondisce layout, input, link, timer e collaudo. Vale in modo proporzionato alle funzioni richieste, senza parametri avanzati obbligatori.

<details>
<summary>Apri il prompt tecnico completo di costruzione</summary>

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

3. Rendi ogni input riconoscibile anche con le coordinate nascoste. Usa RIR solo se previsto dal programma; l'esempio di carta sopra è illustrativo, non obbligatorio. Preferisci un’etichetta statica subito a sinistra. Nelle tabelle usa una riga di intestazioni statiche in grassetto con almeno due etichette, entro otto righe sopra il campo, e ripetila nei blocchi lunghi quando serve. Specifica kg totali, per mano o di zavorra, ripetizioni per lato, secondi e significato del RIR. Per il RIR dell’ultima serie usa «RIR finale». Scegli e dichiara la scala utilizzata. Scrivi numeri e date come valori nativi e metti le unità nell’etichetta o nel formato. Un numero con «kg» digitato accanto diventa testo.

4. Progetta per la regola di modifica automatica predefinita. Applica una convalida nativa specifica a ogni input, anche se vuoto. In Excel puoi inoltre sbloccare esplicitamente le celle di input e proteggere il resto. Per note libere usa ad esempio una convalida di lunghezza testo compatibile con il formato scelto. Materializza con stile/riempimento le celle vuote previste e limita gli intervalli ai blocchi usati. Quadro genera le celle vuote mancanti da una singola area di convalida solo fino a 4.000 celle. Il giallo è un aiuto visivo. In modalità automatica il solo colore non basta, salvo il caso specifico di una cella gialla con «Nota», «Note» o «Obiettivo» statico a sinistra. Sono disponibili anche le modalità solo convalida e colore esatto. Se suggerisci quest’ultima, riserva quel riempimento esclusivamente agli input.

5. Separa istruzioni, avvisi, link, formule, espansioni di formule e valori calcolati dagli input. Usa protezioni reali dove servono, con eccezioni per i campi compilabili dall’account previsto. Una protezione Google di solo avviso consente ancora la modifica. Per una serie permanentemente inutilizzata ometti l’input oppure proteggilo. Per serie attivate da una formula, usa uno stato esplicito, un grigio chiaro condizionale come #E6E6E6 distinguibile dal riempimento di base e una formula che escluda le serie inattive dai calcoli. Verifica sia la disattivazione sia la riattivazione. Un grigio statico generico non garantisce il blocco.

6. Scegli controlli che si usano con un tocco. Per ripetizioni usa interi, per carichi decimali, per date una convalida data. In Google usa i vincoli numerici nativi disponibili e verifica anche i decimali indesiderati nei campi interi. Per le scelte usa elenchi nativi con voci brevi e distinte oppure un intervallo A1 fisso, anche denominato, di massimo 1.000 celle sorgente. Per la scelta semplice evita liste dipendenti basate su formule, selezioni multiple, pulsanti disegnati e macro. Configura esplicitamente obbligatorio/facoltativo, rifiuto dei valori errati e possibilità di svuotare. Lascia davvero vuoto un campo mai compilato. Uno zero valido, per esempio RIR 0 o zavorra 0, deve restare distinguibile dal vuoto.

7. Crea collegamenti di cella con un’etichetta che indichi l’azione («Apri la prossima seduta», «Imposta il carico»). Porta sempre a una cella visibile precisa. In Google usa il vero gid della linguetta di destinazione e il suo indirizzo, per esempio #gid=<gid_reale>&range=B12. In Excel crea un collegamento interno nativo con destinazione 'Gambe A'!B12. L’ID Google non identifica una linguetta Excel. Dopo copie, rinomine ed esportazioni prova il collegamento nel file effettivamente consegnato. Per i link dinamici prova ogni ramo, compreso quello senza dati. Metti il link in una cella dedicata e il valore calcolato in un’altra. Una freccia nel testo da sola non è cliccabile.

8. Per far comparire il timer inserisci una durata precisa nel testo VISIBILE di una cella di lettura, per esempio «Pausa 3:00», «Recupero 90 sec» o «Cardio 12:00». Il formato è minuti:secondi. Usa una cella separata per ogni timer. «3:00» isolato, un orario numerico e «Pausa 2:00–3:00» non sono formati affidabili per il pulsante. Se prescrivi un intervallo, mostra a parte la durata scelta. Il lettore riconosce durate da 1 secondo a 6 ore. Metti il cardio nel punto in cui va svolto e separa il tempo prescritto dai minuti effettivi facoltativi. Il foglio fornisce la durata, l’utente sceglie il tipo di timer in Quadro.

9. Affida i calcoli al foglio. Organizza configurazioni e incrementi vicino ai rispettivi esercizi. Mostra quali valori servono per partire, un esempio di prima compilazione, l’unità e l’effetto dell’opzione. Se la scheda è adattiva, mostra per ogni esercizio il carico suggerito e la ragione della decisione. Usa carico e ripetizioni effettivi e i segnali previsti dal programma. Distingui serie parziali, sedute saltate, facoltative e mai compilate. Mantieni lo storico valido, conta solo le serie svolte e tratta le transizioni di blocco/ciclo e i rientri se previsti. Un avviso deve dire quale dato manca e dove inserirlo. Le funzioni opzionali del modello (1RM, volumi, rientro, ecc.) servono solo se richieste dal mio programma.

10. Usa formule supportate dalle piattaforme di consegna e dalla loro sintassi locale. Ricalcola e salva l’XLSX con i risultati delle formule in cache prima della consegna. L’importazione locale e da link pubblico mostra l’istantanea salvata; il ricalcolo completo avviene nel foglio di origine o riaprendo la copia in Excel. Google collegato aggiorna i risultati dopo la sincronizzazione. Usa regole condizionali semplici con uno stato in chiaro e controlla i colori nelle modalità promesse. Evita dipendenze operative da VBA, Apps Script, componenti aggiuntivi o formule esterne. Tieni il file entro 20 MB per file/link e l’export Drive entro 10 MB per Google collegato. Per i file Excel, il lettore ammette fino a 40 MiB per elemento decompresso e 120 MiB totali.

11. Solo se riprendi il calendario comprimibile del modello, usa il testo esatto «Altre settimane» in A4 o A6 e quattro celle «SETT. 1» … «SETT. 4» (oppure «WEEK 1» … «WEEK 4») nella riga immediatamente sotto. Quadro comprime le sette righe successive quando le coordinate sono nascoste. Riserva quelle righe al calendario. Per altri layout bastano normali link di settimana. Le scorciatoie speciali del modello non richiedono di rinominare i fogli di un altro programma.

12. Collauda su una copia. Apri ogni linguetta a 320 e 390 px in verticale. Con coordinate nascoste, percorri home → seduta → inserimento → prossima seduta. Prova collegamenti, menu da un tocco, tastierino RIR, decimali, scelta vuota, zero, valore fuori limite, serie grigia, protezioni e timer pesi/cardio. Cambia un input e verifica a mano il risultato atteso, anche a inizio e fine ciclo. Per Excel o link pubblico scarica la copia e riaprila in Excel. Per Google collegato registra più celle, verifica l’invio in blocco e rileggi i valori nel foglio. Se prometti l’offline prova apertura già inizializzata, perdita di rete, bozza conservata, riapertura e sincronizzazione. Consegna il file o il link corretto, una breve guida al primo uso e un esito per ogni prova: input, atteso, osservato, PASS/FAIL/NON ESEGUITO. Specifica piattaforme e dispositivi realmente provati.

PRIORITÀ E RIFERIMENTI
Usa il prompt universale in italiano (https://github.com/Mattboxx/quadro-workout-sheet-viewer/blob/main/PROMPT.md) per intervista, progettazione e guida finale in Quadro. Applica questo riferimento tecnico in modo proporzionato alle funzioni richieste: nessuna settimana, RIR, ciclo o timer obbligatorio per programmi che non li usano. Google Fogli nativo è il motore supportato per il modello evoluto; le indicazioni Excel valgono soltanto per altri file o quando richiesto esplicitamente, non certificano la compatibilità Excel del modello. Consulta le soluzioni pertinenti del modello prima di reinventare formule; non copiare il motore intero. Se non hai strumenti per eseguire un test o una modifica, dichiaralo.
```

</details>

<a name="iphone-timer-and-home-screen"></a>
### Timer e schermata Home

Apri [Quadro in Safari](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) e scegli **Condividi → Aggiungi alla schermata Home** (attiva Apri come app web se presente). Su Android, apri Chrome → ⋮ → Installa app o Aggiungi alla schermata Home, se disponibile.

Per usare il timer di sistema iPhone, seleziona **Timer iPhone** nelle impostazioni di Quadro, apri [Timer Quadro](https://www.icloud.com/shortcuts/d1c1385c7af04743afa9ad81454c1185) e tocca **Aggiungi comando rapido**. Torna in Quadro, usa **Prova 5 secondi**, poi **Applica**. È facoltativo; il timer integrato funziona senza Comandi Rapidi.

Il precedente indirizzo `/fogli/` reindirizza a `/sheets/`. La radice del progetto GitHub e lo scope della web app non cambiano. Se il comando apre un'altra web app, aggiungi Quadro alla Home partendo da `/sheets/` e riprova. Prima di rimuovere l'installazione precedente, verifica che tutte le bozze siano sincronizzate.

<a name="adapt-the-example-template"></a>
## Adatta il modello evoluto

Il modello è più di un diario: le formule suggeriscono carichi, serie e decisioni di recupero. Usalo come base se la struttura è adatta alle tue esigenze. La mappa seguente è un riferimento, non sostituisce l'ispezione del foglio corrente.

<details>
<summary>Esplora il modello evoluto — esercizi, programmazione e limiti</summary>

### Come iniziare

1. [Guarda il modello](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit) in sola lettura per valutarlo.
2. [Crea la tua copia](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy): accedi con Google e tocca **Crea una copia**. La copia finisce nel tuo Google Drive ed è tua: puoi modificarla quanto vuoi. Il modello originale resta in sola lettura.
3. Usa la copia direttamente in Google Fogli oppure, se preferisci, aprila in [Quadro](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) da **Apri foglio → Collega Google Fogli**.
4. Leggi lo schema qui sotto, poi usa il [prompt universale](PROMPT.md) oppure il [riferimento tecnico di adattamento](#adaptation-prompt).

### 1. In breve

- **Quattro sedute fisse più una facoltativa:** Tirata, Gambe A, Spinta, Gambe B e Spalle (facoltativa). I giorni sono liberi; l'ordine proposto è Tirata, Gambe A, Spinta, Gambe B.
- **Ciclo di 24 settimane** diviso in 6 blocchi da 4. Serie, ripetizioni, RIR e pause cambiano da un blocco all'altro.
- **Carichi automatici:** dopo ogni seduta la scheda legge kg, ripetizioni e RIR finale e propone i kg della volta dopo.
- **Scarico automatico** quando due settimane di fila mostrano cali e fatica. In ogni momento puoi forzarlo o annullarlo.
- **Tutto è nel foglio:** formule normali di Google Fogli, senza script, trigger, componenti aggiuntivi o configurazioni esterne. La sola copia nel proprio Drive è sufficiente; Quadro è facoltativo.
- **Storico:** i dati registrati nei diari restano nel foglio. Le prescrizioni calcolate non sono automaticamente immutabili. Configura il ciclo prima di iniziare e mantieni le impostazioni generali durante l'uso normale. Prima di cambi globali eccezionali conserva una versione nella cronologia di Google Fogli. Usa il registro in Opzioni per le modifiche supportate e consulta Controllo, righe 65–67. Per la fotografia tecnica a soli valori, vedi [protezione dello storico](STORICO.md).

### 2. Gli esercizi

| Seduta | Esercizi in ordine | Scelte già previste |
| --- | --- | --- |
| Tirata | Trazioni zavorrate + back-off · Rematore bilanciere · Alzate posteriori · Alzate laterali · Curl bicipiti · Avambracci · Addome ai cavi · cyclette | Varianti ai cavi per posteriori e laterali. «Rematore supportato» è un posto libero, spento |
| Gambe A | Bulgarian squat al multipower · Hip thrust · Leg curl seduto · Leg extension · Iperestensioni 45° · Calf raise in piedi | Back squat al posto del Bulgarian (Personalizza, righe 73–98) |
| Spinta | Panca piana + back-off · Dips zavorrate · Alzate laterali (1 serie) · Pushdown tricipiti · Dragon flag + addome ai cavi · cyclette | Croci al posto dei dips; panca inclinata facoltativa (Personalizza B38); rotella, crunch con peso o alla sbarra per l'addome |
| Gambe B | RDL bilanciere · Leg extension · Leg curl seduto · Adductor machine · Abductor machine · Calf raise seduto | Polpacci +1 serie per seduta, anche in Gambe A, quando il recupero è buono (Personalizza B39) |
| Spalle (fac.) | Military press al multipower, 2 serie + 1 back-off · circuito di alzate · circolari facoltative | Sotto la panca, in Spinta, scegli se fare la Military qui, in Spinta o saltarla |

**Ruoli.** Ogni esercizio ha un ruolo, e dal ruolo dipendono ripetizioni, RIR e pause.

| Ruolo | Esempi | Ripetizioni | RIR | Pausa |
| --- | --- | --- | --- | --- |
| Fondamentale | trazioni, panca, rematore, dips, Military, Bulgarian, hip thrust, RDL | 4–12 secondo il blocco | 3 nella prima settimana del blocco, poi 2 | 2:30–4:00 |
| Back-off | serie più leggere dopo trazioni, panca e Military | 6–12 | 3 | 2:30 |
| Complementare | leg curl, leg extension, curl, pushdown, rematore supportato | 8–12 o 10–15 | 3 · 2 · 1 · 2 nelle 4 settimane | 2:00 |
| Isolamento | alzate, adductor, abductor, avambracci, polpacci | 10–15 o 12–20 (con eccezioni, es. polpacci) | 3 · 2 · 1 · 2 (avambracci e iperestensioni sempre 3) | 1:30–2:00 |
| Addome | Dragon flag, crunch ai cavi e alternative | 4–15 | 1–3 | 1:30 |

### 3. Il ciclo di 24 settimane

| Blocco | Settimane | Fondamentali | Complementari | Isolamento |
| --- | --- | --- | --- | --- |
| Base e calibrazione | 1–4 | panca e trazioni 6–8, rematore e dips 8–10, gambe 8–12, RDL 6–10 | 8–12 | 10–15 |
| Ipertrofia I | 5–8 | 8–10 (Bulgarian e hip thrust 8–12, RDL 6–10) | 10–15 | 12–20 |
| Forza I | 9–12 | panca e trazioni 4–6, gli altri 6–8 | 8–12 | 10–15 |
| Ipertrofia II | 13–16 | panca, trazioni e gambe 8–12; rematore e dips 8–10; RDL 6–10 | 10–15 | 12–20 |
| Forza II | 17–20 | come Forza I | 8–12 | 10–15 |
| Forza e massa | 21–23 | panca e trazioni 6–10, gli altri come nel blocco base | 8–12 | 10–15 |
| Confronto | 24 | serie ridotte, per confrontare i risultati a fine ciclo | | |

La prima settimana riduce le serie di molti esercizi da 3 a 2 per calibrare. Consulta Volumi per le serie previste ed effettive della settimana e delle varianti scelte, comprese quelle dei glutei. Il peso delle indirette è una convenzione configurabile in Opzioni, non una misura fisiologica.

### 4. Come decide i carichi

Dopo ogni seduta la scheda guarda kg usati, ripetizioni di ogni serie e RIR dell'ultima serie, e decide uno di questi esiti.

- **Aggiungi ripetizioni:** stessi kg, finché tutte le serie arrivano in cima al range con il margine previsto.
- **Microincrementa:** in cima al range con margine, i kg salgono di un passo minimo. Se succede due volte di fila con ampio margine, possono salire di due passi.
- **Passo troppo grande:** se il passo supera il 10% del carico totale e l'aumento non è sostenibile, il motore può estendere il target entro il margine configurato in Opzioni (di norma +2 ripetizioni); poi suggerisce microcarichi o altro attrezzo.
- **Mantieni:** RIR più basso del previsto, oppure recupero settimanale scarso (1–2 su 5).
- **Riduci:** seduta negativa, cioè tecnica non pulita, ripetizioni sotto il minimo o RIR molto sotto il previsto. La correzione è graduata sul carico totale, secondo Opzioni (prudente 5%, massima 15% di default), arrotondata al passo; se il passo obbliga a una correzione eccessiva propone una calibrazione. Due negative confrontabili suggeriscono di rivedere il volume.
- **Stallo:** tre sedute confrontabili senza miglioramenti, con recupero buono.
- **Cambio di blocco:** i nuovi kg si ricavano dall'1RM stimato, kg totali × (1 + (ripetizioni dell'ultima serie + RIR finale) / 30), quando valido; con una ripetizione usa i kg totali. Il carico di transizione è limitato a −20% / +7,5% del totale precedente.
- **Zavorre:** per trazioni e dips il calcolo usa peso corporeo più zavorra; il peso viene da Monitoraggio.
- **Scarico:** metà serie arrotondata in alto, RIR 4, circa il 12% di kg in meno e pause più brevi di 30 secondi entro il minimo. Scatta da solo dalla settimana 3, quando in ciascuna delle due settimane precedenti ci sono almeno 2 cali, recupero o sonno ≤ 2/5 e almeno 4 prestazioni valide su 2 o più sedute. In Recupero puoi scegliere «Scarica» o «Non scaricare».
- **Pause adattive:** 30 secondi in più dopo una seduta negativa, con recupero scarso o se le ripetizioni calano più del 20% tra la prima e la seconda serie.
- **Casi particolari:** una seduta «Sotto tono» non cambia il riferimento. «Rientro» alleggerisce le sedute dopo una pausa. «Stop mentale» e «Causa incerta» restano nel diario senza abbassare i carichi. Con dolore articolare la guida si sospende.

### 5. Cosa puoi cambiare

| Modifica | Difficoltà | Dove |
| --- | --- | --- |
| Usare le varianti già previste: Back squat, Croci, cavi, panca inclinata, addome, polpacci extra, Military | Facile | Menu in Personalizza e nelle sedute |
| Sostituire un esercizio con uno dello stesso ruolo e degli stessi muscoli, per esempio rematore bilanciere → rematore con manubrio | Facile | Sostituzione controllata del nome completo, incluse formule e convalide; per i fondamentali anche il menu di Massimali B47; passo minimo e nota in Personalizza |
| Togliere un esercizio | Facile | Disattiva con l'opzione prevista o serie base a 0 nelle righe interessate, preservando formule condizionali |
| Cambiare un'opzione del motore a ciclo avviato | Facile | Registro «Modifiche a ciclo avviato» in Opzioni, righe 43–54: il valore iniziale non va toccato |
| Cambiare serie, ripetizioni, RIR o pausa | Media | Colonne E–I di Calcoli, una riga per settimana |
| Sostituire con un esercizio che allena altri muscoli | Media | Come sopra, più le formule di Volumi |
| Passare da un esercizio a zavorra a uno con carico esterno, per esempio trazioni → lat machine | Media | Colonne L e AX di Calcoli, testi e note |
| Aggiungere un esercizio in Tirata | Media | Riaccendi il posto libero «Rematore supportato», riga 10 di Calcoli, e rinominalo |
| Aggiungere un esercizio dove non c'è un posto libero, cambiare il numero di sedute o la durata del ciclo | Difficile, sconsigliato | Servono nuove righe in Calcoli, nuove carte nei diari e nuovi controlli |

Per restare coerente con le evidenze: sostituisci con lo stesso schema motorio e gli stessi muscoli, mantieni il ruolo e il suo range di ripetizioni, cambia il volume per gradi e controlla in **Volumi** e **Tempi** che la settimana resti equilibrata e nei minuti disponibili. Lavora sempre su una copia, mai sul modello pubblico.

### 6. Cambiare obiettivo

La scheda non è legata a un unico obiettivo. Molte righe di Calcoli condividono la logica di progressione, ma alcune hanno dipendenze specifiche: verifica prima famiglia, varianti, collegamenti e unità di carico. Se cambi questi numeri e gli esercizi, ottieni un programma diverso che usa le stesse formule già collaudate: carichi guida, progressione, scarico, rientro, volumi e tempi.

| Obiettivo | Come si ottiene con il motore |
| --- | --- |
| Forza | Fondamentali con poche ripetizioni (per esempio 3–6) e RIR 1–3, pause lunghe, meno accessori, blocchi che preparano il confronto di fine ciclo |
| Ipertrofia | Più serie per muscolo, range da 6–12 a 12–20, RIR 0–3, accessori per i muscoli prioritari |
| Forma generale, principiante, ritorno all'attività | Esercizi stabili e facili da imparare, RIR 2–4, range ampi, volume moderato |
| Allenamento a casa con manubri | Esercizi con manubri o a corpo libero, passo minimo piccolo, range di ripetizioni ampi |
| Sedute diverse, per esempio full body | Riusa i posti compatibili, verifica l'agenda e aggiorna Volumi. Se la struttura non si adatta, costruisci una scheda da zero. |

**Limiti del motore da conoscere:**
- **Sedute e posti:** 4 sedute base più una facoltativa, 24 settimane e un numero fisso di posti per seduta (9 in Tirata e Spinta, 6 in Gambe A e Gambe B, 3 in Spalle).
- **Giorni:** l'agenda segue le sedute registrate, non il calendario. Con 3 giorni a settimana una settimana del programma dura in media circa 9–10 giorni; valuta se questa sequenza è adatta al tuo obiettivo.
- **Valori ammessi:** al massimo 4 serie per esercizio, ripetizioni intere da 0 a 50, RIR intero da 0 a 10. La stima dell'1RM usa solo serie con RIR da 0 a 3 e con ripetizioni + RIR fino a 10.
- **Tipo di progressione:** doppia progressione guidata dal RIR, adatta a forza e ipertrofia. Percentuali fisse dell'1RM, velocità, tempo sotto tensione e circuiti a tempo si possono solo approssimare.
- **Back-off:** calcolano i kg dal fondamentale della stessa seduta, quindi tienili in coppia con il loro fondamentale.
- **Posti con logica propria:** Bulgarian / Back squat, Military, dips / croci, panca inclinata, addome, alzate con variante ai cavi, polpacci extra e zavorre. Per esercizi molto diversi usa prima i posti normali.
- **Ricalcolo dei kg:** il motore divide il ciclo in blocchi di 4 settimane. Un RIR diverso a inizio blocco ricalcola i kg; un range di ripetizioni diverso li ricalcola in qualsiasi settimana.
- **Togliere una seduta intera** (tutte le serie a 0) si può, ma va collaudato: l'agenda la considera chiusa, mentre alcuni promemoria la usano ancora.

</details>

<a name="adaptation-prompt"></a>
### Prompt tecnico di adattamento

Usa questo riferimento dettagliato solo per il percorso B. Prima delle modifiche leggi il foglio effettivo.

<details>
<summary>Apri il prompt tecnico completo di adattamento</summary>

```text
Obiettivo del programma (come il modello oppure nuovo: forza, ipertrofia, forma generale, casa…), livello ed esperienza: […]
Attrezzatura disponibile, giorni a settimana, minuti per seduta, limiti o fastidi: […]
Cosa vorrei togliere, aggiungere o cambiare, anche in modo vago: […]
Accesso alla mia copia (Google Fogli collegato / file .xlsx allegato / nessuno, guidami a mano): […]
Vincolo: la copia deve funzionare autonomamente in Google Fogli, senza Apps Script, trigger, add-on o servizi esterni; non riscrivere settimane registrate.
Unità (kg o lb): […]
Link della mia copia, se l'ho già creata: […]

Modello originale, in sola lettura: https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit
Per creare la propria copia nel proprio Google Drive: https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy
Quadro, per usare la copia dal telefono: https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/

Sei un preparatore esperto di allenamento con i pesi e un esperto di Google Fogli. Ho una copia personale della scheda di esempio di Quadro (https://github.com/Mattboxx/quadro-workout-sheet-viewer). La scheda ha algoritmi elaborati e formule già collaudate che voglio usare come base. Posso cambiare solo alcuni esercizi oppure l'obiettivo dell'intero programma. In ogni caso conserva il motore e cambia solo i dati che lo guidano (esercizi, serie, ripetizioni, RIR, pause, passi minimi), senza rompere i calcoli e restando coerente con le evidenze scientifiche per il mio obiettivo. Rispondi nella mia lingua; traduci il foglio soltanto se te lo chiedo (vedi TRADUZIONE FACOLTATIVA). Lavora in quattro fasi: raccogli le informazioni mancanti, proponi un programma personale e chiedi un'unica approvazione prima delle modifiche. Non richiedere conferme ripetute per operazioni già concordate; fermati per rischi concreti sui dati o modifiche strutturali non autorizzate.

PRIMA DI INIZIARE
Se non ho ancora una copia, dimmi di aprire il link per creare la copia, accedere con Google e scegliere «Crea una copia»: la copia finisce nel mio Drive ed è quella su cui lavoreremo. Poi dimmi che posso usarla direttamente in Google Fogli o, facoltativamente, in Quadro con «Apri foglio → Collega Google Fogli». Non richiedere Apps Script, trigger, componenti aggiuntivi, servizi esterni o un account diverso da Google. Il modello originale non va mai modificato. Se puoi aprire indirizzi web, puoi studiare il modello originale anche scaricandolo in sola lettura come .xlsx: https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/export?format=xlsx

FASE 1 · SPIEGAMI COM'È FATTA
Spiegami in modo semplice, con una tabella per seduta, gli esercizi, i blocchi del ciclo e come la scheda decide carichi e scarichi (vedi MODELLO ATTUALE). Se puoi leggere la mia copia, controlla prima che corrisponda alla descrizione e segnalami le differenze, per esempio Back squat, Croci, panca inclinata o esercizi già cambiati.

FASE 2 · CHIEDIMI COSA VOGLIO CAMBIARE
Fammi poche domande alla volta. Prima chiedimi se voglio tenere l'obiettivo del modello o cambiarlo. Se lo cambio, chiedi obiettivo, livello, giorni, tempo e attrezzatura, e poi proponi tu la struttura. Solo se voglio modificare il programma, chiedi quali esercizi togliere, aggiungere o sostituire e perché (attrezzatura, fastidi, preferenze), e le priorità muscolari. Non proporre modifiche che non ho chiesto, salvo problemi di sicurezza o di coerenza: in quel caso spiegameli.

FASE 3 · PROPONI IL PIANO
Per ogni modifica indica:
- cosa cambia;
- perché è coerente: schema motorio, muscoli, ruolo, ripetizioni, RIR, pausa;
- le serie settimanali per muscolo prima e dopo;
- la difficoltà sul foglio (facile, media, difficile) e le celle coinvolte.
Se l'obiettivo cambia, presenta prima il nuovo programma completo: una tabella per seduta con esercizio per ogni posto, ruolo e, per ogni blocco, serie, ripetizioni, RIR e pausa; poi le serie settimanali per muscolo. Spiega perché è adatto all'obiettivo e dove il motore lo può solo approssimare (vedi LIMITI DEL MOTORE).
Se una richiesta è difficile da realizzare, proponi l'alternativa più semplice che ottiene lo stesso scopo. Distingui ciò che è sostenuto da prove solide da ciò che è una scelta pratica. Verifica le fonti quando puoi accedervi; cita revisioni, meta-analisi e linee guida pertinenti. Distingui evidenza, convenzioni operative e preferenze. Non inventare fonti. Aspetta il mio ok.

FASE 4 · APPLICA E VERIFICA
- Se puoi modificare il foglio: lavora solo sulla mia copia. Rileggi le celle prima di cambiarle e dopo, e controlla che le formule non diano errori.
- Se non puoi: dammi istruzioni passo passo, foglio per foglio, con celle esatte e valore vecchio → nuovo. Raggruppa le modifiche ripetute, per esempio «Calcoli, colonna F, righe 8, 38, 68 … 698: 8 → 10».
- Non farmi reimportare un file Excel come nuovo foglio Google: cambierebbero gli identificativi delle linguette e i collegamenti interni smetterebbero di funzionare.
Alla fine fammi fare questo collaudo in una copia di prova senza dati reali. Apri in Google Fogli la seduta modificata alla settimana 1 (anche in Quadro, se lo uso) e controlla nome, prescrizione e kg guida. Scrivi dati di prova (kg, ripetizioni, RIR finale) e controlla il messaggio sotto le serie e «Prossima: X kg». Controlla Volumi e Tempi. Poi cancella i dati di prova.

MODELLO ATTUALE
- Sedute: Tirata, Gambe A, Spinta, Gambe B (obbligatorie) e Spalle (facoltativa). Giorni liberi.
  Tirata: trazioni zavorrate + back-off, rematore bilanciere, alzate posteriori, alzate laterali, curl bicipiti, avambracci, addome ai cavi, cyclette. Posto libero spento: rematore supportato.
  Gambe A: Bulgarian squat al multipower (o Back squat), hip thrust, leg curl seduto, leg extension, iperestensioni 45°, calf raise in piedi.
  Spinta: panca piana + back-off, dips zavorrate (o croci), alzate laterali (1 serie), pushdown tricipiti, Dragon flag + addome ai cavi (o rotella, crunch con peso, crunch alla sbarra), cyclette. Panca inclinata facoltativa.
  Gambe B: RDL bilanciere, leg extension, leg curl seduto, adductor, abductor, calf raise seduto.
  Spalle: Military press al multipower 2 serie + 1 back-off (oppure in Spinta, o saltata), circuito di alzate, circolari facoltative.
- Ciclo di 24 settimane in 6 blocchi da 4: Base e calibrazione (1–4), Ipertrofia I (5–8), Forza I (9–12), Ipertrofia II (13–16), Forza II (17–20), Forza e massa (21–23), Confronto (24, serie ridotte). La settimana 1 usa 2 serie per calibrare.
- Ruoli (colonna Famiglia di Calcoli):
  fondamentale (power, legs, hinge): 4–12 rip secondo il blocco; RIR 3 nella prima settimana del blocco, poi 2; pausa 2:30–4:00;
  back-off: 6–12 rip, RIR 3, pausa 2:30;
  complementare (mid): 8–12 o 10–15 rip, RIR 3/2/1/2 nelle 4 settimane, pausa 2:00;
  isolamento (iso, calf): 10–15 o 12–20 rip, RIR 3/2/1/2, pausa 1:30–2:00;
  addome (core, leva, corpo libero): 4–15 rip.
  Nei blocchi di forza i fondamentali scendono a 4–6 o 6–8; in quelli di ipertrofia salgono a 8–12 e gli accessori a 10–15 o 12–20.
- Calcola i volumi effettivi del programma da Volumi e Muscoli per le varianti selezionate, distinguendo dirette, indirette, previste ed effettive. Il peso delle indirette in Opzioni è una convenzione di conteggio, non una misura fisiologica.
- Carichi: doppia progressione con il passo minimo dell'attrezzo.
  Stessi kg finché tutte le serie arrivano in cima al range con il RIR previsto; poi +1 passo, o +2 solo se due prestazioni confrontabili hanno avuto ampio margine e rispettano i limiti di incremento.
  Se il passo supera il 10% del carico totale e l'aumento non è sostenibile, il motore estende il target entro il margine configurato in Opzioni (default +2 ripetizioni), poi suggerisce microcarichi o altro attrezzo.
  Mantiene con RIR più basso del previsto o con recupero settimanale 1–2/5.
  Dopo una seduta negativa può ridurre il carico: la correzione locale è graduata sul totale, secondo Opzioni (default 5% prudente, 15% massimo), arrotondata al passo. Se il passo impone una correzione superiore al limite, suggerisce di calibrare. Due negative confrontabili suggeriscono di rivedere il volume.
  Segnala lo stallo dopo tre sedute confrontabili senza progressi.
  Al cambio di blocco ricava i kg dall'1RM stimato, kg totali × (1 + (ripetizioni dell'ultima serie + RIR finale) / 30), quando valido; con una ripetizione usa il totale. La transizione è limitata a −20% / +7,5% del totale precedente.
  Per trazioni e dips il totale è peso corporeo (da Monitoraggio) + zavorra.
- Scarico: metà serie arrotondata in alto, RIR 4, circa −12% di kg, pause −30 s entro il minimo. Automatico dalla settimana 3 se, in ciascuna delle 2 settimane precedenti, ci sono almeno 2 cali, recupero o sonno ≤ 2/5 e almeno 4 prestazioni valide su 2 o più sedute. L'utente può scegliere «Scarica» o «Non scaricare» in Recupero.
- Pause adattive: +30 s dopo una seduta negativa, con recupero scarso, o se le ripetizioni calano più del 20% tra la serie 1 e la 2.
- Altri stati: «Sotto tono» non cambia il riferimento; «Rientro» alleggerisce dopo una pausa; «Stop mentale» e «Causa incerta» non abbassano i carichi; con dolore articolare la guida si sospende. Polpacci +1 serie dopo 2 settimane con buon recupero (se attivato in Personalizza B39).

COSA SI PUÒ CAMBIARE, DAL PIÙ FACILE AL PIÙ DIFFICILE
1. Varianti già previste: Back squat, Croci, varianti ai cavi, panca inclinata, alternative per l'addome, polpacci extra, posizione della Military. Si scelgono dai menu.
2. Sostituzione con lo stesso ruolo e gli stessi muscoli: cambia il nome ovunque, passo minimo e nota in Personalizza, eventuali testi di istruzione nella seduta.
3. Togliere un esercizio: serie base (colonna E di Calcoli) a 0 nelle sue 24 righe. La carta resta ma risulta «non pianificata» ed esce da volumi e tempi.
4. Cambiare serie, ripetizioni, RIR o pausa: colonne E–I di Calcoli, per settimana, rispettando l'alternanza dei blocchi.
5. Esercizio che allena altri muscoli: come sopra, più l'aggiornamento delle formule di Volumi.
6. Da esercizio a zavorra a carico esterno o viceversa: colonne L (peso corporeo) e AX (zavorra) di Calcoli, testi e note.
7. Aggiungere un esercizio: usa un posto libero (in Tirata «Rematore supportato», riga 10 di Calcoli, spento in tutte le settimane) e rinominalo. Creare nuove carte, nuove sedute o cambiare la durata del ciclo è sconsigliato: richiede nuove righe in Calcoli, nuove carte nei diari e nuovi controlli. Proponimelo solo se non c'è alternativa e spiegami il lavoro.
8. Cambiare obiettivo: tieni il motore e riscrivi i dati. Le parti da cambiare sono:
   - gli esercizi nei posti;
   - le colonne E–I, AR, AS e AT di Calcoli, settimana per settimana;
   - i nomi dei blocchi, che sono testi nelle formule delle intestazioni settimanali dei diari (per esempio «Base e calibrazione»);
   - passi minimi, note e minuti disponibili in Personalizza;
   - la mappa di Volumi.
   Le linguette delle sedute si possono rinominare solo dopo avere verificato tutte le dipendenze testuali, link e regole.

LIMITI DEL MOTORE
- 4 sedute base più Spalle facoltativa, 24 settimane, posti fissi: 9 in Tirata e Spinta, 6 in Gambe A e Gambe B, 3 in Spalle. Non tutti i posti sono intercambiabili: alcuni hanno logiche proprie. Verifica ruolo, unità di carico, dipendenze, varianti e back-off.
- L'agenda avanza quando le 4 sedute base sono chiuse, non con il calendario. Con 3 giorni a settimana una settimana del programma dura in media 9–10 giorni; verifica che sia adatto all'obiettivo. Una seduta con tutte le serie a 0 risulta chiusa, ma il promemoria di peso, recupero e sonno dipende dalle sedute di gambe: collauda prima di proporlo.
- Al massimo 4 serie per esercizio (colonne Serie 1–4). Ripetizioni intere da 0 a 50, RIR intero da 0 a 10. La stima dell'1RM usa serie con RIR da 0 a 3 e ripetizioni + RIR fino a 10.
- Progressione: doppia progressione guidata dal RIR con passo minimo. Non gestisce percentuali fisse dell'1RM, velocità, tempo sotto tensione o circuiti a tempo: puoi solo approssimarli con range e RIR.
- I back-off calcolano i kg dal fondamentale della stessa settimana, tra l'80 e il 95% del suo totale: riga 9 da 7, 26 da 22, 728 da 727, e così via nelle settimane seguenti. Tienili in coppia.
- Posti con logica propria: 11–12 (variante ai cavi), 16–17 (Bulgarian / Back squat), 21 e 36 (polpacci extra), 23 e 727–729 (Military e Spalle), 24 e 799 (dips / croci), 25 (panca inclinata), 29–30 e 823–825 (addome), 7, 9 e 24 (zavorre). Per esercizi molto diversi preferisci gli altri posti.
- Il motore usa blocchi di 4 settimane (INT((settimana−1)/4)). Un RIR diverso a inizio blocco ricalcola i kg dall'1RM stimato; un RIR diverso dentro il blocco no. Un range di ripetizioni diverso ricalcola i kg in qualsiasi settimana.

MAPPA TECNICA
- Linguette:
  INIZIA QUI (home e agenda);
  Tirata, Gambe A, Spinta, Gambe B, Spalle (fac.) (diari);
  Cardio, Monitoraggio, Recupero, Rientro;
  Progressi, Massimali, Calcola 1RM;
  Personalizza (impostazioni) e Opzioni (opzioni del motore e modifiche a ciclo avviato);
  Controllo;
  GUIDA;
  Tempi, Volumi, Muscoli, Rinnovo;
  Calcoli, Archivio e Storico (nascoste: mostrale dall'elenco dei fogli).
- Diari: un blocco per settimana. In Tirata e Spinta ogni 75 righe dalla riga 16, in Gambe A e Gambe B ogni 51 righe dalla 16, in Spalle ogni 30 righe dalla 12.
  Ogni carta ha: titolo (testo fisso, a volte con un'aggiunta come «· cambia variante ➡️»); prescrizione (formula); campi di input con convalida (kg, RIR finale, serie 1–4, Sforzo, Tecnica, Nota / stato); esito (formula con link) e «Prossima: X kg».
- Calcoli: una riga per esercizio e per settimana.
  Righe 7–726, le quattro sedute: riga = posto + 30 × (settimana − 1). Posti della settimana 1:
  7 trazioni zavorrate · 8 rematore bilanciere · 9 trazioni back-off · 10 rematore supportato (spento) · 11 alzate posteriori · 12 alzate laterali · 13 curl bicipiti · 14 avambracci · 15 addome ai cavi (Tirata) ·
  16 Bulgarian/Back squat · 17 hip thrust · 18 leg curl · 19 leg extension · 20 iperestensioni 45° · 21 calf raise in piedi ·
  22 panca piana · 23 Military in Spinta (attiva solo se scelta) · 24 dips zavorrate · 25 panca inclinata · 26 panca back-off · 27 alzate laterali (Spinta) · 28 pushdown · 29 Dragon flag · 30 addome ai cavi (Spinta) ·
  31 RDL · 32 leg extension · 33 leg curl · 34 adductor · 35 abductor · 36 calf raise seduto.
  Righe 727–798: Spalle, 3 per settimana (Military, back-off, circuito). 799–822: croci. 823–894: alternative per l'addome, 3 per settimana. 895–918: circolari facoltative.
- Colonne di Calcoli che puoi cambiare:
  C nome (testo);
  D famiglia (etichetta);
  E serie base (0 = spento; alcune celle sono formule legate a una scelta, per esempio la panca inclinata o il Back squat: in quel caso modifica i numeri dentro la formula);
  F ripetizioni minime;
  G ripetizioni massime (formula =IF(CE…;MIN(max;F…+1);max): cambia entrambe le costanti);
  H RIR;
  I pausa base in secondi;
  AR pausa massima;
  AS secondi per serie e AT secondi di transizione e rampe (servono a Tempi);
  L peso corporeo e AX zavorra (solo trazioni e dips).
  J e K leggono passo minimo e carico iniziale da Personalizza: controlla quale riga legge ogni esercizio, perché alcune righe la condividono (le back-off usano quella del fondamentale) e alcune etichette di Personalizza non coincidono con il nome. Tutte le altre colonne di Calcoli sono il motore: non toccarle. Calcoli arriva fino alla colonna DT; la matrice settimanale delle opzioni occupa CU:DS (CV:DS per i valori delle 24 settimane); DT contiene colonne/celle di servizio. Verifica la struttura reale prima di intervenire.
- Personalizza: righe 7–36 kg di partenza (C), passo minimo (D), nota (E), 1RM noto (F); righe 37–39 scelte; 43–46 minuti disponibili; 48–49 data e prima settimana; 54–55 back-off; 58–72 Spalle, varianti, Back squat, croci, accessori.
- Opzioni: righe 7–22 parametri del motore, con il valore iniziale in B. Prima di iniziare il ciclo puoi cambiarli in B. A ciclo avviato lascia B com'è e registra la modifica in A43:C54 («Modifiche a ciclo avviato»: opzione, settimana da cui vale, numerata come nei diari, e nuovo valore). Per i parametri gestiti dal registro, le settimane precedenti restano calcolate con il valore di prima. Gli altri dati globali possono ancora ricalcolarle. La linguetta nascosta Storico può conservare una fotografia a soli valori, salvata manualmente: non è un archivio automatico. Controllo, righe 65–67, segnala fotografie mancanti, ricalcoli rilevati ed errori del motore o dei diari. Prima di cambiare un'impostazione globale, conserva una versione nominata o copia privata. Non riscrivere settimane già registrate. Vedi STORICO.md nel repository.
- Volumi: ogni settimana ha un blocco di 17 righe per gruppo muscolare. Le serie previste leggono W e le effettive BD di Calcoli, con gli eventuali circuiti e le varianti secondo le formule correnti. Verifica entrambi i riepiloghi e la legenda; Muscoli mostra dettagli aggiuntivi.
- Nomi degli esercizi. Compaiono in tre modi:
  1. come testo fisso nei diari (24 volte), in Calcoli C, Personalizza B, Volumi, Rinnovo, Controllo e INIZIA QUI;
  2. dentro alcune formule: titoli delle carte composti come ="Alzate laterali · "&variante, e Massimali, che confronta l'esercizio scelto nel menu B47 con i nomi dei fondamentali (per esempio "Trazioni zavorrate", "Dips zavorrate", "Bulgarian squat multipower");
  3. nei menu: Massimali B47 elenca i fondamentali, a volte con un nome abbreviato come «Military multipower». Progressi e Personalizza hanno il menu Bulgarian / Back squat.
  Per rinominare: mostra i fogli nascosti, poi Modifica → Trova e sostituisci su tutti i fogli, con maiuscole e minuscole e con «Cerca anche all'interno delle formule». Sostituisci il nome completo, mai una parola sola. Controlla il numero di sostituzioni. Poi aggiorna a mano le voci dei menu che contengono il nome, perché Trova e sostituisci non modifica le convalide. Infine rileggi le note che parlano del vecchio esercizio.
- Testi che le formule confrontano: voci dei menu e stati, per esempio Dips, Croci, Bulgarian, Back squat, In Spinta, 5ª seduta, Saltata, Sotto tono, Rientro, Circuito, Solo cavo, Rotella, Crunch peso, Sbarra, Scarica, Non scaricare, Fatto, le voci di Nota / stato. Non cambiarli. Se è indispensabile, cerca il testo in tutte le formule, nella formattazione condizionale e nelle convalide e aggiorna tutto insieme.
- Formule: il file usa le impostazioni italiane. Nella barra della formula le funzioni sono in italiano e il separatore è «;». Via API scrivi i nomi inglesi con «;». In TESTO() i formati usano il punto decimale, per esempio "0.0#". Un nome di variabile di LET non può coincidere con il nome italiano di una funzione.
- Quadro: conserva le convalide degli input; la regola automatica supporta anche altri casi documentati nel prompt di costruzione. Sul telefono si vedono le prime 4 colonne. I collegamenti interni hanno la forma #gid=<id>&range=A1; una copia del file conserva gli id. Quadro riconosce alcune celle dal testo: non cambiare «Altre settimane», «Conferma Rientro →», «Peso medio sett. 1» (Monitoraggio) e «Nuovo peso (kg)» (Rinnovo).

REGOLE SCIENTIFICHE
- Sostituisci con lo stesso schema motorio (spinta o tirata orizzontale o verticale, squat o affondo, hip hinge, isolamento dello stesso distretto) e gli stessi muscoli principali. Considera stabilità, profilo di resistenza e rischio tecnico.
- Mantieni il ruolo e il suo range: carichi pesanti e poche ripetizioni solo su multiarticolari stabili e con buona tecnica; isolamenti e macchine da 8–10 ripetizioni in su.
- Volume: per l'ipertrofia più serie settimanali danno in media più crescita, con rendimenti decrescenti. Parti dal volume attuale, cambia per gradi (poche serie per muscolo a blocco) e usa il coefficiente configurabile in Opzioni per le indirette, senza trattarlo come misura fisiologica.
- Frequenza: distribuisci il lavoro secondo obiettivo, volume, recupero e disponibilità. Due stimoli possono essere pratici, non sono una soglia obbligatoria.
- Intensità: RIR 0–3 funziona per l'ipertrofia. Sui fondamentali pesanti resta di solito a RIR 2–3; non portare a cedimento gli esercizi tecnici.
- Pause: 2–4 minuti sui multiarticolari, 1–2 sugli isolamenti.
- Progressione: scegli attrezzi con un passo minimo adatto. Se il passo è grande rispetto al carico, usa un range di ripetizioni più ampio.
- Se l'obiettivo resta quello del modello, mantieni la struttura a 6 blocchi e l'onda del RIR. Se cambia, progetta una periodizzazione adatta al nuovo obiettivo, settimana per settimana. In ogni caso mantieni l'equilibrio fra spinta e tirata e fra quadricipiti e femorali, salvo richieste precise.
- Controlla in Tempi che ogni seduta resti nei minuti disponibili. Se serve tagliare, conserva gli esercizi prioritari per l'obiettivo e riduci prima il lavoro meno utile, anche se multiarticolare.
- Dolore o patologie: non fare diagnosi, consiglia un professionista e proponi varianti meglio tollerate.

TRADUZIONE FACOLTATIVA
Traduci la copia solo se richiesto: nomi delle linguette, titoli, etichette, istruzioni, note, GUIDA, guida in INIZIA QUI, esercizi, menu e testo generato dalle formule. Il comportamento numerico deve restare identico.
- Distingui testi soltanto visibili da testi confrontati dalle formule: questi ultimi (Sotto tono, Saltata, Rientro, Scarica, Non scaricare, Facile, Giusta, Molto dura, Pulita, Da migliorare, Nota / stato, Dips, Croci, Bulgarian, Back squat, In Spinta, 5ª seduta; MANCANO DATI, DATI NON VALIDI, VERIFICA DATI, OK, SALTATA, PARZIALE, Normale, Scarico, Fatto, Da fare…) devono essere aggiornati coerentemente in tutte le formule, convalide, formattazioni condizionali e valori già inseriti, oppure restare invariati.
- Cerca i letterali completi tra virgolette (ad esempio "Saltata" → "Skipped"), non sostituzioni parziali. Verifica separatamente menu, regole e valori. Controlla confronti con prefisso e lunghezza fissa (LEFT(AO7;11)="MICROCARICO", LEFT(x;7)="SCARICO"), concatenazioni ("Serie "&n, "SETT. "&n) e codici con prefissi comuni (SCARICO e SCARICO FATICOSO).
- Verifica tutte le dipendenze prima di ogni sostituzione. Confronta risultati di Calcoli, INIZIA QUI e di tutte le sedute prima/dopo: differenze ammesse soltanto nella traduzione del testo. Prima applica e collauda le modifiche sportive, poi traduci.
- Per le scorciatoie facoltative del lettore /sheets/, conserva "Altre settimane" (calendario comprimibile) e "Conferma Rientro →" (azione inline) se presenti. I titoli SETT. 1 … SETT. 24 possono diventare WEEK 1 … WEEK 24; per i timer usa "Rest 3:00", "Recovery 90 sec", "Timer 0:30" o "Cardio 12:00". Le etichette "Peso medio sett. 1", "Nuovo peso (kg)" / "Peso ciclo nuovo" appartengono anche al riconoscimento storico del vecchio lettore; conserva o verifica queste etichette e ogni riferimento del foglio se usi quella compatibilità. Non sono requisiti universali del lettore /sheets/.
- Rinomina linguette solo previa verifica: i riferimenti normali e i link con gid possono restare validi, ma INDIRECT("Calcoli!BS3") e altre dipendenze testuali richiedono un aggiornamento; conserva Calcoli e Archivio o aggiorna e verifica tutte le regole.
- Il locale è italiano: se lo cambi, prova decimali, TEXT() e date. Mantieni kg salvo richiesta di lb; in quel caso verifica conversioni di valori, incrementi e limiti nelle formule e convalide (es. carichi 0–1000 kg e peso 30–350 kg).
- Se non puoi leggere/modificare tutte le dipendenze, non promettere la traduzione integrale: traduci solo etichette, istruzioni, note, GUIDA e nomi dimostrati indipendenti dai confronti, lasciando un glossario per i menu e messaggi rimasti originali.
- Verifica su una copia ogni linguetta a larghezza telefono, menu, settimana 1 delle sedute, messaggi, carico successivo, agenda INIZIA QUI e decisione di scarico in Recupero; rimuovi i dati sintetici.

COSE DA NON FARE
- Inserire o eliminare righe o colonne nei diari o in Calcoli.
- Rinominare le linguette o spostare le carte senza verificare tutte le dipendenze e senza approvazione strutturale.
- Togliere convalide dagli input.
- Toccare le colonne del motore.
- Cambiare il valore iniziale di Opzioni a ciclo avviato: usa il registro «Modifiche a ciclo avviato». Non riscrivere settimane già registrate e non presentare una fotografia manuale come automatica.
- Aggiungere Apps Script, trigger, componenti aggiuntivi, servizi esterni o formule circolari per congelare lo storico: il modello deve funzionare con la sola copia in Google Drive.
- Modificare il modello pubblico.
- Reimportare un .xlsx come nuovo foglio.
- Cambiare testi confrontati dalle formule senza aggiornare i confronti.

PRECEDENZA: questo è un riferimento per il percorso B, non un secondo questionario. Applica il flusso del prompt universale, spiega il modello prima delle domande specifiche e salta le domande superflue se voglio mantenerlo intatto. Verifica i dati e i riferimenti nel foglio corrente, le formule e le dipendenze prima di intervenire. Per variazioni di lingua o unità chiedi soltanto se pertinenti; non tradurre automaticamente. Per cambi eccezionali usa il registro Opzioni quando il parametro è supportato; la fotografia manuale è facoltativa, non un prerequisito dell'allenamento. Con configurazioni fisse, dimostra un difetto riproducibile prima di proporre modifiche strutturali allo storico. Usa il prompt universale per il collaudo proporzionato e la guida finale a Quadro.
```

</details>

<a name="work-offline"></a>
## Allenarsi offline

Apri il foglio online una prima volta nello stesso browser o web app che userai. Il menu mostra **Disponibile offline** quando l'installazione conserva l'app e la copia locale. Puoi riaprire l'ultimo foglio, navigare e compilare senza rete.

Con Excel puoi anche esportare offline. Con Google collegato il contatore mostra le modifiche **sul dispositivo** finché non vengono inviate. Quadro ritenta mentre è aperto; serve rete e accesso Google valido. Usa **Ricollega Google** se scaduto. I risultati delle formule si aggiornano quando Google torna raggiungibile. Verifica il salvataggio prima di cambiare dispositivo o cancellare i dati.

<a name="development-and-hosting"></a>
## Sviluppo e pubblicazione

Quadro è un sito statico GitHub Pages dalla radice di main. Non richiede build o abbonamento per l'esecuzione. Dalla radice del repository:

```sh
python -m http.server 8769 --bind 127.0.0.1
```

Apri [il lettore locale](http://127.0.0.1:8769/sheets/). File locali e link pubblici funzionano senza credenziali Google. Per Google collegato consulta [configurazione Google Cloud e deploy](CONFIGURAZIONE.md). Il client OAuth pubblicato è soggetto alle impostazioni di accesso Google; per un fork configura il tuo progetto.

- `sheets/` contiene lettore, parser e adattatore Google Fogli.
- `google.js` gestisce autorizzazione e richieste API; `sw.js` conserva l'app per l'uso offline.
- `test/` contiene controlli browser di editing, navigazione e sync con scritture simulate; la [guida mobile](sheets/README.md) descrive le opzioni.

[Guida mobile](sheets/README.md) · [Privacy](https://mattboxx.github.io/quadro-workout-sheet-viewer/privacy.html) · [Segnala un problema](https://github.com/Mattboxx/quadro-workout-sheet-viewer/issues)

[English version](README.en.md)
