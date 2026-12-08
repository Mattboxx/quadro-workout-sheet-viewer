# Parità con il foglio Google · lista di controllo

> **Archivio storico.** Registro storico di collaudo del 2 dicembre 2026, relativo alla precedente famiglia di schede e al lettore basato su impronta. Non rappresenta una certificazione attuale né una lista di funzionalità obbligatorie di Quadro /sheets/. Per il comportamento corrente, consulta [README](README.md) e [guida mobile](sheets/README.md).

Regola: l'app non deve perdere nessuna funzione del foglio «Scheda palestra». Ogni voce si spunta solo quando funziona nell'app **e** è stata verificata contro il foglio (stessi dati in ingresso, stesso risultato).

Ogni funzione è scritta in modo generale: vale per la tua scheda e per qualsiasi altra descritta nel formato (vedi `FORMATO.md`).

Legenda: `[ ]` da fare · `[~]` fatto, da verificare · `[x]` fatto e verificato.

Stato del collaudo al 02/12/2026. Le voci `[~]` hanno verifica incompleta o differenze aperte. Le statistiche dello snapshot e quelle della copia Google con otto settimane di prova misurano scenari diversi.

Verifica automatica: `node test/engine.test.js` confronta il motore con i valori del foglio (Tirata settimana 1 → settimana 2, 29 controlli) e `node test/foglio.test.js` confronta con l'esportazione del foglio serie, kg guida e pause di ogni esercizio più Tempi e Volumi, per tutte le 24 settimane (2706 valori su 2706).

| Prova | Risultato osservato | Esito |
|---|---|---|
| Confronto del programma riconosciuto con il JSON ricavato dallo snapshot | Uguaglianza esatta, 24 settimane | PASS |
| Scrittura e rilettura di 10 celle convalidate sulla copia Google | 10/10, incluso RIR 0 | PASS |
| Otto settimane di allenamenti simulati | 835 celle di input aggiornate. Le modalità settimanali coincidono per 8/8 settimane, con scarico automatico nella terza | PASS per modalità e scarico |
| Prescrizioni in otto settimane | Serie 247/254, kg guida 200/219, motivo 181/219, azione 94/219, carico successivo 215/219, pausa 195/219 | Differenze aperte |
| Tempi e Volumi in otto settimane | 19/32 durate e 368/408 valori di volume coincidono | Differenze aperte |
| Coda offline, ripresa, scadenza OAuth e protezione delle formule | Verifiche automatiche con API simulate | PASS in locale |
| Apertura, registrazione e riapertura offline con Playwright WebKit | Viewport 390 × 844. Primo avvio 168 ms, riapertura con cache 238 ms, apertura dell’editor 10 ms, salvataggio simulato 1.401 ms, due scritture confermate e coda svuotata dopo il ritorno online | PASS su WebKit |
| Latenza reale di salvataggio dal sito | Le scritture su Google sono state verificate attraverso il connettore, senza una misura comparabile alla PWA | NON MISURATA |
| Consenso Google e Picker dall’icona Home di un iPhone | Richiede credenziali attive e un iPhone | NON ESEGUITO |

Il lettore applica alle card del motore i kg guida, il motivo, l’azione, il carico successivo e la pausa letti da Google quando sono disponibili. Le pagine Tempi e Volumi mostrano stime del motore. I casi riproducibili sono in `ERRORI_FOGLIO.md`.

## 1. INIZIA QUI (home)
- [~] Sedute della settimana aperta con colore: arancio da fare, verde chiusa (fatta o saltata), grigio facoltativa.
- [x] Settimana aperta calcolata dalle sedute registrate, mai dalla data.
- [~] Riga settimanale: cardio x/3, misure da compilare, cosa manca (cyclette dopo Tirata/Spinta, peso/recupero/sonno dopo le gambe, camminata a settimana completa).
- [x] Riga «Controllo impostazioni»: quante voci da impostare, da correggere, da calibrare.
- [~] Agenda delle 24 settimane: cardio /3, misure, recupero (Auto / Verifica nelle settimane di controllo).
- [~] Riepilogo settimanale.

## 2. Sedute (Tirata, Gambe A, Spinta, Gambe B, Spalle facoltativa)
- [~] Prescrizione per settimana: serie, intervallo di ripetizioni, RIR, pausa; blocchi da 4 settimane.
- [~] Data della settimana dalla data di inizio e dal numero della prima settimana.
- [~] Kg guida con motivo (RIF. DA CALIBRARE, CALIBRA, RICALIBRA · CAMBIO RANGE/RIR/LIMITE/PESO, SCARICO, MISURA PESO CORPOREO, CONFIGURA TAGLIO).
- [~] Motore e1RM: e1RM = kg totali × (1 + (rip min + RIR)/30), variazione limitata tra −20% e +7,5%, arrotondamento al taglio.
- [~] Azioni: MICROINCREMENTA, MANTIENI (RIR basso, recupero, seduta dura), AGGIUNGI RIPETIZIONI, AGGIUNGI RIP · FINO A, MICROCARICO O ALTRO ATTREZZO, RIDUCI (anche limite fisico e rivedi volume), ASSISTI, VERIFICA DATI, STALLO · RIVEDI VOLUME, LIMITE KG.
- [~] Stallo: due sedute uguali senza progressi con recupero buono → «STALLO · RIVEDI VOLUME».
- [x] Esercizi zavorrati: kg totali = peso corporeo + zavorra; guida solo zavorra.
- [~] Stati dell'esercizio: Completato, Parziale, No tempo, No recupero, Attrezzo, Altro, Dolore articolare, Stop mentale, Limite fisico, Causa incerta.
- [~] Sforzo (Facile/Giusta/Molto dura) e Tecnica (Pulita/Da migliorare): vuoto = Giusta/Pulita.
- [~] Controllo dati e messaggio «Come correggere» per ogni errore.
- [~] Pausa effettiva: base − 30 s in scarico (minimo 90 s), +30 s dopo una seduta negativa o con recupero basso, +30 s se la seconda serie cala più del 20%; massimo 300 s.
- [~] Timer di recupero.
- [~] Seduta saltata («Saltata») e salto del singolo esercizio.
- [~] Varianti di attrezzo con kg e taglio propri (manubri/cavi, manubri/macchina) e ultima alternativa valida.
- [~] Dips o Croci ai cavi (con carico proprio delle croci).
- [~] Circuito addome: Dragon flag + cavo, ripetizioni flag previste/effettive, varianti Circuito/Solo cavo/Rotella/Crunch peso/Sbarra, massimo del cavo.
- [~] Back-off di trazioni, panca e Military: guida dal fondamentale, kg iniziali propri, tetto nella stessa seduta.
- [~] Military facoltativa: 5ª seduta / In Spinta / Saltata, con riepilogo.
- [~] Panca inclinata facoltativa: No / Solo ipertrofia (settimane 5–8 e 13–16) / Tutti i blocchi.
- [~] Polpacci +2 serie automatiche quando i dati lo permettono.
- [~] Cyclette in fondo a Tirata e Spinta (minuti, 0–300).
- [~] Durata della seduta (minuti effettivi) e confronto con la stima.
- [x] Esercizi fuori programma in un blocco (0 serie).

## 3. Cardio
- [x] Obiettivi per settimana (cyclette 12, camminata 15, cyclette 12; × 0,8 in scarico).
- [~] Minuti fatti, totale, stato; la cyclette arriva dalle sedute.

## 4. Monitoraggio
- [~] Peso di partenza, altezza, fascia di crescita min/max per settimana.
- [~] Ogni settimana: peso medio 7 giorni, vita, braccio, recupero 1–5, sonno 1–5, note.
- [~] Delta kg e «peso orientativo» della settimana dalla fascia di crescita.

## 5. Recupero e scarico
- [x] Scarico automatico dalla settimana 3 dopo due settimane di fatica (dati affidabili, cali o sedute negative, monitoraggio, fatica riferita). Risultato confermato nello scenario della copia.
- [~] Settimane di controllo 4, 8, 12, 16, 20.
- [~] Scelta manuale Scarica / Prosegui.
- [~] In scarico: metà serie (arrotondata per eccesso), RIR 4, carico −12% al taglio, pause −30 s.
- [~] Polpacci +2: condizioni «calf ok».

## 6. Progressi
- [~] Grafici e1RM: trazioni (totale), panca, dips (totale), rematore, RDL, hip thrust, bulgarian.
- [~] Grafico del peso corporeo.
- [~] Tabella settimanale.

## 7. Massimali
- [~] Serie di riferimento (kg, rip, RIR; peso corporeo per trazioni e dips) → 1RM stimato → kg guida della settimana 1.
- [~] Ultima stima dal diario per esercizio (e1RM, solo zavorra, settimana).

## 8. Personalizza (impostazioni)
- [~] Per esercizio: kg di riferimento, taglio, nota, e1RM iniziale facoltativo.
- [~] Panca inclinata, polpacci +2.
- [~] Tempo disponibile per seduta.
- [~] Data di inizio, numero della prima settimana, obiettivo.
- [~] Kg iniziali dei back-off.
- [~] Carichi delle Spalle facoltative e delle varianti.

## 9. Controllo
- [~] Elenco delle impostazioni: OK, da impostare, da correggere, da calibrare, facoltativo, non prevista; con collegamento alla voce.

## 10. Tempi
- [~] Durata stimata per seduta e settimana: riscaldamento, serie (secondi per serie), pause, rampe e cambi attrezzo, cardio.
- [~] Pause massime, avviso oltre 90 minuti, confronto con il tempo disponibile e con i minuti effettivi.

## 11. Volumi
- [~] Serie settimanali per gruppo muscolare: dirette, indirette, frazionali (dirette + metà indirette).
- [~] Serie pianificate e serie effettive.

## 12. Rinnovo
- [~] A fine ciclo: nuovo peso corporeo → kg guida del ciclo successivo dall'ultima stima valida, con esito (Peso nuovo?, Dalle serie pesanti, Da calibrare, Dati insufficienti).
- [ ] Avvio automatico del nuovo ciclo con quei kg. Per ora si parte da una copia con la configurazione del nuovo ciclo.

## 13. Archivio
- [ ] Lettura dello storico degli esercizi sostituiti (panca tecnica, lat machine).

## 14. Guida
- [~] Guida all'uso, colori, glossario (RIR, kg guida, taglio, rampe, back-off, scarico, e1RM, blocchi), domande frequenti.

## 15. In più rispetto al foglio
- [~] Tutto sul telefono: ogni calcolo è istantaneo e funziona senza rete.
- [~] Scheda descritta in un file (`FORMATO.md`), adattabile a qualsiasi programma e scrivibile anche da un'IA.
- [ ] Backup e ripristino in un file dall’app. Per ora si usa la copia del foglio Google.
- [~] Importazione dal foglio Google (programma e dati già registrati).
