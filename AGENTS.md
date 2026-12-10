# Quadro — vincoli architetturali permanenti

**Italiano (versione canonica)** · [English translation](AGENTS.en.md)

Queste regole si applicano a tutte le modifiche, analisi, audit e proposte di sviluppo di Quadro. Un singolo modello di allenamento, anche molto evoluto, è un caso d'uso e non la specifica obbligatoria dell'applicazione.

## Costruzione delle schede per agenti AI

Se il compito consiste nel creare, adattare o verificare una scheda Google Fogli/Excel per Quadro, leggi prima [QUADRO-AUTHORING.md](QUADRO-AUTHORING.md): è la specifica operativa canonica, con condizioni di riconoscimento della vista adattiva, esempi a livello di cella, convalide, navigazione e checklist di collaudo. Non confondere gli esempi con vincoli di programmazione. Il codice del lettore resta la fonte di verità tecnica; aggiorna la guida quando cambia il contratto di authoring.

## Principi

- **Universalità:** Quadro deve leggere e permettere di utilizzare schede semplici e avanzate, senza presupporre settimane, sedute, esercizi, serie, blocchi, RIR, RPE, scarichi o periodizzazione.
- **Indipendenza:** la logica sportiva e decisionale appartiene al sistema collegato. Non duplicare il motore delle formule nel lettore né trasferire a Quadro responsabilità interne di un modello.
- **Semplicità:** una scheda statica 3×10 deve continuare a funzionare senza configurazioni o passaggi aggiuntivi.
- **Retrocompatibilità:** l'assenza di metadati o parametri avanzati non è un errore. Le funzioni opzionali devono rimanere invisibili quando non pertinenti.
- **Privacy:** preservare gli input, usare esclusivamente fixture sintetiche nei test pubblici e non pubblicare dati, identificativi o configurazioni private.
- **Portabilità:** il modello di esempio deve funzionare dopo una normale copia in Google Drive, senza Apps Script, trigger, add-on o servizi esterni obbligatori. Quadro può aprire tale copia tramite la connessione Google esistente.
- Non introdurre nuovi livelli software, moduli, astrazioni o infrastrutture quando l'architettura esistente è sufficiente.

## Responsabilità

1. **Universali:** esercizi, serie, ripetizioni, carichi, registrazione, storico delle prestazioni, navigazione e progressi, quando rappresentati dalla fonte.
2. **Facoltative:** RIR/RPE, recuperi, obiettivi, prescrizioni e parametri avanzati, soltanto quando disponibili e utili.
3. **Integrazione:** algoritmi decisionali, progressione, fatica, scarico e configurazioni proprietarie rimangono nel sistema esterno.

I livelli avanzati non sono dipendenze obbligatorie dei livelli fondamentali.

## Storico

Verificare anzitutto la persistenza esistente. Non implementare fotografie o versionamenti complessi per compensare limiti di un singolo foglio. Non introdurre in Quadro assunzioni specifiche su cicli, righe, colonne, formule, algoritmi o struttura del modello di esempio. Preferire la cronologia nativa, i parametri temporali e le procedure facoltative documentate in [STORICO.md](STORICO.md). Una fotografia non è una garanzia di immutabilità o ricostruzione delle prescrizioni passate.

## Filtro prima di implementare

- Dimostrare il problema e stabilire se appartiene a Quadro o alla fonte.
- Verificare utilità con schede differenti, semplicità per principianti e possibilità di una soluzione più piccola.
- Riutilizzare l'infrastruttura esistente; valutare dipendenze, retrocompatibilità, regressioni, prestazioni, manutenibilità e costo futuro.
- Collaudare almeno una scheda statica semplice, una scheda avanzata e una fonte con dati facoltativi assenti, quando la modifica interessa questi percorsi.
- Separare verifiche realmente eseguite da ipotesi e prove non eseguibili.

Se una modifica contrasta con universalità, indipendenza, retrocompatibilità o semplicità, **fermarsi prima di modificare codice o dati**. Spiegare il conflitto, le conseguenze e le alternative; attendere autorizzazione esplicita per derogare. Una richiesta generale di miglioramento, un audit o un obiettivo di punteggio non autorizza automaticamente nuove funzionalità o refactoring.

## Ordine delle priorità

1. Integrità e sicurezza dei dati.
2. Affidabilità delle funzionalità esistenti.
3. Universalità.
4. Retrocompatibilità.
5. Semplicità.
6. Manutenibilità.
7. Prestazioni.
8. Estensibilità.
9. Funzionalità avanzate.
10. Esigenze di uno specifico modello.

Non aggiungere complessità per inseguire un voto di audit o risolvere indirettamente un limite della fonte. Quadro e ogni modello collegato devono potersi evolvere indipendentemente.

## 11. Integrità dello storico e flusso di utilizzo previsto

Il modello evoluto prevede configurazione completa prima del ciclo, mantenimento delle configurazioni generali durante le 24 settimane, registrazione progressiva delle prestazioni, calcolo delle prescrizioni future, archiviazione e nuova configurazione al rinnovo. Questo è un vincolo del modello, non di Quadro.

Distinguere gli input reali dell'atleta (da preservare salvo correzioni volontarie), le prescrizioni dinamiche e le configurazioni iniziali. Una variazione globale estranea al normale flusso può ricalcolare il passato senza costituire automaticamente un bug. Non introdurre fotografie automatiche, versionamenti aggiuntivi, database o protezioni complesse per rischi solo teorici.

Prima di intervenire, eseguire test riproducibili registrando prestazioni progressivamente, con le configurazioni iniziali invariate. Dimostrare almeno uno dei seguenti problemi: alterazione involontaria degli input, ricalcolo improprio di elaborazioni precedenti, compromissione delle raccomandazioni future o un effetto materiale sull'affidabilità e sull'esperienza dell'atleta. In assenza di tali evidenze, non apportare modifiche strutturali. La conservazione delle prescrizioni passate è tracciabilità facoltativa se non indispensabile al funzionamento. Per modifiche globali eccezionali usare le procedure documentate e conservare i dati reali.

Se emerge un difetto concreto, scegliere la soluzione minima e richiedere esplicita autorizzazione prima di cambiare l'architettura. Non attribuire a Quadro responsabilità interne del foglio e non penalizzare scenari estranei al flusso previsto. Robustezza non significa sovraingegnerizzazione.
