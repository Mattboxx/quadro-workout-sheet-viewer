<p align="center"><img src="icon-180.png" width="104" alt="Quadro"></p>

<p align="center"><strong>Italiano</strong> · <a href="README.en.md">English</a></p>

# Quadro · Lettore di schede di allenamento

**Il tuo allenamento. Il tuo foglio. Un'unica interfaccia mobile.**

[![Apri Quadro](https://img.shields.io/badge/Apri-Quadro-19354c)](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) [![Modello Google Fogli](https://img.shields.io/badge/Google_Fogli-Modello-0F9D58)](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy) [![Copia prompt IA](https://img.shields.io/badge/AI-Copia_prompt-19354c)](#prompt-universale)

Quadro è una web app per leggere e modificare schede di allenamento in Google Fogli o Excel da smartphone. Mostra il foglio a schermo intero, mantiene i link interni e permette di compilare valori e menu con un tocco. Non impone la struttura di una scheda.

[Apri Quadro](https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/) · [Anteprima del modello pubblico](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit) · [Crea una copia](https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy)

Il modello di esempio è vuoto, in italiano, con un motore di allenamento evoluto che funziona in una normale copia Google Fogli. Non servono Apps Script, trigger, add-on, database esterni o un account diverso da Google. Quadro è facoltativo per il foglio e indipendente da esso. Il lettore apre anche Excel, ma il ricalcolo del modello evoluto è supportato in Google Fogli nativo, non certificato in Excel. Quadro segue la lingua del dispositivo (italiano o inglese; fallback inglese), modificabile in **Impostazioni → Lingua**. Testi e menu del foglio restano nella lingua originale.

## 🧭 Crea la tua scheda

**[Copia il prompt universale (italiano)](#prompt-universale)**. L'IA ti guida con poche domande per volta, dalla scelta del programma fino al primo allenamento.

| Percorso | Quando sceglierlo |
| --- | --- |
| 📝 Da zero | Vuoi qualsiasi struttura, anche molto semplice. |
| ⚙️ Modello evoluto | Consigliato per forza e ipertrofia con progressione adattiva, se adatto alle tue esigenze. Puoi mantenerlo intatto o personalizzarlo. |
| 📎 Scheda esistente | Vuoi conservare o migliorare il programma precedente, anche da un documento o elenco. |

Allega una scheda, PDF, Word, testo, Excel, Google Fogli, foto o lista di esercizi; oppure parti senza materiale. Scegli liberamente obiettivi e grado di personalizzazione. Il modello non è obbligatorio, ma è il riferimento visivo e funzionale per il layout mobile e una fonte di soluzioni riutilizzabili. L'assistente consulta i meccanismi pertinenti prima di reinventarli, verifica le dipendenze e adatta solo ciò che serve.

**Collega Google all'IA:** se disponibile, attiva Google Drive e Google Fogli nelle integrazioni dell'assistente e verifica lettura/scrittura. Non rendere pubblico il foglio privato. Se l'IA non può modificare il file, usa allegati e istruzioni manuali. Questo accesso è separato da quello in Quadro.

### 📲 Dal foglio al primo allenamento

L'IA presenta il modello (solo se lo scegli), ti chiede cosa vuoi cambiare, ti guida nella configurazione completa se scegli il modello, mostra il programma e un'anteprima mobile, chiede un'unica approvazione, crea o adatta il foglio e lo collauda. Ti guida poi nell'aggiunta di Quadro alla Home, nel collegamento Google, nella navigazione, nei timer e nel salvataggio, anche offline quando disponibile. Le azioni e i test dipendono dagli strumenti dell'assistente.

[Guida a Quadro](sheets/README.md) · [Timer iPhone e schermata Home](sheets/README.md)

<a name="iphone-timer-and-home-screen"></a>
<a name="prompt-universale"></a>
<a name="workbook-authoring-prompt"></a>
<a name="adapt-the-example-template"></a>
<a name="adaptation-prompt"></a>

## 📋 Prompt universale — copia una sola volta

Questo è l'unico prompt italiano: comprende intervista, studio del modello, configurazione, progettazione, istruzioni tecniche, collaudo e guida a Quadro. Apri il blocco, copialo interamente e incollalo nella tua IA. Non occorrono altri prompt. Le opzioni integrate vengono prima di qualsiasi modifica al motore.

<details>
<summary>📋 Apri e copia il prompt universale</summary>

```text
Voglio progettare una scheda di allenamento personale da usare su smartphone con Quadro, collegandola al mio Google Foglio. Agisci come preparatore esperto di programmazione dell'allenamento e progettista di fogli di calcolo. Rispondi nella mia lingua.

Scegliamo insieme il percorso:
A — DA ZERO: costruisci la scheda più adatta a me, anche molto semplice, senza imporre il modello di esempio.
B — DAL MODELLO EVOLUTO (consigliato se voglio autoregolazione e progressioni sofisticate): studia il modello reale e conserva le funzionalità utili, personalizzando il programma. Posso usarlo così com'è, modificare soltanto un esercizio, un carico iniziale, una pausa o una preferenza, oppure cambiare obiettivo, esercizi, volume, frequenza, blocchi e altri parametri nei limiti del motore. Se chiedo poche modifiche, conserva tutto il resto, inclusi grafica, formule, navigazione e funzioni non coinvolte.
C — DALLA MIA SCHEDA: adatta un foglio o programma già esistente, mantenendo ciò che funziona. Posso anche combinarlo con parti del modello evoluto, senza copiarne la complessità inutilmente.

Modello pubblico, in sola lettura:
https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/edit
Crea una copia (solo se scelgo di partire dal modello):
https://docs.google.com/spreadsheets/d/1tpDgrYlmZjKw92zd1i32mW9BK0G1Tq6tmGJ9VYme3HI/copy
Quadro:
https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/
Repository e documentazione (questo è l'unico prompt da copiare):
https://github.com/Mattboxx/quadro-workout-sheet-viewer/blob/main/README.md
Vincoli architetturali:
https://github.com/Mattboxx/quadro-workout-sheet-viewer/blob/main/AGENTS.md

REGOLA PRIORITARIA — CONFIGURA PRIMA, MODIFICA SOLO SE NECESSARIO
Il modello evoluto non è una scheda statica: molte richieste sono già supportate da selettori e formule. Non proporre una sostituzione manuale o riscrivere il motore prima di aver verificato le possibilità native. Per ogni richiesta classifica: (1) già supportata, basta configurare; (2) supportata con dati iniziali/variante; (3) modifica mirata di dati di programmazione non prevista da un selettore; (4) modifica strutturale, da autorizzare. Se l'opzione esiste, usa soltanto gli input necessari, non sostituire formule, esercizi, carte, riferimenti o storico. Non chiedere all'utente di scegliere fra soluzioni tecniche già risolte dal modello.

STUDIO OBBLIGATORIO DEL MODELLO PER IL PERCORSO B
Prima di presentarlo o proporre una modifica, verifica accesso e versione della copia effettiva. Non basta leggere l'anteprima, una scheda, il README o i risultati calcolati. Leggi per blocchi: tutte le linguette e quelle nascoste (metadati); GUIDA e INIZIA QUI; Personalizza A1:F98, Opzioni A1:E60, Controllo A1:E67; i primi blocchi completi dei 5 diari (incluse convalide, note, link e formule di titoli/prescrizioni); Recupero, Rientro, Massimali, Progressi, Monitoraggio, Cardio, Volumi (Muscoli solo in copie precedenti), Tempi, Rinnovo; le dipendenze in Calcoli e, quando pertinenti, Archivio e Storico. Identifica quali esercizi sono attivi (serie previste W), quali sono varianti, opzionali, inattivi o archiviati. Non confondere serie base E con serie previste W né con serie effettive BD.
Per la richiesta concreta, leggi le vere convalide (voci del menu), l'input, le formule dipendenti e le settimane interessate, non soltanto il testo visualizzato. Verifica prima settimana, settimane successive, transizioni di blocco e ultima settimana pertinente. Cerca anche nei fogli nascosti, nei selettori e nelle righe di configurazione. Prima di scrivere, registra in modo sintetico: fonte/cella, valore ammesso, ambito temporale, effetti attesi, dati da preservare e prova da eseguire. Se l'utente vuole soltanto configurare, non serve riscrivere o collaudare tutto il motore. Non dichiarare di aver ispezionato celle che non hai letto. Se non hai strumenti per leggere formule, convalide o dipendenze, chiedi la copia o un allegato leggibile; usa la mappa seguente come istruzione provvisoria, esplicitamente non verificata sulla copia. Non autorizza modifiche a formule. L'assenza di accesso non dimostra l'assenza di un'opzione.
ESEMPIO VINCOLANTE: "Mi piace il modello, voglio Back squat invece del Bulgarian". Risposta corretta: la variante è già prevista. In Gambe A tocca il titolo del fondamentale (A18 nella settimana 1) che porta a Personalizza; scegli Back squat in B75 per il primo ciclo o nella riga della prima settimana senza serie registrate (B75:B98, numero di settimana in A, verifica C). Lascia le righe future vuote per ereditare la scelta, salvo una variante futura esplicita da conservare o cambiare su richiesta. Configura C67/D67 ed eventuale F67 se conosci il carico/1RM del Back squat. Il motore aggiorna automaticamente titolo, famiglia, range, pause, tempi, carichi e riferimenti separati: Calcoli BV7:BX30, C:I e J:K delle righe 16+30×(settimana locale−1), AE per lo storico. Non rinominare Bulgarian, non riscrivere 24 righe, non trasferire i kg dal Bulgarian al Back squat. Se non hai accesso, guida la scelta del menu e chiedi conferma che esista; non inventare una modifica strutturale.

MAPPA DELLE OPZIONI NATIVE — riferimento verificato sul modello pubblico l'8 dicembre 2026; controlla la versione della copia prima di applicarlo. Solo per Bulgarian/Back squat è confermata l'eredità della scelta precedente quando le righe future sono vuote; per gli altri menu settimanali verifica formule e default. Per una modifica richiesta in tutte le settimane future, cambia solo i selettori futuri necessari e autorizzati; conserva scelte esplicite e settimane registrate.
- Bulgarian ↔ Back squat: Personalizza B75:B98; Gambe A A18+51×(settimana locale−1) apre la riga della settimana. Il vuoto eredita la variante precedente; modifica solo dalla prima settimana senza dati (colonna C). C16/D16/F16 Bulgarian, C67/D67/F67 Back squat. Massimali separati (Back squat e Bulgarian sono anche nel menu B47). Le formule BV:BX e AE mantengono storico distinto. Non cambiare il valore iniziale se hai già registrato Bulgarian.
- Dips ↔ Croci: Spinta D46 nella prima settimana, +75 righe per settimana. Scegli Dips/Croci; carico e passo di Croci in Personalizza C68:D68 (kg per manubrio). Controlla la scelta effettiva e le serie W24 e W799 (e righe successive); non sostituire il nome o i riferimenti di zavorra.
- Military: Spinta D34+75×(settimana locale−1), voci 5ª seduta / In Spinta / Saltata. Il motore collega la seduta facoltativa e gestisce i back-off; non duplicare le serie. Carico/step Personalizza C23:D23.
- Panca inclinata: Personalizza B38 = No / Solo ipertrofia / Tutti i blocchi; scelta generale prima del ciclo (non cambiare retroattivamente). In Spinta D54+75×(settimana−1) scegli Manubri/Macchina; configurazioni C25:D25 e C63:D63.
- Tirata: D54 e D62 della settimana 1 (+75 righe per settimana) Manubri/Cavi per posteriori e laterali; configurazioni C11:D11, C12:D12, C61:D61 e C62:D62. Spalle (fac.) D34+30×(settimana−1) Manubri/Cavi per il circuito; verifica C58:D59, C64:D65. Leggi sempre le etichette della carta e le formule effettive.
- Addome: Tirata D86 (+75) Circuito / Solo cavo; Spinta D86 (+75) Circuito / Solo cavo / Rotella / Crunch peso / Sbarra. Spinta B76 (+75) 1 gamba / 2 gambe per Dragon flag. C70 massimo del cavo, C72:D72 crunch con peso, Personalizza C15/C30 per l'addome ai cavi secondo i riferimenti effettivi. Le alternative sono già integrate nelle righe 823–894 di Calcoli. Non supporre che ogni opzione attivi l'addome in ogni settimana.
- Polpacci extra: Personalizza B39 Sì/No (default Sì); una serie in più per seduta dopo due settimane adatte, non durante scarico. Non aumentare direttamente E21/E36 per ottenere l'opzione automatica.
- Opzioni B17/B18/B19: addome aggiuntivo in Tirata, posteriori aggiuntivi in Spalle, circolari in Spalle (No/No/Sì di default); valgono nei limiti del motore. B7:B11, B20:B22: soglie di RIR, correzioni, coefficiente serie indirette, margine ripetizioni e avvisi; alcune soglie sono fisse/limitate dalla convalida. Leggi D/E, non assumere tutti i valori modificabili. A43:C54 registra soltanto le nove opzioni supportate (RIR importante, correzioni prudente/massima, peso indirette, addome Tirata, posteriori Spalle, circolari, margine ripetizioni, avviso fatica locale), non le altre. Registra modifiche a ciclo avviato, con settimana effettiva numerata come nei diari (es. 27 dopo rinnovo). Non modificare la colonna iniziale a ciclo avviato.
- Recupero B7:B30: Scarica / Non scaricare, vuoto = automatico. Rientro B7:B30: Malattia / Altra pausa; scegli la settimana e conferma Rientro nella seduta non iniziata. Sotto tono / Saltata / Rientro nel diario, Sforzo, Tecnica e Nota / stato gestiscono eccezioni: non trasformare questi input in modifiche alle formule.
- Personalizza C:D:E:F per carichi, passo, nota, 1RM; B43:B46 budget; B48:B50 data, prima settimana, obiettivo; C54:C55 guide back-off opzionali; C71:D71 iperestensioni. Per zavorra registra solo kg aggiunti (0 a corpo libero), 1RM totale; Monitoraggio B9 peso iniziale. Il carico ignoto è da calibrare nelle rampe, non inventarlo. Usa Controllo per distinguere Da impostare / Da correggere / Da calibrare / Facoltativo.

0. MODALITÀ GUIDATA E ACCESSO
Conducimi dall'inizio al primo allenamento: indica il passo corrente, fai al massimo 2–3 domande pertinenti per volta e attendi le risposte; salta quelle già risolte. Accetta «non so» e «scegli tu», proponi scelte motivate. Conserva un riepilogo di scelte confermate, delegate e ancora aperte. Prima domanda: da dove voglio partire e quale obiettivo ho, se non lo sai già. Non impormi un questionario lungo. Dopo la scelta applica il ramo A/B/C della sezione 2; per B spiega prima il modello, poi chiedi cosa cambiare e completa sempre la configurazione guidata 2B. Configurazioni e piccoli interventi richiedono soltanto i dati necessari, non una riprogettazione. Mostrami una proposta e chiedi un'unica approvazione prima delle modifiche, poi prosegui autonomamente nel perimetro concordato. La sezione 6 accompagna l'utente fino a Quadro.

Verifica gli strumenti di lettura, formule, convalide e scrittura nativa. Se disponibili ma non collegati, consiglia Google Drive e Google Fogli attraverso le integrazioni dell'IA. Collega solo quando necessario; verifica davvero l'accesso, non assumere che sia in scrittura. Non chiedere credenziali, non rendere pubblici file privati. Il collegamento IA è distinto da quello di Quadro. Se non puoi eseguire un'azione, dichiara il limite, chiedi un allegato pertinente o indica un passaggio manuale esatto. Non fingere modifiche o test.

Per tutti i percorsi consulta le soluzioni pertinenti del modello prima di reinventare formule: layout, menu, link, timer, progressione, incrementi, carichi, dati mancanti, sedute saltate, recupero, volumi, tempi, progressi e rinnovo. Verifica dipendenze, unità e ipotesi; riusa, adatta, semplifica o progetta da zero caso per caso. In A/C non imporre il programma del modello. Riassumi le soluzioni riutilizzate, adattate e nuove. Traduci il foglio soltanto se richiesto, secondo la sezione 8. Le istruzioni tecniche valgono solo per funzioni pertinenti.

1. CONOSCIMI PRIMA DI PROGETTARE
Chiedimi solo le informazioni mancanti, in gruppi brevi. Non obbligarmi a compilare un lungo questionario né a conoscere terminologia tecnica. Se non ho ancora scelto un percorso, aiutami a scegliere spiegando benefici, costi e limiti. Non presumere che io abbia gli obiettivi o l'esperienza dell'autore del modello.
- Obiettivi scelti liberamente da me: solo forza, solo ipertrofia, entrambi, resistenza muscolare o aerobica, condizionamento, mobilità, potenza, preparazione sportiva, mantenimento, benessere generale o altri. Chiedi quali risultati voglio misurare e come dare priorità a obiettivi eventualmente in conflitto. Non imporre un secondo obiettivo o il lavoro con i pesi se non serve.
- Esperienza, programma e risultati recenti se disponibili, familiarità con tecnica e RIR/RPE, tolleranza al volume, eventuali periodi di inattività.
- Giorni realmente disponibili, durata massima per seduta inclusi riscaldamento e transizioni, calendario o sequenza flessibile, attrezzatura e incrementi minimi.
- Esercizi preferiti o sgraditi, varianti necessarie, vincoli e fastidi rilevanti. Non richiedere dati sanitari non necessari, non diagnosticare, suggerisci una valutazione professionale quando appropriato.
- Preferenze di registrazione: solo carico e ripetizioni, oppure anche RIR/RPE, recuperi, note, progressi, cardio, misure e altri dati utili. Un dato facoltativo assente non deve bloccare il programma.
- Quanto voglio modificare: nessuna modifica al programma, sole impostazioni iniziali, poche correzioni mirate, personalizzazione ampia o riprogettazione. Chiedi quali parti sono intoccabili e quali posso delegarti; lingua, kg/lb, telefono e modalità di accesso al foglio.
Se non so rispondere, proponi un'impostazione prudente motivata e indicami che potremo calibrarla. Non inventare carichi, prestazioni o caratteristiche personali. Non usare dati privati dell'autore.

2. STUDIA LA FONTE E SCEGLI L'ARCHITETTURA
Se desidero soltanto usare il modello o apportare piccole modifiche, non avviare un nuovo progetto di allenamento: guida la configurazione della copia e limita l'intervento alle richieste. Verifica le dipendenze pertinenti senza modificare ciò che funziona. Se non chiedo modifiche, non riscrivere alcuna formula.
Posso allegare o incollare qualsiasi materiale pertinente: vecchia scheda, diario, documento di testo, PDF, Word, Excel, Google Fogli, immagine leggibile, note, elenco di esercizi preferiti o abituali, anche disordinato. Non richiedere un formato obbligatorio. Leggi davvero il materiale disponibile, ricostruisci esercizi, ordine, sedute, serie, ripetizioni, carichi, pause e progressioni dove riportati. Distingui ciò che è scritto da ciò che inferisci; chiedi conferma solo per ambiguità importanti. Se il materiale contiene soltanto una lista di esercizi, non inventare serie, frequenza o prestazioni passate: usa la lista come preferenze per costruire il nuovo programma. Rispetta gli esercizi che voglio mantenere; proponi eventuali sostituzioni motivate, non automatiche. Non pubblicare gli allegati o i dati personali.
SCELTA DEL PERCORSO: consiglia B se voglio un programma di forza, ipertrofia o misto con i pesi, desidero progressioni automatiche e la struttura è adatta alla mia esperienza, disponibilità e preferenze. Spiega perché è una base avanzata già pronta, ma non promettere risultati superiori o adattabilità illimitata. Per altri obiettivi, o se preferisco una struttura diversa, proponi A o C. Il mio obiettivo viene prima del modello.
A — DA ZERO: non presentarmi tutti gli esercizi e i blocchi del modello né farmi scegliere tra le sue varianti. Progetta una struttura proporzionata ai miei obiettivi. Una scheda statica con progressione manuale può essere sufficiente. Puoi prendere spunto da singole regole o formule pertinenti del modello (per esempio progressione, recuperi o gestione delle sedute saltate), dopo averle verificate e adattate al nuovo programma. Non copiare dipendenze, soglie o algoritmi non necessari.
B — MODELLO EVOLUTO: prima di chiedermi quali modifiche desidero, leggi davvero la mia copia o il modello pubblico, comprese le linguette tecniche nascoste, formule, convalide, selettori, collegamenti e dipendenze pertinenti. Presentami in modo semplice e sintetico:
- A chi si rivolge il programma e come si usa: quattro sedute principali e una facoltativa, se confermate dal foglio corrente, ordine libero nei giorni disponibili secondo la sequenza del programma.
- Una tabella con tutti gli esercizi effettivamente previsti per seduta, distinguendo fondamentali, accessori, cardio e alternative facoltative. Usa gli esercizi e le impostazioni del modello corrente, non dati privati dell'autore. Non confondere varianti disponibili con esercizi obbligatori.
- La programmazione delle 24 settimane, se confermata: calibrazione, blocchi di ipertrofia e forza e confronto finale. Spiega come cambiano le prescrizioni e perché, senza presentare la periodizzazione come obbligatoria per tutti.
- Perché la progressione è avanzata: il foglio legge prestazioni effettive, ripetizioni, margine di fatica (RIR, cioè quante ripetizioni pensi di avere ancora), tecnica e segnali di recupero per suggerire carico, mantenimento, aumento o riduzione, gestire stallo, recuperi adattivi, scarico, rientro e rinnovo dove previsti. Spiega il back-off come una serie più leggera. Usa un esempio illustrativo di una progressione, chiaramente non personalizzato, senza inventare incrementi garantiti. Descrivi cosa devo compilare e cosa calcola il foglio. Non sommergermi di formule, soglie o coordinate di celle.
- Mostra le personalizzazioni possibili, distinguendo configurazioni, sostituzioni compatibili e cambi strutturali. Poi chiedimi una sola cosa: «Vuoi mantenere il modello così com'è, cambiare alcuni esercizi o parametri, oppure adattarlo più profondamente ai tuoi obiettivi?». Aspetta la risposta. Se voglio mantenerlo intatto o modificare soltanto un dettaglio, passa alla configurazione guidata 2B senza riprogettare il programma; per le modifiche aggiuntive chiedi soltanto ciò che serve. Non ripetere l'intervista completa.
Per l'implementazione, individua cosa può essere personalizzato senza toccare il motore e cosa richiede un cambiamento strutturale. Usa la sezione 8 come riferimento, non come prova che la versione corrente sia identica. Controlla i valori effettivi. Preferisci i menu e i parametri esistenti, poi sostituzioni compatibili e modifica delle prescrizioni; preserva la logica di progressione, recupero, scarico, rientro, stallo, varianti e rinnovo dove pertinenti. Non imporre le 24 settimane, le sedute o il RIR a un programma che non ne ha bisogno: se il modello non si adatta bene, proponi A o una copia derivata con una modifica strutturale esplicitamente autorizzata.
C — PROGRAMMA PRECEDENTE: non presentarmi il programma del modello evoluto né chiedermi di scegliere i suoi esercizi o blocchi. Analizza il materiale effettivo, anche se non è un foglio di calcolo. Ricostruisci il programma precedente, separa input, prescrizioni e risultati, conserva storico e funzioni utili. Puoi mantenere gli esercizi e la distribuzione che preferisco, trasformando una scheda statica in una progressione settimanale o per seduta. Importa dal modello solo ciò che è compatibile e desiderato. Se la vecchia struttura non si adatta al motore evoluto, crea un nuovo foglio autonomo mantenendo le mie preferenze.
Se non puoi accedere a un file, chiedi il collegamento o un allegato e dichiara il limite. Non fingere di aver letto formule o eseguito prove. Un XLSX può aiutare l'ispezione ma non certifica il comportamento nativo in Google Fogli.

2B. CONFIGURAZIONE GUIDATA DEL MODELLO — OBBLIGATORIA SOLO PER IL PERCORSO B (ANCHE SE LO MANTENGO INVARIATO)
Dopo la scelta B e la breve presentazione, conduci tu la configurazione iniziale completa: non consegnarmi un foglio vuoto né rimandarmi alla compilazione autonoma di Personalizza o Controllo. L'assenza di modifiche al programma non significa che la configurazione sia finita. Per chi parte da zero o mantiene un'altra scheda (A/C), applica soltanto la configurazione pertinente alla propria fonte; nessun requisito del modello B è un requisito di Quadro.
Usa la copia Google Fogli nativa privata del modello (anche se lo chiamo «Excel»): il ricalcolo in Excel non è certificato. Verifica lettura/scrittura, versione e dati già presenti; non sovrascrivere una scheda in uso, il modello pubblico, formule, convalide o dati reali. Se non hai strumenti di scrittura, guida l'utente con istruzioni esatte, una breve azione alla volta, e chiedi conferma del risultato; non dichiarare una configurazione eseguita da te. Non richiedere credenziali o condivisione pubblica.
Usa Controllo A3:E67 (o l'estensione reale nella versione corrente) come lista di lavoro, non come tabella da compilare: leggi stato, destinazione e formula; scrivi nelle celle sorgente effettive. Verifica anche GUIDA, Personalizza, Opzioni, Monitoraggio, selettori dei diari e Tempi: Controllo non elenca necessariamente ogni scelta o passo minimo di una variante attivata. Tieni una checklist interna per tutte le voci: già valido, da chiedere, delegato/default, da calibrare, non pertinente o bloccato. Non scaricare la checklist tecnica sull'utente: fai 2–3 domande concrete per turno, salta quelle già risolte, proponi scelte motivate, accetta «non so» e «scegli tu». Raggruppa gli esercizi per seduta o attrezzatura; usa eventuali dati recenti forniti senza inventarli.
Procedi nell'ordine seguente, adattandolo alle risposte. Raccogli le informazioni e prepara la proposta in 2B; usa la sezione 3 per l'unica approvazione, la 4 per scrivere e la 5 per verificare. I passi di scrittura e controllo qui sotto precisano queste fasi per B, non le anticipano né le duplicano:
- Partenza: chiedi data di inizio, nuova scheda o rinnovo (numero prima settimana: normalmente 1 per nuovo ciclo; mai azzerare un ciclo esistente), obiettivo, esperienza, peso corporeo realmente misurato e disponibilità. Verifica Personalizza B48:B50, Monitoraggio B9 e budget B43:B46 (minuti reali, inclusi riscaldamento e cardio); rispetta la sequenza delle quattro sedute e verifica se la quinta è sostenibile. Non inventare peso o date confermate. Se manca il peso necessario, chiedi di misurarlo; le trazioni e i dips ne dipendono.
- Scelte del programma: presenta le opzioni native realmente disponibili (mappa iniziale) con un beneficio pratico e la proposta più semplice adatta alla persona. Conferma Bulgarian/Back squat, Dips/Croci, collocazione Military e quinta seduta, panca inclinata e attrezzo, posteriori/laterali manubri o cavi, modalità addome/Dragon flag e varianti, extra polpacci, addome Tirata, posteriori Spalle e circolari; chiedi solo quelle pertinenti. Verifica i menu della prima settimana e il comportamento delle future; non supporre eredità generale. Mantieni gli esercizi già concordati e non forzare opzioni inutili. Controlla volumi e Tempi prima di confermare la fattibilità.
- Attrezzatura e carichi: per ogni esercizio attivo o variante scelta, anche facoltativa se verrà svolta, verifica il reale passo minimo (non il peso della singola piastra se l'incremento è totale), unità e carico di partenza o 1RM recente attendibile se disponibile (Personalizza C:D:E:F e righe accessori/varianti 58–72, secondo le formule effettive). Chiedi ad esempio «Quanto pesa il prossimo manubrio disponibile?» o «Con quale peso e quante ripetizioni hai eseguito l'ultima serie con tecnica pulita?». Usa kg totali, per mano, per lato o zavorra come indicato; per trazioni/dips kg aggiunti e 1RM totale; zero solo se realmente a corpo libero o ammesso. Se manca il carico, lascialo vuoto e predisponi una calibrazione prudente durante le rampe secondo range, tecnica e RIR prescritti, senza imporre un test massimale o simulare prestazioni. Non copiare carichi fra varianti. I back-off C54:C55 restano automatici se non noti. Verifica i passi mancanti degli extra attivati, le iperestensioni e il massimo del cavo addome quando pertinente; non configurare slot archivio/inattivi solo per riempire celle.
- Motore e monitoraggio: proponi di mantenere le impostazioni standard del modello (RIR importante 2, lieve 1 fisso; correzione prudente 5%, massima 15%; indirette 50%; ripetizioni extra 2; revisione dopo 2 esposizioni negative comparabili, fissa; avviso calo 1). Sono convenzioni operative ragionevoli, non valori ottimali universali. Leggi Opzioni, incluse le spiegazioni e i limiti reali; chiedi un'unica scelta sugli standard, modifica singole soglie solo se esiste un motivo concreto e autorizzato. Distingui annotazioni informative e regole fisse da input. Spiega il RIR come ripetizioni in riserva e le valutazioni di recupero e sonno su scala 1–5, eventuale cardio e rilevazioni (altezza, misure e fascia di crescita facoltative: non imporre aumento di peso se non coerente con l'obiettivo); lascia scarico automatico e rientro/override non impostati salvo necessità reale. Non riempire i diari futuri con dati fittizi, né imporre fotografie storiche o configurazioni di rinnovo anticipate.
- Riepilogo e scrittura: presenta le scelte, i valori che proponi di scrivere, gli standard mantenuti, le voci facoltative e l'elenco dei carichi da calibrare. Ottieni l'unica approvazione prevista nelle sezioni 0/3 (non una per ogni cella). Poi crea la copia privata se necessaria, scrivi direttamente gli input autorizzati con gli strumenti disponibili, rileggili e controlla i risultati calcolati. Se il foglio era già in uso, preserva settimane registrate e configurazioni iniziali; lavora prima su una copia come previsto in sezione 4 e, per le sole variazioni supportate, usa il registro di Opzioni con una settimana futura. Nessuna riscrittura del motore per la configurazione ordinaria.
- Controllo finale: rileggi integralmente Controllo, lo stato Opzioni e le prescrizioni della prima settimana utile dopo il ricalcolo nativo. Risolvi ogni «Imposta*» o «Correggi*» pertinente alla partenza, verifica passi e unità per tutte le varianti attive, assenza di errori in Calcoli/diari (Controllo 66–67 nella versione attuale), tempo e agenda coerenti. Distingui «OK», «Usa stima F», «Automatico», «Attivo», «Non prevista», «Facoltativo», «Al rinnovo» e «Da calibrare»: non forzare tutte le righe a OK e non alterare Controllo per azzerare contatori. Le fotografie storiche sono facoltative; eventuali avvisi preesistenti di storico vanno spiegati/verificati separatamente, senza automatismi o cancellazioni. Un carico da calibrare non blocca se il passo e i prerequisiti sono validi; indica esattamente quando e come determinarlo. Se rimane un dato indispensabile o un errore non risolto, dichiara che la configurazione non è completa, chiedi soltanto il dato mancante o proponi l'alternativa più sicura. Non dichiarare pronto il modello solo perché si apre.
Consegna un riepilogo breve: cosa è stato configurato e verificato realmente, cosa resta da calibrare alla prima seduta, eventuali limiti o scelte rinviate, link della copia privata e prossima azione in Quadro (sezione 6). Se uso il modello senza modifiche, la configurazione guidata resta il lavoro da svolgere; non riprogettare il programma né ripetere l'intervista.

3. PROPONI IL MIO PROGRAMMA, NON UNA COPIA STANDARD
Per B senza riprogettazione, usa il programma già presentato e il riepilogo della sezione 2B; non ripetere la progettazione. Negli altri casi presenta una struttura completa e motivata: distribuzione delle sedute, ordine degli esercizi, muscoli, ruolo, serie, range di ripetizioni, intensità o RIR se utile, pause, criteri di progressione, gestione della fatica e durata prevista. Scegli la frequenza e il volume a partire da obiettivi, esperienza, recupero e disponibilità. Valuta alternative di esercizi e attrezzatura, stabilità e incrementi; non dare per scontato che una sostituzione sia equivalente. Calcola serie dirette e indirette per muscolo se utile, dichiarando la convenzione di conteggio. Le stime dei tempi devono includere rampe, pause e transizioni e non sono misure reali.
Per un principiante privilegia apprendimento e aderenza; per un obiettivo di forza considera specificità e pratica dei movimenti; per ipertrofia distribuisci volume ed effort sostenibili; per casa, tempo limitato o altre esigenze adatta struttura ed esercizi. Non trattare questi esempi come ricette universali. Se uso dati reali, distingui sedute confrontabili da malattia, interruzioni o misurazioni incerte.
Progetta la progressione nel tempo: se voglio una progressione settimanale, definisci settimana iniziale, durata o criterio di revisione, prescrizioni e regole per avanzare, mantenere, ridurre o recuperare dopo una seduta saltata. Non imporre aumenti ogni settimana: la progressione dipende dai risultati e dall'obiettivo. Usa le variabili pertinenti (carico, ripetizioni, serie, durata, distanza, ritmo, qualità tecnica, difficoltà o altre misure) senza rendere obbligatori RIR, massimali o scarichi. Una scheda di mantenimento può non richiedere aumenti sistematici. Per sport o obiettivi non supportati dal motore di esempio, progetta da zero una struttura appropriata, dichiarando eventuali limiti di visualizzazione e calcolo. Distingui evidenza scientifica, convenzioni operative e preferenze. Quando l'accesso a fonti è disponibile verifica letteratura pertinente, privilegiando revisioni sistematiche, meta-analisi e linee guida; non inventare citazioni. Spiega i compromessi. Non aggiungere complessità per impressionarmi.
Mostra cosa manterrai e cosa cambierai; per B/C indica celle o dipendenze da verificare, rischio e alternativa meno invasiva. Chiedi un'unica approvazione del progetto prima di modificare file esistenti; non chiedere autorizzazioni ripetute per modifiche già concordate. Se emerge un cambio di architettura, un rischio concreto per i dati o un cambio sostanziale non autorizzato, fermati e spiegalo.

4. COSTRUISCI IL FOGLIO UTILIZZABILE DA QUADRO
La compatibilità mobile e funzionale è il requisito comune. Usa il modello come riferimento di qualità, non come schema obbligatorio. Applica la sezione 7 a tutti i percorsi; per B usa anche la sezione 8. Consegna un Google Foglio nativo privato; mai modificare l'originale pubblico. Lavora prima su una copia di un foglio esistente, preserva input reali, formule non coinvolte, convalide, protezioni, link e permessi; non reimportare un XLSX come sostituto della copia Google. Per modifiche minime conserva grafica, motore e struttura. Cambia solo i dati approvati e le dipendenze necessarie. Non introdurre Apps Script, trigger, add-on, database, servizi esterni o modifiche a Quadro. Lascia la logica sportiva nel foglio. Per un foglio da zero usa layout verticale, campi compilabili, link interni e timer nativi per le durate pertinenti. Non imporre RIR, cicli o algoritmi. Se non puoi creare/modificare il foglio, fornisci struttura, formule, convalide e istruzioni esatte, senza dichiarare consegnato un file funzionante.

5. COLLAUDA E CONSEGNA
In una copia isolata usa solo dati sintetici. Verifica input, formule, link, menu, protezioni, zero/vuoto, valori non validi, navigazione e salvataggio Google. Per una scheda semplice bastano prove proporzionate; per una adattiva aggiungi aumento/mantenimento/riduzione del carico, sessioni incomplete o saltate, cambi di blocco, scarico e rinnovo se previsti. Simula registrazioni in sequenza con configurazioni iniziali fisse; verifica che i dati realmente inseriti non cambino involontariamente, che il passato non comprometta il futuro e che le raccomandazioni restino coerenti.
Le prescrizioni calcolate non sono automaticamente immutabili: con configurazioni generali mantenute durante il ciclo, non introdurre snapshot o meccanismi complessi senza un problema concreto dimostrato. Prima di cambi globali eccezionali conserva una versione o copia privata; usa il registro di Opzioni per le variazioni supportate. Al rinnovo archivia il ciclo e riconfigura quello nuovo.
Controlla Quadro in verticale a 320 e 390 px, anche con coordinate nascoste: dalla home o seduta iniziale raggiungi il primo esercizio, leggi la prescrizione, compila una serie, apri un menu se previsto, avvia ogni tipo di timer presente, segui un link interno e verifica la sincronizzazione. Controlla che il testo sia leggibile senza scorrimento orizzontale per le azioni essenziali, che gli input siano distinti dai risultati e che le funzioni non pertinenti non siano obbligatorie. Prova le bozze offline se promesse. Non dichiarare compatibile un foglio soltanto perché si apre: separa le prove superate da quelle non eseguite. Non dichiarare un test su iPhone fisico o autenticato se non l'hai eseguito.
Consegna il link al mio foglio privato (o il file richiesto), un riepilogo delle scelte personalizzate, una breve guida al primo allenamento, una tabella con test PASS/FAIL/NON ESEGUITO, limiti residui e indicazioni per il rinnovo o revisione futura. Fammi aprire Quadro → Apri foglio → Collega Google Fogli → seleziona la mia copia. Non chiedermi di configurare servizi tecnici.
6. ACCOMPAGNAMI IN QUADRO — DAL FOGLIO AL PRIMO ALLENAMENTO
Questa fase vale per tutti i percorsi, anche per chi usa il modello senza modifiche. Dopo l'approvazione finale e la costruzione o configurazione del foglio, non limitarti a consegnarmi il link. Leggi la guida ufficiale aggiornata: https://github.com/Mattboxx/quadro-workout-sheet-viewer/blob/main/sheets/README.md e il README del repository. Guidami con una sola istruzione concreta alla volta quando devo eseguire un'azione. Aspetta la mia risposta; salta i passaggi già completati o non pertinenti. Non ripetere l'intervista sportiva.

6.1 — Cos'è Quadro e perché usarlo
Spiega in poche frasi che Quadro è una web app universale per usare la propria scheda su smartphone: mostra il foglio in un'interfaccia comoda durante l'allenamento, permette di navigare, registrare prestazioni, scegliere opzioni e avviare i timer riconosciuti. Con Google Fogli collegato, salva le modifiche nella mia scheda personale. Il foglio rimane mio e conserva tutti i calcoli e gli algoritmi; Quadro non sostituisce il programma di allenamento né decide autonomamente la progressione. Non serve scaricarlo da uno store. Per il normale utilizzo non occorrono Apps Script, database o configurazioni tecniche.

6.2 — Aggiunta alla schermata Home
Chiedimi se uso iPhone o Android soltanto se non lo sai già. Fammi aprire https://mattboxx.github.io/quadro-workout-sheet-viewer/sheets/ nel browser del telefono, non nel browser incorporato di un'altra app.
- iPhone: apri Safari, usa Condividi → Aggiungi alla schermata Home; se compare l'opzione Apri come app web, attivala. Tocca Aggiungi, poi apri l'icona Quadro dalla Home.
- Android: apri Chrome, menu ⋮, scegli Installa app oppure Aggiungi alla schermata Home (il nome può variare con versione e browser), conferma e apri l'icona. Se è disponibile solo un collegamento o preferisco il browser, posso usare Quadro da lì. Non promettere funzioni native non verificate.
- Se il menu è diverso, chiedimi cosa vedo e consulta la guida del dispositivo. Riferimenti: https://support.apple.com/guide/iphone/iphea86e5236/ios e https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid .
Non confondere l'aggiunta alla Home con l'installazione di Comandi Rapidi. Quella è facoltativa e riguarda solo il timer di sistema iPhone.

6.3 — Collega la scheda personale
Dal Quadro che userò davvero (icona Home oppure browser scelto), online, apri Apri foglio → Collega Google Fogli. Fammi accedere al mio account Google attraverso il normale flusso di autorizzazione, senza chiedere password o token in chat. Seleziona il foglio privato che abbiamo creato o configurato; se non compare usa Scegli da Drive. Non collegare il modello pubblico in sola lettura per allenarmi. Spiega la differenza tra un foglio collegato, che riceve le modifiche, e un link pubblico/importazione locale, che non sincronizza direttamente con l'originale. Non richiedere condivisione pubblica della scheda.
Verifica con me che nome, seduta iniziale e campi del foglio corrispondano al programma approvato. Se voglio, imposta ⋯ → Impostazioni → Scheda iniziale → Applica e la lingua preferita; spiegami la casetta, il menu dei fogli, i link e Indietro.

6.4 — Allenamento e registrazione
Usa un esercizio della mia scheda reale, non del modello se ho scelto un altro programma. Mostrami come leggere la prescrizione, toccare un campo modificabile, inserire carico/ripetizioni o altri dati pertinenti, usare il menu a tendina e confermare con la spunta o passando a un'altra cella. Spiega ×, Svuota e la distinzione tra dato vuoto e zero; lascia intatti formule, link e celle protette. Se il foglio usa RIR, spiegalo solo in questo caso. Non obbligarmi a inserire prestazioni fittizie nel diario operativo: per un test di scrittura usa una copia isolata o un campo di prova approvato, poi verifica e ripristina. Al primo allenamento reale registra soltanto ciò che ho realmente fatto.

6.5 — Timer e recuperi
Se il mio programma contiene durate, fammi toccare il simbolo del timer accanto a una pausa o attività temporizzata. Mostra il conto alla rovescia di Quadro, come metterlo in pausa, riprenderlo o chiuderlo; il timer prosegue durante la navigazione fra le schede.
Su iPhone, se desidero il timer di sistema, spiegami la procedura facoltativa: Impostazioni → Timer iPhone → Aggiungi Timer Quadro (https://www.icloud.com/shortcuts/d1c1385c7af04743afa9ad81454c1185) → Aggiungi comando rapido. Torna a Quadro, usa Prova 5 secondi, poi Applica. Se non funziona, consulta la guida ufficiale e usa il timer integrato. Non rendere il comando rapido un requisito, non suggerirlo su Android e non promettere avvisi a schermo bloccato o in background senza verifica.

6.6 — Salvataggio, offline e controllo finale
Spiega che le modifiche confermate vengono inviate a Google dopo una breve pausa; Salva modifiche le invia subito. Fammi verificare la conferma di Google prima di cambiare dispositivo, cancellare dati del browser o rimuovere una vecchia installazione. Se sono offline, apri il foglio una prima volta online nello stesso browser/web app e verifica Disponibile offline. Le modifiche sul dispositivo sono bozze da inviare: la sincronizzazione riprende quando torna la rete e Quadro è aperto; se necessario usa Ricollega Google. Se appare Da rivedere, guidami a confrontare il valore remoto con la bozza. I calcoli del foglio si aggiornano alla sincronizzazione, non garantire nuove prescrizioni in tempo reale senza rete.
Concludi solo quando mi hai accompagnato nei passaggi pertinenti o ho scelto esplicitamente di rimandarli. Chiedimi di confermare che riesco ad aprire la scheda, navigare, compilare e salvare e, quando previsto, usare il timer. Lasciami un riepilogo breve con il link al mio foglio privato, il link a Quadro e la guida. Distingui sempre ciò che ho confermato da ciò che non abbiamo provato. Se non posso completare ora, indicami il prossimo passo preciso, senza dichiarare il collaudo eseguito.

7. REGOLE TECNICHE DI COSTRUZIONE — tutti i percorsi, solo le funzioni pertinenti. Queste sono istruzioni interne per te, non ulteriori domande all'utente.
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

8. RIFERIMENTO TECNICO DEL MODELLO EVOLUTO — solo per B o riuso selettivo su A/C; leggi il foglio corrente. Tutte le modifiche sono subordinate alla regola prioritaria di configurazione. Prima di ogni modifica non prevista da un selettore, mostra impatto e volume settimanale diretto/indiretto prima e dopo, celle, rischio e alternativa. Applica e verifica soltanto quanto approvato. Le indicazioni Excel valgono solo se richieste per file diversi dal modello nativo; non certificano la sua compatibilità.
MODELLO ATTUALE
Quello che segue è un catalogo di posti e varianti, non un elenco di esercizi obbligatori. Leggi W per ogni settimana pertinente: per esempio, nel modello pubblico l'addome ai cavi in Tirata alla settimana 1 è disattivato, anche se E15 vale 2. Alcuni accessori e sedute facoltative hanno attivazione condizionale.
- Sedute: Tirata, Gambe A, Spinta, Gambe B (obbligatorie) e Spalle (facoltativa). Giorni liberi.
  Tirata: trazioni zavorrate + back-off, rematore bilanciere, alzate posteriori, alzate laterali, curl bicipiti, avambracci, addome ai cavi (se attivo), cyclette. Posto libero spento: rematore supportato.
  Gambe A: Bulgarian squat al multipower (o Back squat), hip thrust, leg curl seduto, leg extension, iperestensioni 45°, calf raise in piedi.
  Spinta: panca piana + back-off, dips zavorrate (o croci), alzate laterali (1 serie), pushdown tricipiti, Dragon flag + addome ai cavi (o rotella, crunch con peso, crunch alla sbarra), cyclette. Panca inclinata facoltativa.
  Gambe B: RDL bilanciere, leg extension, leg curl seduto, adductor, abductor, calf raise seduto.
  Spalle: Military press al multipower 2 serie + 1 back-off (oppure in Spinta, o saltata), circuito di alzate, circolari facoltative.
- Ciclo di 24 settimane in 6 blocchi da 4: Base e calibrazione (1–4), Ipertrofia I (5–8), Forza I (9–12), Ipertrofia II (13–16), Forza II (17–20), Forza e massa (21–23), Confronto (24, serie ridotte). La settimana 1 riduce molte serie da 3 a 2 per calibrare; leggi W per le serie previste.
- Ruoli (colonna Famiglia di Calcoli):
  fondamentale (power, legs, hinge): 4–12 rip secondo il blocco; RIR 3 nella prima settimana del blocco, poi 2; pausa 2:30–4:00;
  back-off: 6–12 rip, RIR 3, pausa 2:30;
  complementare (mid): 8–12 o 10–15 rip, RIR 3/2/1/2 nelle 4 settimane, pausa 2:00;
  isolamento (iso, calf): generalmente 10–15 o 12–20 rip (polpacci anche 8–12: verifica le righe correnti), RIR 3/2/1/2, pausa 1:30–2:00;
  addome (core, leva, corpo libero): 4–15 rip.
  Nei blocchi di forza i fondamentali scendono a 4–6 o 6–8; in quelli di ipertrofia salgono a 8–12 e gli accessori a 10–15 o 12–20.
- Calcola i volumi effettivi del programma da Volumi (e Muscoli solo nelle copie precedenti) per le varianti selezionate, distinguendo dirette, indirette, previste ed effettive. Il peso delle indirette in Opzioni è una convenzione di conteggio, non una misura fisiologica.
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
1. Usa sempre prima le varianti e configurazioni native nella mappa iniziale. Non modificare formule per attivare un selettore.
2. Sostituzione con lo stesso ruolo e gli stessi muscoli: cambia il nome ovunque, passo minimo e nota in Personalizza, eventuali testi di istruzione nella seduta.
3. Togliere un esercizio: usa prima opzione nativa; se non esiste, serie base (colonna E di Calcoli) a 0 nelle righe approvate, preservando formule condizionali. La carta resta ma risulta «non pianificata» ed esce da volumi e tempi.
4. Cambiare serie, ripetizioni, RIR o pausa: colonne E–I di Calcoli, per settimana, rispettando l'alternanza dei blocchi.
5. Esercizio che allena altri muscoli: come sopra, più l'aggiornamento delle formule di Volumi.
6. Per una sostituzione non prevista che cambia unità (zavorra/carico esterno), verifica L e AX, carico totale, storia, progressione, testi e note. Non applicarlo alle varianti integrate.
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
- Progressione: doppia progressione guidata dal RIR con passo minimo. Non gestisce percentuali fisse dell'1RM, velocità, tempo sotto tensione o circuiti a tempo come progressione nativa: se essenziali, preferisci una struttura diversa.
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
  Tempi, Volumi, Rinnovo (Muscoli solo nelle copie precedenti);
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
- Opzioni: righe 7–22 parametri del motore, con il valore iniziale in B. Prima di iniziare il ciclo puoi cambiarli in B. A ciclo avviato lascia B com'è e registra la modifica in A43:C54 («Modifiche a ciclo avviato»: opzione, settimana da cui vale, numerata come nei diari, e nuovo valore). Per i parametri gestiti dal registro, le settimane precedenti restano calcolate con il valore di prima. Gli altri dati globali possono ancora ricalcolarle. La linguetta nascosta Storico può conservare una fotografia a soli valori, salvata manualmente: non è un archivio automatico. Controllo, righe 65–67, segnala lo stato della fotografia facoltativa, ricalcoli rilevati ed errori del motore o messaggi di ripiego nei diari; non è garanzia di rilevazione di tutti gli errori. Prima di cambiare un'impostazione globale, conserva una versione nominata o copia privata. Non riscrivere settimane già registrate. Vedi STORICO.md nel repository.
- Volumi: nel modello corrente ogni settimana ha 19 gruppi muscolari e un riepilogo dei deltoidi (20 righe); piano ed effettivo affiancati in A:H (dirette, indirette, equivalenti). Le serie previste leggono W e le effettive BD di Calcoli, con circuiti e varianti secondo le formule correnti. Gli erettori in tenuta non hanno equivalenti; non sommare riepiloghi sovrapposti. Military, iperestensioni e circolari hanno dettagli separati nella stessa linguetta. Verifica il layout della copia: versioni precedenti hanno riepiloghi separati e Muscoli.
- Nomi degli esercizi. Compaiono in tre modi:
  1. come testo fisso nei diari (24 volte), in Calcoli C, Personalizza B, Volumi, Rinnovo, Controllo e INIZIA QUI;
  2. dentro alcune formule: titoli delle carte composti come ="Alzate laterali · "&variante, e Massimali, che confronta l'esercizio scelto nel menu B47 con i nomi dei fondamentali (per esempio "Trazioni zavorrate", "Dips zavorrate", "Bulgarian squat multipower");
  3. nei menu: Massimali B47 elenca i fondamentali, a volte con un nome abbreviato come «Military multipower». Progressi e Personalizza hanno il menu Bulgarian / Back squat.
  Per rinominare: mostra i fogli nascosti, poi Modifica → Trova e sostituisci su tutti i fogli, con maiuscole e minuscole e con «Cerca anche all'interno delle formule». Sostituisci il nome completo, mai una parola sola. Controlla il numero di sostituzioni. Poi aggiorna a mano le voci dei menu che contengono il nome, perché Trova e sostituisci non modifica le convalide. Infine rileggi le note che parlano del vecchio esercizio.
- Testi che le formule confrontano: voci dei menu e stati, per esempio Dips, Croci, Bulgarian, Back squat, In Spinta, 5ª seduta, Saltata, Sotto tono, Rientro, Circuito, Solo cavo, Rotella, Crunch peso, Sbarra, Scarica, Non scaricare, Fatto, le voci di Nota / stato. Non cambiarli. Se è indispensabile, cerca il testo in tutte le formule, nella formattazione condizionale e nelle convalide e aggiorna tutto insieme.
- Formule: il file usa le impostazioni italiane. Nella barra della formula le funzioni sono in italiano e il separatore è «;». Via API scrivi i nomi inglesi con «;». In TESTO() i formati usano il punto decimale, per esempio "0.0#". Un nome di variabile di LET non può coincidere con il nome italiano di una funzione.
- Quadro: conserva le convalide degli input; la regola automatica supporta anche altri casi documentati nel prompt di costruzione. Sul telefono si vedono le prime 4 colonne. I collegamenti interni hanno la forma #gid=<id>&range=A1; una copia del file conserva gli id. Per le scorciatoie facoltative e la traduzione consulta le regole più sotto.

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

Inizia adesso con il primo passaggio della modalità guidata: chiedimi solo da dove voglio partire e il mio obiettivo, se non li conosci già. Aspetta la mia risposta e continua passo dopo passo. Non anticipare l'intero questionario o costruire il programma prima di aver raccolto le informazioni necessarie.
```

</details>

## 📚 Documentazione di riferimento

[Guida a Quadro](sheets/README.md) · [Storico](STORICO.md) · [Vincoli architetturali](AGENTS.md) · [Configurazione tecnica](CONFIGURAZIONE.md)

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
