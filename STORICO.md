# Storico delle prescrizioni / Prescription history

## Italiano

Il modello di allenamento funziona autonomamente in una normale copia Google Fogli. Non servono Apps Script, trigger, add-on o Quadro. Quadro è un lettore/editor facoltativo. Google Fogli è il motore supportato del modello; l'apertura dei file Excel nel lettore non certifica il ricalcolo del modello in Excel.

### Uso normale

- Crea una copia del modello nel tuo Drive. Compila i diari, senza cambiare le formule.
- Registra le modifiche supportate alle opzioni in Opzioni!A43:C54, con la prima settimana di applicazione. Non sostituire i valori iniziali durante il ciclo.
- Per modifiche a esercizi, carichi iniziali o altre impostazioni globali, conserva prima una versione nominata (File → Cronologia versioni → Assegna un nome alla versione corrente), oppure una copia privata. Modifica soltanto le settimane future dove possibile. Se serve un nuovo programma incompatibile con quello corrente, conserva la vecchia copia e inizia un nuovo ciclo.
- Consulta Controllo, righe 65–67. I collegamenti a Opzioni, Muscoli, Storico/QA e Rinnovo sono in INIZIA QUI e si possono usare anche in Quadro.

### Fotografia tecnica facoltativa

Nella propria copia, il foglio nascosto Storico può ospitare una fotografia a soli valori del motore. In Google Fogli, mostra Calcoli e Storico. Se non esiste ancora una fotografia, copia Calcoli!A1:DS918 e incolla in Storico!A1 con Incolla speciale → Solo valori. Non copiare le colonne successive, che ospitano i controlli. Nascondi di nuovo le due linguette.

Prima di qualsiasi aggiornamento della fotografia, conserva la fotografia precedente separatamente nella cronologia o in una copia privata. Se Controllo segnala un ricalcolo, confronta i valori prima di sovrascrivere. Non usare dati di prova nel diario reale. Non ripristinare un'intera versione precedente senza prima salvare le registrazioni più recenti.

### Limiti dichiarati

I diari conservano gli input registrati finché non vengono modificati. Le formule possono ricalcolare i risultati storici quando cambiano le dipendenze. Il registro delle opzioni rende temporali solo i parametri gestiti da quel registro. La fotografia è manuale e rileva differenze rispetto allo stato salvato; non ricostruisce prescrizioni precedenti alla fotografia, non è un archivio immutabile e non si aggiorna automaticamente. Il controllo degli errori segnala gli errori visibili del motore e alcuni messaggi espliciti di ripiego nei diari, non ogni possibile errore mascherato. Non introdurre formule circolari o script per aggirare questi limiti.

L'obiettivo è la semplicità: nessuna operazione di manutenzione aggiuntiva è richiesta per iniziare ad allenarsi.

## English

The training template runs in an ordinary Google Sheets copy. No Apps Script, triggers, add-ons or Quadro are required. Quadro is an optional viewer/editor. Native Google Sheets is the supported calculation engine for the template; opening Excel files in the viewer does not certify Excel recalculation of this template.

### Normal use

- Make your own copy in Drive and fill in the training logs without editing formulas.
- Record supported mid-cycle option changes in Opzioni!A43:C54 with their effective week. Do not overwrite initial settings mid-cycle.
- Before changing exercises, starting loads or other global inputs, retain a named version (File → Version history → Name current version) or a private copy. Change future weeks only where possible. If a new program is incompatible with the current one, keep the old copy and start a new cycle.
- Check Controllo rows 65–67. INIZIA QUI links to Opzioni, Muscoli, history/QA and Rinnovo; these links are also available in Quadro.

### Optional technical snapshot

In your own copy, unhide Calcoli and Storico. If no snapshot exists, copy Calcoli!A1:DS918 and paste values only into Storico!A1. Do not copy subsequent columns, which contain checks. Hide both technical tabs again. Retain the prior snapshot separately before updating it. If recalculations are flagged, compare the values before overwriting. Never enter test data in the live training log. Preserve newer entries before restoring an older version.

### Limits

Logged inputs persist until edited. Formula outputs can recalculate when dependencies change. The change log covers only its supported parameters. The snapshot is manual, not immutable or automatic, and cannot reconstruct earlier prescriptions. Error checks flag visible engine errors and some explicit diary fallbacks, not every possible masked failure. Do not add circular formulas or scripts to work around these limits. No extra maintenance step is needed to start training.

[Google Sheets version history](https://support.google.com/docs/answer/190843) · [Paste values only](https://support.google.com/docs/answer/12236443)
