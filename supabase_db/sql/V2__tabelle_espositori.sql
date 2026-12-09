-- ============================================================================
-- BLOCCO 2: ESPOSITORI, PLANIMETRIA, COMMERCIALE E LEAD STAND
-- ============================================================================

-- 1. Anagrafica Espositori (Padre)
CREATE TABLE IF NOT EXISTS public.espositori (
    id_espositore VARCHAR(20) PRIMARY KEY,
    ragione_sociale VARCHAR(150) NOT NULL,
    partita_iva VARCHAR(20) NOT NULL UNIQUE,
    settore VARCHAR(100) NOT NULL,
    citta VARCHAR(100) NOT NULL,
    referente VARCHAR(100) NOT NULL,
    email_referente VARCHAR(150) NOT NULL
);

-- 2. Planimetria Stand (Padre)
CREATE TABLE IF NOT EXISTS public.planimetria (
    codice_stand VARCHAR(20) PRIMARY KEY,
    padiglione VARCHAR(10) NOT NULL,
    nome_padiglione VARCHAR(100) NOT NULL,
    mq INTEGER NOT NULL,
    posizione VARCHAR(30) NOT NULL,
    attivo_dal INTEGER NOT NULL
);

-- 3. Listino 2026 (Padre)
CREATE TABLE IF NOT EXISTS public.listino_2026 (
    codice VARCHAR(30) PRIMARY KEY,
    voce VARCHAR(150) NOT NULL,
    unita VARCHAR(30) NULL,
    prezzo_unitario_eur NUMERIC(10, 2) NULL,
    disponibilita VARCHAR(50) NULL,
    note TEXT NULL
);

-- 4. Contratti 2024-2025 (Figlio di espositori e planimetria)
CREATE TABLE IF NOT EXISTS public.contratti (
    id_contratto VARCHAR(20) PRIMARY KEY,
    edizione INTEGER NOT NULL,
    id_espositore VARCHAR(20) NULL REFERENCES public.espositori(id_espositore),
    ragione_sociale VARCHAR(150) NOT NULL,
    partita_iva VARCHAR(20) NULL,
    codice_stand VARCHAR(20) NOT NULL REFERENCES public.planimetria(codice_stand),
    data_firma DATE NOT NULL,
    imponibile_listino_eur NUMERIC(10, 2) NOT NULL,
    sconto_pct NUMERIC(5, 2) NOT NULL,
    imponibile_eur NUMERIC(10, 2) NOT NULL,
    acconto_scadenza DATE NOT NULL,
    acconto_pagato_il DATE NULL,
    saldo_scadenza DATE NOT NULL,
    saldo_pagato_il DATE NULL,
    rinnovo BOOLEAN NOT NULL
);

-- 5. Righe Contratto (Figlio di contratti)
CREATE TABLE IF NOT EXISTS public.righe_contratto (
    id_contratto VARCHAR(20) NOT NULL REFERENCES public.contratti(id_contratto),
    riga INTEGER NOT NULL,
    codice VARCHAR(30) NOT NULL,
    descrizione VARCHAR(200) NOT NULL,
    quantita INTEGER NOT NULL,
    prezzo_unitario_eur NUMERIC(10, 2) NOT NULL,
    importo_eur NUMERIC(10, 2) NOT NULL,
    PRIMARY KEY (id_contratto, riga)
);

-- 6. Contatti / Lead raccolti agli stand (Figlio di espositori e planimetria)
CREATE TABLE IF NOT EXISTS public.contatti_stand (
    id_contatto VARCHAR(20) PRIMARY KEY,
    codice_stand VARCHAR(20) NOT NULL REFERENCES public.planimetria(codice_stand),
    id_espositore VARCHAR(20) NOT NULL REFERENCES public.espositori(id_espositore),
    timestamp TIMESTAMP NOT NULL,
    email VARCHAR(150) NOT NULL,
    fascia_eta VARCHAR(20) NOT NULL,
    provincia VARCHAR(10) NULL,
    consenso_marketing VARCHAR(10) NULL,
    interesse VARCHAR(50) NOT NULL
);

-- 7. Visite / Scansioni orarie agli stand (Figlio di planimetria)
CREATE TABLE IF NOT EXISTS public.visite_stand (
    codice_stand VARCHAR(20) NOT NULL REFERENCES public.planimetria(codice_stand),
    data DATE NOT NULL,
    ora TIME NOT NULL,
    scansioni INTEGER NOT NULL,
    padiglione VARCHAR(10) NOT NULL,
    zona VARCHAR(10) NOT NULL,
    PRIMARY KEY (codice_stand, data, ora)
);

CREATE INDEX IF NOT EXISTS idx_contratti_espositore ON public.contratti(id_espositore);
CREATE INDEX IF NOT EXISTS idx_contratti_stand ON public.contratti(codice_stand);
CREATE INDEX IF NOT EXISTS idx_contatti_espositore ON public.contatti_stand(id_espositore);