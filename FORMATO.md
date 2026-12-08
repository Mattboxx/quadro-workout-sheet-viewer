# Formato del foglio e del programma

> **Archivio storico.** Documento storico del lettore basato su impronta (imprint.js). Conservato come riferimento di implementazione, **non** come formato obbligatorio per Quadro /sheets/. Il lettore attuale usa celle, convalide, protezioni e link del foglio; per costruire nuove schede usa il [README](README.md#workbook-authoring-prompt).

## Struttura riconosciuta

L’app rileva le righe settimanali in `Calcoli` dalle colonne A, B e C. Una riga collega la settimana locale, la seduta e l’esercizio. La struttura della famiglia attuale include Tirata, Gambe A, Spinta, Gambe B e Spalle facoltativa, più gli eventuali esercizi aggiunti nelle stesse sedute. La tabella può cambiare numero di settimane entro i limiti documentati nel codice.

| Dati | Origine |
|---|---|
| Serie, intervallo di ripetizioni, RIR, pause e tempo | Calcoli E–K, W e AR–AT |
| Celle editabili per carico, RIR, tecnica, sforzo, ripetizioni e note di stato | Riferimenti esterni in Calcoli M–U e BB. Gli indirizzi A1 seguono le formule quando le celle vengono spostate |
| Varianti di attrezzo, esercizi sostitutivi e leva | Calcoli BH, BJ e BK, più i menu con convalida nella scheda della seduta |
| Obiettivi e minuti cardio, durate | Righe etichettate di Cardio e formule della colonna M di Tempi |
| Peso, recupero, sonno, misure e camminata | Blocchi settimanali etichettati di Monitoraggio e Cardio |
| Scelta Military, scarico, configurazione dei carichi | Menu riconosciuti per seduta, righe settimanali di Recupero, riferimenti e righe etichettate di Personalizza |
| Gruppi muscolari | Volumi H–K e lista della prima settimana |
| Fonte autorevole per ricalcolo dopo una scrittura | Calcoli AK, AL, AO, AP, AQ |

Il lettore riconosce le formule che contengono una singola destinazione certa nel foglio atteso. Per un selettore ricava le opzioni dalla convalida del foglio. Alcune regole della famiglia di schede, per esempio limiti dello scarico e ordine degli esercizi, sono esplicite nel codice.

## Oggetti interni

`imprint.js` produce `{program, fields, outputs, schemaVersion, signature}`. Le voci di `fields` mappano il percorso logico, per esempio `logs / 2:tirata / items / trazioni-zavorrate / load`, a un indirizzo A1, al tipo ed eventualmente alla variante o alla posizione Military. Voci ambigue, mancanti o prive di convalida si vedono quando disponibili ma sono escluse dalle scritture.

`program` usa il formato `gymplan/1`. I blocchi e i piani degli esercizi accorpano settimane identiche in intervalli inclusivi, come `"5-8"`. Le sedute contengono esercizi a ripetizioni o a tempo, varianti, collegamenti back-off e regole opzionali.

L’app ricostruisce `data` con `logs`, `weekly`, `deload`, `choices` e `settings`. La copia locale contiene la mappa, gli input letti e la coda per quel foglio. Prima di ogni batch l’app rilegge formule, convalide e protezioni delle celle. Google Sheets non offre una scrittura condizionale atomica a livello di singola cella nell’API valori. Evita edit strutturali contemporanei durante una registrazione.

La cache inizia a mostrare i dati subito. L’apertura legge in blocco gli input e lo storico. Se la versione del file è cambiata altrove, l’app rilegge la struttura prima di usare la nuova mappa.
