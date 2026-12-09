## Comandi CLI su scv test
Eseguire distintamente, da terminale e nella radice progetto:
```powershell
python carica_csv.py dati/test_1.csv
python carica_csv.py dati/test_2.csv
```

## Piulire eliminare dati e tabelle in modo pulito da supabase
#### - Reset A
Mantenere tabella svuotando le righe:

Supabase -> SQL Editor -> Comando:
```
TRUNCATE TABLE public.biglietti RESTART IDENTITY;
```
**Dettagli:** cancella tutte le righe di test e azzera il contatore id ripartendo da 1, ma mantiene intatta la struttura della tabella e la cronologia di Flyway.

--

#### - Reset B
Reset completo anche di Flyway
```
DROP TABLE IF EXISTS public.biglietti;
DROP TABLE IF EXISTS public.flyway_schema_history;
```
**Dettagli:** da usare se necessario modificare la struttura della tabella. Elimina da *SQL Editor* sia la tabella quella di tracciamento Flyway.
Il DB torna allo stato vergine e riparte da V1

## Collegare Supabase a PowerApps

Per collegare Power Apps al database già popolato, bastano esclusivamente due stringhe pubbliche che si trovano in Project Settings -> API:

- Project URL (es. \[https://xyz123.supabase.co]\(https://xyz123.supabase.co))

- Project API Key (anon public)

Con questi due valori, Power App leggerà e scriverà in tempo reale esattamente sui dati caricati.

## Gestione errori CSV
- standardizzazione nomi schema in snake_case
- incoerenza nome schema e dati tra Righe_contratto.csv e Listino_2026.
Modificato nome colonna *codice_voce* in *codice* e aggiornati i dati al suo interno da "SPACE" a "SPACE-P#" per renderlo coerente con i dati in *codice* della tabella Listino_2026.