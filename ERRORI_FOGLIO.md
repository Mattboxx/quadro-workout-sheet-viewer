# Controllo del foglio Google · possibili errori

> **Archivio storico.** Registro storico di osservazioni e prove sulla precedente versione del modello e del lettore. I risultati si riferiscono agli scenari e alle date indicati: non considerarli bug attuali senza una nuova verifica riproducibile nel modello corrente. Quadro /sheets/ non replica il motore sportivo.

Mentre porto la logica nell'app, controllo le formule del foglio. L'app non deve copiare un errore. Ogni voce dice cosa è stato controllato, come e con quale esito. Nel foglio Google non si corregge nulla senza la tua conferma.

Esiti: **OK** = nessun errore · **DA DECIDERE** = comportamento strano, forse voluto · **ERRORE** = confermato con un caso concreto.

| # | Cosa | Come l'ho controllato | Esito |
|---|---|---|---|
| 1 | Ogni riga di Calcoli legge recupero e sonno della propria settimana (Monitoraggio D11, D18, …) | Script su tutte le 888 righe di Calcoli | OK |
| 2 | Kg guida della settimana 2 di Tirata dalla settimana 1 registrata | Motore dell'app contro i valori del foglio (`test/engine.test.js`) | OK · 29 controlli su 29 |
| 3 | Pausa effettiva (AQ): +30 s dopo una seduta negativa | Rematore settimana 1 (Molto dura, tecnica da migliorare) → 210 s nel foglio e nell'app | OK |
| 4 | Addome ai cavi in Tirata: serie fissate a 0 dalla settimana 2 alla 24 (formula `=0`); l'addome passa in Spinta dalla settimana 2, con lo stesso storico | Formule W45…W705 e AE60 = AW15 | DA DECIDERE · sembra voluto (l'addome si sposta in Spinta). Nell'app è riprodotto così |
| 5 | Dragon flag: in Tirata sostituisce una serie del cavo, in Spinta si aggiunge (W60 = 2 serie al cavo) | Formule W15 e W60 | DA DECIDERE · due regole diverse per lo stesso circuito. Nell'app sono riprodotte entrambe |
| 6 | Peso corporeo per gli esercizi zavorrati: vale la misura della settimana o di una delle 3 precedenti, poi la guida chiede «MISURA PESO CORPOREO» | Formule L37…L127 di Calcoli; motore contro foglio sulle settimane 5–8 | OK · regola voluta, riprodotta (`carryWeeks: 3`) |
| 7 | Primo carico di un esercizio zavorrato: la guida mostra i kg di partenza anche senza peso corporeo | Dips settimane 1–24 (AY con AE = 0 non controlla L) | OK · riprodotto |
| 8 | Serie, kg guida, pause, tempi e volumi delle 24 settimane dello snapshot | `test/foglio.test.js` sull’esportazione del 01/12/2026 | OK · 2706 valori su 2706 nello snapshot |

## Confronto con otto settimane di prova

Su una copia Google sono stati inseriti dati sintetici, inclusi recupero basso e RIR 0, ripresa, assenza di pesate recenti, dolore articolare, stop mentale e cambi di variante. Il foglio e il motore hanno rilevato lo scarico nella settimana 3. Le differenze seguenti richiedono un’analisi distinta delle formule e della mappa. I confronti, da soli, non identificano la parte da correggere.

| Caso | Foglio | Motore | Esito |
|---|---|---|---|
| Recupero delle trazioni e del rematore durante lo scarico, settimana 3 | 180 s | 150 s | Divergenza confermata |
| Military impostata «In Spinta», settimane 2 e 4 | La riga di calcolo individuata per la card riporta 0 serie | La card prevede 2 serie | Da distinguere le righe della quinta seduta da quelle della Spinta |
| Military, settimane 5 e 6 dopo lo spostamento | 50 kg guida | 22,5 e 27,5 kg | Da verificare se lo storico è condiviso fra le due collocazioni |
| Dragon flag in scarico, settimana 3 | La riga individuata riporta 0 serie e guida vuota | 1 serie a una gamba | Da verificare il ramo della formula del circuito |
| Spinta, settimana 2 | 82,2 min | 83,7 min | Divergenza confermata |
| Volume indiretto tricipiti, settimana 2 | 9 | 7 | Da verificare il conteggio della Military spostata |
| Rematore dopo dolore articolare, settimana 8 | Guida vuota | 70 kg | Da verificare la riattivazione della guida e il motivo |
| Croci al posto dei dips, settimana 5 | Carico successivo vuoto | 10 kg | Da verificare la scelta della riga della variante |

La scheda personale è stata lasciata intatta. I risultati sintetici servono a riprodurre le differenze sulla copia.
