# Test API - Simulazione 02

1. Avvia MongoDB, poi nel backend: `npm run seed` (azzera e ricrea i dati nel db `simulazione_02_esame_finale`) e `npm run dev`.
2. Postman: Import -> `Simulazione_02_Academy.postman_collection.json`.
3. Collection Runner: esegui le cartelle in ordine (00 Login per prima, 05 Pulizia per ultima). Ogni richiesta controlla lo status atteso.

Credenziali (password per tutti: `Password123`)
- Referente: marta.rossi@academy.it
- Dipendenti: luca.bianchi@, giulia.verdi@, paolo.neri@, sara.gallo@, andrea.conti@ (tutti @azienda.it)

Dopo un `npm run seed` i dati sono: 6 utenti, 10 corsi (1 non attivo), 25 assegnazioni (agosto-dicembre 2026) in tutti gli stati.
