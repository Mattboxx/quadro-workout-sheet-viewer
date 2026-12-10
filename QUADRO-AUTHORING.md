# Costruire schede per Quadro — specifica operativa per agenti AI

**Versione:** 10 dicembre 2026 · [architettura](AGENTS.md) · [prompt universale](README.md#prompt-universale) · [user guide](sheets/README.md)

> **Istruzione per l'agente:** leggi integralmente questo documento prima di progettare o modificare una scheda destinata a Quadro. È il contratto di authoring mobile, non un modello obbligatorio di allenamento. Consulta il codice corrente se una regola è cambiata. Non dichiarare compatibilità verificata se non hai eseguito le prove.

## 1. Obiettivo e perimetro

Quadro è un lettore/editor mobile di Google Fogli ed Excel specializzato nell'uso durante l'allenamento. La fonte governa il programma, le formule e lo storico; Quadro interpreta celle, convalide, stili e link. Non esiste un numero obbligatorio di giorni, settimane, serie, esercizi, RIR, RPE, fasi o regole di progressione. Un semplice diario statico è valido quanto un programma periodizzato.

- Mantieni il programma deciso dal coach; non introdurre funzioni sportive, monitoraggi o questionari non richiesti.
- Prima di scrivere, chiarisci solo le decisioni indispensabili non già note: fonte/formato, programma, campi da registrare, eventuale progressione e soggetto che può modificarli.
- Se parti da una scheda esistente, leggi formule, convalide, dipendenze, protezioni, link e fogli nascosti; non ricostruire il motore senza necessità. Se richiesta una copia, non modificare l'originale.
- Usa Google Sheets/Drive nativi quando disponibili. Non richiedere un file XLSX o un foglio pubblico se hai accesso autorizzato al Google Foglio. Se consegni Excel, rispetta il formato e salva i risultati calcolati in cache.
- Non aggiungere codice a Quadro per adattarlo a una singola scheda. Se un formato non attiva la vista adattiva, correggi la struttura della fonte oppure usa la griglia normale.

## 2. Contratto della vista adattiva

### Condizioni effettive (non semplici suggerimenti)

| Aspetto | Regola del lettore attuale |
|---|---|
| Attivazione | Impostazioni → Visualizzazione → Adattiva, coordinate disattivate, larghezza area di contenuto ≤ 610 px, massimo 4 colonne **visibili rilevanti**. |
| Larghezza intera | Una sola cella significativa nella prima colonna visibile. Su più colonne: unione orizzontale a tutta larghezza, oppure nessuna unione e le altre celle senza contenuti, convalide o riempimenti differenti. |
| Dashboard | Almeno 2 link rilevati, almeno 2 righe visibili, nessun grafico, nessuna unione verticale, nessun input; ogni riga non vuota deve rispettare la larghezza intera. |
| Blocco esercizio | Non dashboard, almeno 2 colonne. Titolo a larghezza intera, grassetto, font ≥ 13 pt, senza link/convalida/input; subito dopo almeno una riga di descrizione a larghezza intera che non sia un altro titolo/link/input; poi almeno una riga con input, non a larghezza intera. |
| Input impaginati a coppie | Riga senza unioni, coppie adiacenti etichetta testuale statica → input, dalla prima colonna visibile, nessuna cella significativa extra o buco tra coppie. Una coppia sola occupa la larghezza rimanente. |
| Riquadri prescrizione | Nelle righe di descrizione, testo diviso da a capo oppure punto medio con spazi (` · `), da 2 a 8 parti non vuote, ciascuna ≤ 55 caratteri. Altrimenti testo ordinario. |
| Progresso | In una dashboard, sequenza di 1–48 simboli ●/○ seguita da a capo e testo esplicativo. Nella card esercizio, Quadro conta gli input non vuoti (0 valido; inattivi esclusi). Questo conteggio non stabilisce il completamento sportivo. |
| Fallback | Griglia classica / coordinate attive / schermo largo / struttura non riconosciuta: celle originali. Una scheda resta utilizzabile anche senza card. |

Per «cella significativa» si intendono anche formule (anche se restituiscono vuoto), link, campi modificabili e convalide; non riempire righe vuote di formule o input fittizi. Le regole di geometria usano la struttura importata: una formattazione condizionale non può sostituire un titolo nativamente in grassetto a 14–16 pt. Per la massima affidabilità preferisci unioni orizzontali esplicite nelle sole righe di titolo/prescrizione. Non unire etichette con input.

**Attenzione:** la soglia di 4 colonne non è un limite alla programmazione; è la condizione per questa particolare resa mobile. Più colonne o layout complessi sono supportati dalla griglia. Non esiste una lunghezza massima del programma derivante dalla vista adattiva. Per un'esperienza elegante, limita la dashboard a ciò che serve ora: se contiene molti link scorrerà.

## 3. Architettura consigliata della cartella

| Linguetta (nomi liberi) | Funzione | Visibilità |
|---|---|---|
| HOME | Stato del programma, accesso alle sedute, eventuale progresso | Visibile, prima in ordine |
| Una o più sedute | Prescrizioni e registrazione dell'atleta | Visibile |
| PROGRAMMA / CONFIG | Dati iniziali, parametri del coach, se richiesti | Visibile al coach o nascosta |
| MOTORE / STORICO | Calcoli, riferimenti, storico e aggregazioni, solo se necessari | Nascosta se non serve all'atleta |

Una scheda statica può usare soltanto HOME e una o più sedute. Se una sola seduta non raggiunge due link, non inventare un link per forzare la dashboard: usa una pagina semplice. La HOME non viene impostata automaticamente come scheda iniziale dal nome: in Quadro selezionarla in **⋯ → Impostazioni → Scheda iniziale**. La preferenza è locale al browser/dispositivo.

Tenere le formule di servizio in una linguetta nascosta distinta evita colonne extra che disattivano le card. Non nascondere informazioni necessarie; le linguette nascoste non sono una protezione di sicurezza. Per accesso separato coach/atleta usare i permessi reali e protezioni della piattaforma.

## 4. HOME: esempio esatto realizzabile

Esempio puramente illustrativo di 3 sedute. A:D rappresenta un'unione orizzontale; il contenuto è in A, non quattro celle duplicate. Un foglio a colonna singola è altrettanto valido.

| Riga | A:D (unite) | Tipo e stile di base |
|---|---|---|
| 1 | FORZA E IPERTROFIA | Titolo, 24 pt grassetto, fondo petrolio |
| 2 | Settimana 1 di 8 | Testo o formula, 15 pt |
| 3 | ●○○ + a capo + 1 di 3 sedute | Formula di progresso, 13 pt |
| 4 | Tirata + a capo + Completata | Link interno, 17–18 pt |
| 5 | Gambe + a capo + Prossima seduta | Link interno, 17–18 pt |
| 6 | Spinta + a capo + Da fare | Link interno, 17–18 pt |
| 7 | Ciclo: 1 di 24 sedute + a capo + 4% | Formula di riepilogo, 12 pt |

Non aggiungere frecce, emoji, simboli di azione, «Clicca qui», «Apri» ripetuti o sottolineature pesanti. Quadro rende il link riconoscibile con il proprio stile. Il nome della seduta è il titolo del pulsante; lo stato sta sulla seconda riga. I testi originali restano leggibili anche nella griglia.

Stati visuali riconosciuti (non obbligatori, su righe successive alla prima): `Completata`, `Completato`, `Seduta completata`, `Completed`, `Done`; `Prossima seduta`, `Prossimo allenamento`, `Next session`, `Next workout`, `In corso`, `In progress`; `Da fare`, `To do`, `Pending`. Qualunque altro testo resta neutro. Il colore del foglio è autorevole: impostare colori condizionali coerenti con lo stato; Quadro non deduce né cambia la programmazione.

### Formule di esempio (Google Fogli)

Gli esempi sono in sintassi con nomi funzione inglesi e separatore punto e virgola, da adattare al locale. Supponendo che `MOTORE!B2:B4` contenga flag di completamento 0/1 **calcolati dal foglio**, e `MOTORE!C2:C4` gli stati testuali:

```text
A3 = REPT("●";SUM(MOTORE!B2:B4))&REPT("○";3-SUM(MOTORE!B2:B4))&CHAR(10)&SUM(MOTORE!B2:B4)&" di 3 sedute"
A4 = HYPERLINK("#gid=123456789&range=A5";"Tirata"&CHAR(10)&MOTORE!C2)
```

La cifra 123456789 è **fittizia**: sostituirla con lo sheetId/gid reale letto dai metadati. Il numero 3 è la quantità di sedute di questo esempio, non una costante di Quadro. Non copiare letteralmente il prefisso `A3 =` nel campo formula. In un programma reale calcola denominatore, settimana attiva e stato a partire dal piano. Mantieni i link utili anche dopo l'ultima seduta, se l'utente deve consultare lo storico.

Per le sedute su più settimane, il link della HOME deve raggiungere l'intestazione della settimana/seduta effettiva. Puoi usare un target dinamico `HYPERLINK("#gid="&...&"&range=A"&...;...)` solo dopo aver verificato il link nativo effettivo e la risoluzione in Quadro per ogni ramo rilevante. Un link con destinazione fissa è più robusto; non confondere un numero di riga con un gid.

## 5. SEDUTA: costruire una vera card esercizio

### Intestazioni di sessione (facoltative)

Per ottenere il separatore moderno, usa una singola cella di lettura a larghezza intera, grassetto ≥ 13 pt, senza link o convalida, distinta dalle card esercizio. Scrivi `Settimana 01 / 12` seguito da un a capo e dal nome della seduta (`Tirata`, per esempio). Sono supportati anche `SETT.`, `Week`, il separatore ` · ` e l'omissione del totale. Nessun nome di seduta o durata è obbligatorio. Quadro rende il periodo in piccolo e il titolo in grande su una card bianca; la griglia classica conserva il testo originale. Mantieni i link della HOME puntati alla stessa cella. Se non corrisponde alla convenzione, il titolo conserva la resa normale.

Una sequenza di righe continue, senza spazi tra titolo, descrizione e input. Le righe di esempio sottostanti sono indirizzi di una fixture, non indirizzi obbligatori.

| Riga | A | B | C | D |
|---|---|---|---|---|
| 1 | **SEDUTA A** (unire A:D) | | | |
| 2 | HOME (unire A:D, link) | | | |
| 3 | **Panca piana** (unire A:D, 15 pt grassetto) | | | |
| 4 | 2 serie × 6–8 rip · RIR 2 + a capo + Carico 40 kg · Pausa 3:00 (unire A:D, 12 pt) | | | |
| 5 | Kg usati | *vuoto, decimale* | RIR finale | *vuoto, intero* |
| 6 | Serie 1 | *vuoto, intero* | Serie 2 | *vuoto, intero* |
| 7 | **Rematore** (unire A:D, 15 pt grassetto) | | | |
| 8 | 3 serie × 8–12 rip · Carico 30 kg · Pausa 2:00 (unire A:D, 12 pt) | | | |
| 9 | Kg usati | *vuoto, decimale* | Serie 1 | *vuoto, intero* |
| 10 | Serie 2 | *vuoto, intero* | Serie 3 | *vuoto, intero* |

- Le celle in corsivo nella tabella sono davvero vuote: non scrivere «vuoto», trattini, segnaposto o formule che restituiscono vuoto. Quadro mostra il segnaposto automaticamente.
- Convalida separatamente B5, D5, B6, D6, B9, D9, B10, D10; mantieni A/C etichette statiche senza convalida. Se serve un quinto campo, aggiungi A/B sulla riga successiva lasciando C/D realmente vuote. Quadro lo dispone a tutta larghezza.
- Un titolo formula (es. indicatore di completamento) funziona se il suo stile base resta 15 pt grassetto e non contiene un link. La prescrizione può essere una formula, ma mantieni il font base a 11–12 pt per non farla interpretare come titolo.
- Non mettere stato, note, separatori o link fra titolo e prescrizione o fra prescrizione e prima riga input. Aggiungi eventuali note non obbligatorie dopo l'ultimo input, solo quando servono. Per input note usa una coppia etichetta/input con convalida compatibile.
- Il progresso della card indica quanti campi sono stati compilati; non usarlo come prova di allenamento completato. Se il programma prevede carichi per ogni serie, usa coppie separate (es. `Serie 1 kg` / `Serie 1 rip`). Per superset o rest-pause rappresenta tutti i dati prescritti dal coach con più righe o card, non appiattire la tecnica a un numero fisso di serie.
- Per un programma con input variabili, non inserire convalide su celle permanentemente inutilizzate. Per attivazione dinamica consulta §6. Se le righe hanno etichette formule, unioni o campi extra, Quadro conserva la griglia di quelle righe: non elimina i dati.

## 6. Input, tipi, convalide e protezioni

| Caso | Come costruirlo |
|---|---|
| Kg, zavorra | Numero nativo decimale, range realistico concordato, ammetti 0 se pertinente. Etichetta esplicita: `Kg usati`, `Zavorra (kg)`, `Kg per manubrio`. |
| Ripetizioni | Intero non negativo o positivo secondo programma; in Excel whole number; in Google Sheets numero + verifica integrità, eventualmente formula personalizzata. |
| RIR/RPE | Solo se previsto, scala e vincolo coerenti. `RIR finale` oppure `RPE`, non confondere scale. RIR 0 valido se ammesso. |
| Menu | Convalida nativa lista testuale o intervallo A1 fisso / nome semplice, massimo 1.000 celle sorgente. Voci brevi. |
| Date | Date native, convalida data e formato data, non stringhe. |
| Note | Convalida nativa compatibile (es. lunghezza testo in Excel); in automatico esiste anche l'eccezione di cella gialla con `Nota`, `Note`, `Obiettivo` statico a sinistra. |

La modalità automatica predefinita riconosce convalide diverse da ANY, celle XLSX esplicitamente sbloccate oppure l'eccezione appena citata. **Il colore da solo non rende un input modificabile.** Le modalità «solo convalida» e «colore specifico» sono alternative, non prerequisiti. Applica la convalida alle sole celle di input, materializza quelle vuote con stile/riempimento e imposta rifiuto degli errori. Quadro genera le celle vuote mancanti da singole aree di convalida solo fino a 4.000 celle. Non usare aree intere inutili. In Google, una convalida custom può rendere un campo editabile ma non è un interprete completo di tutte le formule custom: verifica il rifiuto reale in Google, anche dopo invio da Quadro.

Usa etichette semplici a sinistra; Quadro usa anche intestazioni statiche in grassetto con almeno due etichette entro otto righe sopra. `Serie 1`, `Ripetizioni`, `RIR finale` e `Kg usati` aiutano a selezionare il tastierino appropriato. Prova gli input in modalità reale: una convalida numerica Google non garantisce da sola l'intero.

Non impostare convalide su titoli, prescrizioni, output, formule, celle unite o collegamenti. Proteggi effettivamente i calcoli e lascia eccezioni ai soli input; un avviso di protezione non impedisce la scrittura. Formule, celle di espansione, link, celle protette e inattive non sono modificabili in Quadro. Le protezioni Google dipendono dai permessi dell'account.

**Serie dinamiche:** mantieni le convalide dei campi che possono riattivarsi, applica una formattazione condizionale di grigio chiaro neutro differente dal riempimento di base (es. #E6E6E6; RGB min ≥215, max ≤249, differenza max-min ≤15), e fai escludere quelle serie dal motore. Un grigio statico non basta. Verifica disattivazione, riattivazione, completamento e conservazione dei dati. Non usare la stessa tinta neutra condizionale per un input che deve rimanere attivo.

## 7. Collegamenti e timer

**Google Fogli:** destinazione interna `#gid=ID_REALE&range=A5`, usando gli ID ottenuti dalla metadata API. Funzione `HYPERLINK` con target letterale o link nativo. Il target deve appartenere alla cartella giusta; in una copia, dopo rinomina/esportazione, rileggi e riprova ogni destinazione. Quadro può anche risolvere URL della stessa cartella, ma preferisci il frammento interno. Non usare frecce testuali come surrogato di link.

**Excel:** collegamento interno nativo a `'Nome seduta'!A5` (oppure `#'Nome seduta'!A5` in HYPERLINK, da verificare nel file effettivo). Non usare gid Google come ID Excel. Mantieni un link per cella, niente forme disegnate, pulsanti macro o hyperlink parziali in rich text come requisito. I link esterni supportati sono http, https, mailto e tel. Non inserire link a fogli nascosti se non si vuole esporre quella destinazione.

**Timer:** una durata precisa nel testo visibile di una cella di lettura non modificabile:

- `Pausa 3:00` (minuti:secondi, 180 s)
- `Recupero 90 sec` (90 s)
- `Rest 2:30` (150 s)
- `Cardio 12:00` (720 s)

Non usare solo `3:00`, un orario numerico, `Pausa 2:00–3:00`, o più timer nella stessa cella. Durate riconosciute da 1 s a 6 ore. Per più pause nello stesso esercizio usare distinte celle di lettura; se sono righe descrizione consecutive, mantieni 11–12 pt. Il timer non registra automaticamente un valore di recupero svolto nel foglio.

## 8. Stile professionale, anche in Google Fogli

Palette consigliata (non obbligatoria, esempio aggiornato della Demo Lite): fondo navy #172B38, testo bianco #FFFFFF; azione principale #155E9B con testo bianco; completata #DDF4E6 con testo #176044; da fare #FFFFFF con testo #172B38; prescrizioni #E5EFFA con testo #172B38; input #FFF0BF con testo #172B38. Il blu identifica l’azione, il verde il completamento, l’ambra la registrazione. Evita altri colori decorativi. Per i campi disattivati dinamicamente usa il grigio specifico di §6, non per decorazione. Preferisci contrasto leggibile; non usare un colore come unico indicatore di stato.

- 4 colonne A:D larghe circa 85–100 px ciascuna per un layout mobile; 2 colonne possono essere più larghe. Nascondi le griglie in Sheets. Usa A:D unito solo dove necessario; contenuti brevi, testo a capo, allineamento coerente.
- Titolo HOME 22–26 pt, link 16–18 pt, titoli esercizio 14–16 pt grassetto, prescrizioni 11–12 pt, etichette 10–12 pt, input 14–16 pt. Quadro adatta font e larghezze.
- Altezze indicative in Sheets: HOME titolo 64–72 px; card di navigazione 72–100 px; titolo esercizio 40–48 px; prescrizione 52–72 px; input 44–52 px. Quadro misura il DOM e distribuisce le righe: **non garantisce le stesse altezze o il fit esatto**. Su schermi piccoli il contenuto deve poter scorrere.
- Nessun bordo pesante, icona decorativa, istruzione ripetuta o campo inutile. Usa lo spazio bianco con misura; un breve titolo e una descrizione chiara sono più efficaci di un paragrafo.
- Non replicare nel foglio le ombre, i pulsanti o il contorno che Quadro già genera. Il lettore disegna le superfici arrotondate sui controlli effettivi, separandole dalle celle della tabella; il menu del lettore ha una palette neutra indipendente dalla fonte. Il foglio deve restare leggibile anche senza Quadro.

## 9. Motore della programmazione e integrità dello storico

Se il coach chiede progressione automatica, implementala nella fonte. Il lettore non calcola la prossima serie, il prossimo peso, il prossimo recupero o la prossima seduta. Organizza il modello separando prescrizione, input reale, stato valido, storico e prossima raccomandazione. Usa regole concordate, non inventare carichi iniziali o metodi di progressione; lascia i valori da calibrare quando mancano dati.

- Una seduta completata deve essere determinata da una formula che verifica le registrazioni obbligatorie del programma, distinguendo zero, vuoto, serie inattive e parziali.
- Se la regola si basa sull'ultima prestazione valida, cerca l'ultima effettivamente registrata dello stesso esercizio/variante, non semplicemente la settimana precedente. Gestisci le settimane saltate secondo il programma.
- Conserva gli input reali e lo storico. Le prescrizioni precedenti possono essere dinamiche solo se previsto; non riscrivere il passato per comodità.
- Per una programmazione preimpostata dal coach, non mostrare impostazioni, monitoraggio, recupero/rientro, supplementi o misure corporee se non richiesti.
- Per il modello evoluto pubblico leggere il [prompt universale](README.md#prompt-universale) e le opzioni native prima di modificare formule. La durata del modello non è un vincolo di Quadro.

## 10. Prestazioni e modalità di apertura

Preferisci intervalli limitati al piano, evita formattazioni e convalide a colonne intere, migliaia di celle inutilizzate, formule volatili ripetute e copie di archivi non necessari. Nascondi le righe/colonne inutilizzate quando occorre conservare dipendenze; se puoi ridurre fisicamente il file senza rompere riferimenti, meglio. La griglia termina all'ultimo contenuto rilevante, ma scansioni e parsing del file hanno un costo.

Limiti attuali documentati: file/link 20 MiB; export Drive 10 MB per Google collegato; XLSX 40 MiB per elemento decompresso e 120 MiB totali. La programmazione non ha un limite fisso di settimane o serie; questi sono limiti tecnici del formato e dell'importazione.

- **Google collegato**: Quadro importa una rappresentazione XLSX e legge/scrive tramite API. Le formule vengono ricalcolate da Google dopo sincronizzazione; usa accesso autorizzato, non pubblicare dati privati.
- **Link pubblico o Excel locale**: istantanea e modifiche locali; esportazione di una copia, ricalcolo completo nel foglio di origine o riaprendo Excel. Quadro valuta soltanto un sottoinsieme di espressioni per stili/link, non è un motore generale di calcolo.
- **Offline**: prima apertura online, copia salvata, input in bozza; verifica riapertura, invio e riconnessione. Non promettere progressioni ricalcolate in tempo reale senza rete.

Calendario comprimibile (facoltativo, solo se ripreso dal modello evoluto): `Altre settimane` esatto in A4 o A6 e quattro celle `SETT. N` oppure `WEEK N` nella riga successiva. Le sette righe successive vengono compresse quando le coordinate sono nascoste. Non usare quel marcatore casualmente: riservare le righe al calendario. Normali link sono preferibili per qualsiasi altra struttura.

## 11. Procedura esecutiva obbligatoria per un agente

1. **Ispeziona:** metadati della fonte, fogli/ID, locale, stile, unioni, formule, convalide, protezioni, permessi, dati già registrati. Definisci cosa modificare e cosa preservare.
2. **Progetta:** programma e struttura minima; mappa righe e indirizzi reali di input, formule, destinazioni e stato. Presenta scelte all'utente solo quando necessario.
3. **Costruisci:** copia o nuovo documento autorizzato, stili base, convalide, formule e link reali. Dati di prova solo sintetici, separati dai dati effettivi. Non pubblicare identificativi privati nel repo.
4. **Rileggi:** verifica celle, tipi, risultati, link, convalide, formati effettivi e visibilità. Testa il motore con prestazioni sintetiche, rimuovile/ripristina il valore precedente e verifica nuovamente.
5. **Collauda:** apri il file consegnato in Google/Excel e Quadro, modalità adattiva e classica. Usa viewport verticali 320×568, 390×844, 430×932 se disponibili. Controlla contenuto, scorrimento, link, scrittura, timer e assenza di errori. Non scambiare un mockup per uno screenshot.
6. **Consegna:** link/file realmente creato, istruzioni minime per collegarlo e impostare HOME, elenco delle prove PASS/FAIL/NON ESEGUITO. Non dichiarare un test mobile o un ricalcolo mai eseguito.

### Checklist di accettazione (copiabile)

- [ ] Originale preservato se richiesta una copia; dati reali intatti.
- [ ] Nessuna funzione aggiuntiva non richiesta; piano conforme al coach.
- [ ] HOME raggiunge ogni seduta pertinente e lo storico richiesto; link di ritorno funzionanti; test anche dopo copia e a ciclo concluso.
- [ ] Ogni riga HOME soddisfa la geometria dashboard o fallback dichiarato.
- [ ] Titoli, descrizioni e input rispettano le condizioni delle card; nessuna unione dei campi.
- [ ] Le convalide esistono solo sugli input, anche se vuoti; liste e tastierini appropriati.
- [ ] Vuoto e zero distinti; interi e decimali ammessi/rifiutati come previsto; formule e protezioni intatte.
- [ ] Serie inattive non compilabili; riattivazione testata se presente.
- [ ] Durate riconosciute; timer avviabile e navigazione corretta.
- [ ] Programmazione statica o progressione verificata con casi sintetici attesi; ultimo risultato valido, seduta saltata e cambio fase se pertinenti.
- [ ] 320/390/430 px: niente sovrapposizioni, controlli raggiungibili, testo leggibile; griglia classica utilizzabile.
- [ ] Google: salvataggio e rilettura; Excel/link: esportazione e riapertura; offline solo se richiesto.
- [ ] Peso/export entro limiti; nessun errore nelle formule rilevanti.
- [ ] Report finale distingue PASS, FAIL, NON ESEGUITO con strumenti/dispositivo effettivi.

## 12. Fonti tecniche e aggiornamento della guida

Il codice è fonte di verità per la compatibilità. In caso di discordanza leggere e aggiornare questa guida; non vincolare nuovi programmi a esempi o coordinate fisse.

| File | Funzioni da consultare |
|---|---|
| [sheets/app.js](sheets/app.js) | `draw`, `availableRows`, `presentationGeometry`, `adaptiveDashboard`, `adaptiveSections`, `fieldPairs`, `dashboardActionState`, `presentationContent`, `numberInputMode`, `innerCell` |
| [sheets/workbook.js](sheets/workbook.js) | `editable`, `inputLabel`, `inactiveFill`, `formulaLink`, `resolveLink`, `options`, `present` |
| [sheets/google-live.js](sheets/google-live.js) | `editorRule`, `checkCell`, `loadFile` |
| [sheets/timer.js](sheets/timer.js) | `durationIn` |
| [sheets/app.css](sheets/app.css) | Blocco Adaptive design system |
| [test/adaptive-controls.mjs](test/adaptive-controls.mjs) | Regressioni dei controlli e link; non certifica la resa visiva |
| [sheets/README.md](sheets/README.md) | Avvio locale e test browser |

Per agenti con accesso al repository: prima di cambiare il lettore, seguire [AGENTS.md](AGENTS.md); verificare una scheda statica, una avanzata e una fonte senza dati facoltativi. Per agenti che costruiscono soltanto fogli: non modificare il repository o l'app per risolvere un problema della fonte.
