# Vita dei Panda Rossi (Three.js 2D)

Un piccolo simulatore di vita interattivo in **Three.js 2D** dedicato a due panda rossi (**Milo** e **Yuki**), illustrato nello stile ad **acquerello e inchiostro a mano libera** dei disegni di riferimento.

## Caratteristiche
- **Architettura ultra-modulare**: aggiungere nuove stagioni, stanze, attività e interazioni richiede solo un nuovo file registrato in `ModuleRegistry`.
- **Stagioni automatiche**: segue la data reale del dispositivo. A **Dicembre** i panda vivono nella **casa addobbata di Natale** con camino acceso, albero scintillante, ghirlande di lucine, divano con coperta, TV che trasmette piccoli film animati e grande finestra ad arco con neve e luna. Nelle altre stagioni (**Primavera**, **Estate**, **Autunno**, **Inverno**) vivono sul prato ad acquerello con meteo, fiori e palette dedicati.
- **Ciclo Giorno / Notte**: modalità *Reale*, *Ciclo* accelerato oppure *Manuale* tramite cursore.
- **Interazioni dolci**: accarezza Milo e Yuki, offri uno spuntino cliccando nel mondo, invitali a darsi un bacino, coccolarsi o giocare insieme. Nella casa di Natale puoi anche cliccare **TV**, **albero**, **camino** e **lucine**.

## Come aggiungere nuovi contenuti
- **Nuova stagione**: crea un file in `src/seasons/` e registralo in `src/seasons/index.js`.
- **Nuova attività**: aggiungi un oggetto in `src/activities/definitions.js`.
- **Nuova scena / stanza**: estendi `BaseScene` in `src/scenes/` e registrala in `src/main.js` con `registry.registerScene(...)`.

## Avvio
```bash
npm install
npm run dev
```
