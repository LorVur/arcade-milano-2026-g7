
# Documentazione Tecnica e Operativa — EVVENTIA | ARCADE Milano 2026

## 1. Guida al Download, Installazione e Avvio

### 1.1 Software e Strumenti Necessari

Per scaricare, configurare ed eseguire l'applicativo in locale (via container Docker oppure in modalità sviluppo nativa) sono richiesti i seguenti strumenti:

- **Strumento / Piattaforma (Modalità Orchestrata - Consigliata)**
    
    - **Git** — Clonazione del repository e gestione versioni (`[https://git-scm.com/downloads](https://git-scm.com/downloads)`)
        
    - **Docker Desktop** (include Docker Engine e Docker Compose v2) — Compilazione ed esecuzione isolata di backend e frontend (`[https://www.docker.com/products/docker-desktop/](https://www.docker.com/products/docker-desktop/)`)
        
    - **Supabase** (Account Cloud PostgreSQL) — Database relazionale ospitato con viste KPI e migrazioni SQL (`[https://supabase.com/](https://supabase.com/)`)
        
- **Strumenti Aggiuntivi (Solo per esecuzione nativa senza Docker)**
    
    - **Eclipse Temurin JDK 21** — Compilazione ed esecuzione del backend Spring Boot 3.3.5 (`[https://adoptium.net/temurin/releases/?version=21](https://adoptium.net/temurin/releases/?version=21)`)
        
    - **Node.js 20 LTS** (include `npm`) — Build e dev-server Vite per il frontend React (`[https://nodejs.org/](https://nodejs.org/)`)

### 1.2 Download / Pull dal Repository GitHub

Repository ufficiale del progetto: **`[https://github.com/LorVur/arcade-milano-2026-g7](https://github.com/LorVur/arcade-milano-2026-g7)`**

1. **Prima installazione (Clone):**
    
    Bash
    
    ```shell
    git clone https://github.com/LorVur/arcade-milano-2026-g7.git
    cd arcade-milano-2026-g7
    ```
    
2. **Aggiornamento successivo del codice locale (Pull):**
    
    Bash
    
    ```shell
    git pull origin main
    ```
    

### 1.3 Configurazione delle Variabili d'Ambiente (`.env`)

Nella cartella principale del progetto (`arcade-milano-2026-g7/`), crea un file `.env` con i parametri di connessione al database PostgreSQL su Supabase e la chiave di firma JWT:

Snippet di codice

```
# Connessione PostgreSQL / Supabase (Session Pooler o Direct Connection)
DB_URL=jdbc:postgresql://<HOST_SUPABASE>:5432/postgres
DB_USERNAME=<UTENTE_DB>
DB_PASSWORD=<PASSWORD_DB>

# Sicurezza JWT (chiave segreta >= 32 caratteri, scadenza default 24h in ms)
JWT_SECRET=InserisciUnaChiaveSegretaMoltoLungaAlmeno32Caratteri2026!
JWT_EXPIRATION_MS=86400000

# Endpoint API esposto al frontend
VITE_API_BASE_URL=http://localhost:8080/api
```

_(Nota: lo schema database su Supabase deve essere già inizializzato eseguendo in ordine gli script `V1`–`V6` presenti in `supabase_db/`, poiché Hibernate è impostato su `ddl-auto: none`)._

### 1.4 Avvio dell'Applicativo

#### Opzione A — Avvio Orchestrato con Docker Compose (Consigliato)

Dalla root del progetto (`arcade-milano-2026-g7/`), con **Docker Desktop** avviato:

Bash

```shell
docker compose up -d --build
```

- **Frontend Web (Nginx):** `http://localhost:5173`
    
- **Backend API (Spring Boot):** `http://localhost:8080`
    
- **Documentazione Interattiva API (Swagger UI):** `http://localhost:8080/swagger-ui.html`
    
- **Arresto dei container:** `docker compose down`
    

#### Opzione B — Avvio Locale senza Docker (Sviluppo)

1. **Avvio Backend (`backend/`):**
    
    Bash
    
    ```shell
    cd backend
    ./mvnw spring-boot:run
    ```
    
    _(Su Windows PowerShell/CMD usa `.\mvnw.cmd spring-boot:run`, assicurandoti che le variabili `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` e `APP_JWT_SECRET` siano esportate nell'ambiente)._
    
2. **Avvio Frontend (`frontend/`):**
    
    Bash
    
    ```shell
    cd frontend
    npm install
    npm run dev
    ```
    
    L'interfaccia risponderà su `http://localhost:5173` con Hot Module Replacement attivo.

## 2. Architettura del Sistema

L'ecosistema **EVVENTIA — ARCADE Milano 2026** è progettato secondo un'architettura **three-tier disaccoppiata e stateless**, pensata per garantire fluidità operativa sui dispositivi mobili del personale in fiera (tablet e smartphone degli espositori, terminali dello staff ai varchi) mantenendo al contempo un'unica fonte di verità centralizzata per la direzione e per gli strumenti di Business Intelligence.

I tre livelli collaborano in modo indipendente ma coordinato:

- **Livello di Presentazione (Frontend Web Mobile-First):** L'interfaccia utente (`arcade-milano-frontend`) è una Single Page Application sviluppata in **React 18, TypeScript e Vite**, servita in produzione tramite un container leggerissimo basato su **Nginx Alpine**. L'identità visiva adotta la palette istituzionale _EVVENTIA_ (sfondo blu notte `#020D18`, pannelli `#17324D`, blu primario `#3C7FC7` e accenti teal `#18A6A1`), studiata per ridurre l'affaticamento visivo negli ambienti fieristici e garantire un contrasto elevato. Per l'operatività sul campo, il client integra la libreria `html5-qrcode` per trasformare la fotocamera del dispositivo in un lettore ottico di biglietti, affiancata da `qrcode.react` per generare codici di collaudo direttamente a schermo.
    
- **Livello Applicativo e di Business Logic (Backend REST API):** Il cuore elaborativo (`arcade-milano-api`) è un microservizio **Java 21** basato su **Spring Boot 3.3.5**. Espone API RESTful stateless che orchestrano l'autenticazione degli operatori, la validazione in tempo reale dei titoli d'accesso, la protezione dei visitatori minorenni, la raccolta dei contatti commerciali e il simulatore di flussi live. L'accesso ai dati avviene tramite **Spring Data JPA** appoggiato a un connection pool **HikariCP** calibrato (`maximum-pool-size: 5`, `minimum-idle: 2`) per interagire in modo efficiente con i pooler di connessione PostgreSQL in cloud.
    
- **Livello di Persistenza e Analisi (Database PostgreSQL su Supabase):** La base dati risiede su **Supabase** (PostgreSQL) nello schema `public`, con gestione rigorosa della struttura affidata agli script di migrazione SQL (`ddl-auto: none` lato Hibernate). Oltre a sostenere le transazioni operative della web app, il database funge da ponte nativo verso l'ecosistema **Microsoft (Power BI e Power Apps)** grazie a un set dedicato di viste SQL pre-aggregate che assicurano la totale coerenza numerica tra i cruscotti operativi in fiera e la reportistica direzionale.
    

## 3. Modello Dati e Viste Analitiche (Supabase)

Il modello relazionale è stato costruito in modo incrementale attraverso sei file di migrazione (`V1`–`V6`), separando chiaramente l'anagrafica storica, i flussi di biglietteria/tornelli, la dimensione commerciale B2B e le tabelle di governo applicativo.

### 3.1 Struttura delle Tabelle Principali

- **Area Biglietteria e Controllo Accessi (`V1` e `V6`):**
    
    - `varchi` censisce i punti di ingresso fisici al quartiere fieristico (`P1-Nord`, `P1-Sud`, `P2-Ovest`, `P3-Est`).
        
    - `biglietti` raccoglie l'intero portafoglio titoli (edizioni 2024, 2025 e il dataset 2026 da `T26000001` a `T26000120`), memorizzando canale di vendita, tipologia, prezzo, numero di persone coperte, provincia e fascia d'età del titolare.
        
    - `passaggi_tornelli` registra ogni singola lettura ai varchi con chiave primaria composita `(data, ora, ticket_id, gate_id)` ed esito binario (`1` ingresso consentito, `0` accesso respinto), prevenendo duplicazioni accidentali sui grandi volumi di transito.
        
- **Area Espositori, Contrattualistica e Traffico Stand (`V2` e `V5`):**
    
    - `espositori`, `planimetria` e `listino_2026` costituiscono le tabelle anagrafiche di base per aziende partecipanti, metrature/posizioni degli stand e tariffe.
        
    - `contratti` e `righe_contratto` tracciano gli accordi commerciali B2B, gli sconti applicati, lo stato dei pagamenti (acconti e saldi) e i rinnovi tra edizioni.
        
    - `preventivi` (introdotta con la `V5` a 29 colonne) allinea i flussi di preventivazione provenienti dal CRM aziendale, integrando un trigger automatico (`trg_preventivi_data_modifica`) che aggiorna il timestamp e incrementa il numero di versione a ogni modifica.
        
    - `visite_stand` conta in forma puramente aggregata e anonima le scansioni effettuate presso ciascuno stand suddivise per data e fascia oraria.
        
    - `contatti_stand` custodisce i lead commerciali raccolti dagli espositori (`id_contatto` con prefisso `L26...`), collegando l'email e l'area di interesse del visitatore adulto allo stand e all'espositore di competenza.
        
- **Area Sicurezza, Utenze e Audit (`V4`):**
    
    - `app_users` gestisce gli operatori abilitati all'accesso tramite credenziali cifrate (`BCrypt`), associando a ciascun profilo il ruolo (`DIREZIONE`, `STAFF`, `ESPOSITORE`) e, per gli espositori, il vincolo all'azienda (`id_espositore`) e allo stand (`codice_stand_attivo`).
        
    - `anomaly_logs` funge da registro di audit operativo: intercetta e storicizza ogni evento anomalo rilevato a runtime (biglietti inesistenti, tentativi di accesso respinti o tentativi non autorizzati di acquisire contatti di visitatori minorenni).
        

### 3.2 Viste KPI Condivise (`V3`)

Per evitare disallineamenti tra quanto visualizzato nella web app e le analisi esportate verso Power BI, la migrazione `V3` definisce **10 viste SQL** calcolate direttamente sul database:

- **Biglietteria e Affluenza:** `vw_kpi_biglietteria_edizione`, `vw_kpi_biglietteria_mix`, `vw_kpi_visitatori_demografia`, `vw_kpi_showup_edizione` (rapporto tra biglietti venduti ed effettivamente entrati ai tornelli) e `vw_kpi_tornelli_flussi`.
    
- **Commerciale e Occupazione Spazi:** `vw_kpi_commerciale_edizione`, `vw_kpi_occupazione_padiglioni` (tasso di saturazione dei metri quadri per padiglione) e `vw_kpi_ricavi_voci_listino`.
    
- **Ritorno sull'Investimento Espositori:** `vw_kpi_performance_espositori_2025` (che incrocia spesa contrattuale, traffico stand e costo per singolo lead acquisito) e `vw_kpi_lead_interessi_2025`.
    

## 4. Sicurezza, Tutela dei Minori (GDPR) e Isolamento Multi-Tenant

La piattaforma applica regole stringenti sia sul fronte della riservatezza commerciale tra aziende espositrici sia sul piano della conformità normativa nella raccolta dei dati personali dei visitatori:

1. **Autenticazione Stateless tramite JWT:** Ogni sessione applicativa è governata da token **JSON Web Token (JWT)** firmati lato server. Al momento del login (`POST /api/auth/login`), il backend verifica le credenziali tramite `BCryptPasswordEncoder` e restituisce al client il token insieme ai metadati del profilo. Il frontend conserva la sessione nel `sessionStorage` del browser e allega automaticamente l'header `Authorization: Bearer <token>` a ogni chiamata API successiva. Tutte le rotte `/api/**` (ad eccezione dell'autenticazione e della documentazione Swagger UI) sono protette e respingono richieste prive di token valido con errore `HTTP 401 Unauthorized`.
    
2. **Isolamento Multi-Tenant dei Dati Espositori (`HTTP 403 Forbidden`):** In un contesto fieristico in cui più aziende concorrenti operano contemporaneamente sulla stessa infrastruttura, la segregazione dei dati è garantita lato server. Quando un utente con ruolo `ESPOSITORE` interroga la propria dashboard (`GET /api/exhibitors/{idEspositore}/dashboard`), il backend verifica che l'identificativo richiesto coincida esattamente con l'`id_espositore` associato al suo token JWT. Qualsiasi tentativo di accedere ai KPI o ai contatti di un altro espositore viene bloccato con risposta **`HTTP 403 Forbidden`**.
    
3. **Tutela dei Visitatori Minorenni e Privacy by Design:** Durante la scansione di un biglietto allo stand (`POST /api/scan/validate`), il sistema esamina automaticamente i metadati del titolo d'accesso (fasce d'età `0-7`, `8-13`, `14-17`, `<18` o tipologie ridotte/under 8):
    
    - **Se il visitatore è minorenne (`minorBlocked: true`):** il sistema registra comunque il passaggio in forma aggregata e anonima nella tabella `visite_stand` (consentendo all'espositore di misurare l'affluenza reale al proprio spazio), ma maschera la categoria del biglietto come `"Ridotto"`, oscura qualsiasi dato anagrafico e **nasconde completamente il modulo di raccolta lead** sull'interfaccia. A livello di API, l'endpoint `POST /api/scan/lead` applica un blocco rigido: un eventuale tentativo di inviare comunque un contatto riferito a un biglietto minore viene respinto con **`HTTP 422 Unprocessable Entity`** e tracciato nel registro `anomaly_logs`.
        
    - **Se il visitatore è adulto (`minorBlocked: false`):** l'interfaccia abilita il form di registrazione contatto precompilando in sola lettura fascia d'età e provincia dall'anagrafica biglietti, richiedendo all'operatore l'inserimento dell'email e dell'area di interesse. Per garantire la piena conformità al GDPR, la casella _"Consenso raccolta dati per marketing ai sensi del GDPR"_ parte sempre deselezionata e il pulsante _"Salva Contatto in Rubrica Stand"_ rimane disabilitato finché il consenso non viene esplicitamente spuntato.
        

## 5. Panoramica delle API REST

Il backend espone tre gruppi principali di endpoint sotto il prefisso `/api` (esplorabili e testabili anche tramite **Swagger UI** all'indirizzo `/swagger-ui.html`):

- **Autenticazione (`AuthController`):**
    
    - `POST /api/auth/login` — Riceve `username` e `password`, verifica lo stato attivo dell'account su `app_users` e restituisce il payload `LoginResponse` completo di token JWT, ruolo, codice stand e nome visualizzato.
        
- **Operatività Stand e Raccolta Lead (`ScanController`):**
    
    - `POST /api/scan/validate` — Riceve il `ticketId` letto dal QR code (e un eventuale `overrideCodiceStand` utilizzabile solo da Staff e Direzione), verifica l'esistenza del biglietto, incrementa il contatore orario anonimo in `visite_stand` e restituisce l'esito della validazione insieme al flag `minorBlocked`.
        
    - `POST /api/scan/lead` — Valida nuovamente l'idoneità anagrafica del biglietto e salva il nuovo contatto commerciale in `contatti_stand` con identificativo univoco `L26...`, associandolo all'espositore titolare dello stand.
        
- **Cruscotti Analitici e Simulatore Live (`KpiAndSimulatorController`):**
    
    - `GET /api/exhibitors/{idEspositore}/dashboard` — Restituisce il riepilogo operativo dell'espositore: visite totali allo stand, contatti raccolti, costo per lead storico 2025, benchmark aggregati della fiera e lista degli ultimi contatti acquisiti.
        
    - `GET /api/staff/dashboard` _(riservato a `STAFF` e `DIREZIONE`)_ — Aggrega in un'unica risposta le presenze live odierne suddivise per padiglione, il confronto storico tra edizioni estratto dalla vista SQL `vw_kpi_biglietteria_edizione` e l'elenco delle ultime anomalie registrate in `anomaly_logs`.
        
    - `POST /api/simulator/run?events=15` _(riservato a `STAFF` e `DIREZIONE`)_ — Genera in modo controllato un lotto di eventi realistici (passaggi ai tornelli `P1`/`P2`/`P3`, visite agli stand e anomalie intercettate) per popolare in tempo reale i cruscotti durante le dimostrazioni o i test di carico.
        

## 6. Guida Operativa per Ruolo Utente

L'interfaccia web adatta dinamicamente la navigazione e le funzionalità disponibili in base al profilo dell'operatore autenticato. Per agevolare i collaudi, nella schermata di accesso sono presenti tre scorciatoie rapide che compilano automaticamente le credenziali degli account preconfigurati (password comune: `Arcade2026!`):

- **`stand.a01@arcade.it` / `stand.a02@arcade.it` (Ruolo `ESPOSITORE`):** Operatori assegnati rispettivamente agli stand `P1-A01` (`ESP001`) e `P1-A02` (`ESP002`). Accedono alle schede _Scanner Stand_ e _Portale Stand_.
    
- **`staff@arcade.it` (Ruolo `STAFF`):** Personale operativo dell'organizzazione fieristica con visibilità estesa anche al _Cruscotto Live_ e possibilità di simulare scansioni su diversi stand.
    
- **`direzione@arcade.it` (Ruolo `DIREZIONE`):** Profilo manageriale con accesso completo a tutti gli strumenti di monitoraggio, alle viste comparative tra edizioni e al simulatore di flussi.
    

### 6.1 Le Tre Sezioni Operative dell'Interfaccia

1. **Scanner Stand (`StandScannerPage`):** È lo strumento principale utilizzato dagli espositori al desk. Permette di attivare la fotocamera del dispositivo per inquadrare i QR code dei visitatori, digitare manualmente il codice biglietto oppure utilizzare i tre **QR di test rapidi** integrati nella schermata (`T26000004` per un visitatore adulto 35-44, `T26000001` per un minore 0-7 e `T26999999` per simulare un biglietto inesistente).
    
2. **Portale Stand (`ExhibitorPortalPage`):** Offre a ciascun espositore il monitoraggio in tempo reale delle proprie performance rispetto alla media della fiera (visite totali, lead raccolti e costo/contatto), insieme alla rubrica aggiornata dei contatti adulti acquisiti. Nella stessa schermata è presente il pulsante **Testa 403**, che esegue una chiamata simulata verso i dati di un espositore concorrente per dimostrare immediatamente l'efficacia del blocco di sicurezza.
    
3. **Cruscotto Live (`StaffDashboardPage` — solo Staff e Direzione):** Rappresenta la sala regia digitale dell'evento. La pagina si aggiorna automaticamente ogni 6 secondi mostrando l'affluenza odierna per singolo padiglione, la tabella storica delle edizioni e il registro delle anomalie intercettate. Tramite il pulsante **Simula +15 Letture Live**, gli operatori di regia possono iniettare nuovi transiti ai varchi e agli stand verificando istantaneamente l'aggiornamento dei contatori e dei log di sicurezza.