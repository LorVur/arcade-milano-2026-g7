-- Tabella anagrafica varchi (opzionale ma utile per Power Apps / BI)
CREATE TABLE IF NOT EXISTS public.varchi (
    gate_id VARCHAR(20) PRIMARY KEY,
    descrizione VARCHAR(100)
);

INSERT INTO public.varchi (gate_id, descrizione) VALUES
    ('P1-Nord', 'Ingresso Principale Nord'),
    ('P1-Sud', 'Ingresso Principale Sud'),
    ('P2-Ovest', 'Ingresso Ovest'),
    ('P3-Est', 'Ingresso Est')
ON CONFLICT (gate_id) DO NOTHING;

-- Tabella unificata Biglietteria (2024 + 2025)
CREATE TABLE IF NOT EXISTS public.biglietti (
    id_biglietto VARCHAR(20) PRIMARY KEY,
    id_ordine VARCHAR(20) NOT NULL,
    data_acquisto TIMESTAMP NOT NULL,
    canale VARCHAR(30) NOT NULL,
    tipo_biglietto VARCHAR(50) NOT NULL,
    giorno_valido VARCHAR(20) NOT NULL,
    prezzo NUMERIC(10, 2) NOT NULL,
    persone INTEGER NOT NULL,
    fascia_eta_titolare VARCHAR(20) NULL,
    provincia VARCHAR(10) NULL,
    codice_sconto VARCHAR(30) NULL
);

-- Tabella unificata Passaggi Tornelli (2024 + 2025)
-- Chiave primaria composita (data, ora, ticket_id, gate_id): 0 duplicati su 102.812 righe
CREATE TABLE IF NOT EXISTS public.passaggi_tornelli (
    data DATE NOT NULL,
    ora TIME NOT NULL,
    ticket_id VARCHAR(20) NOT NULL,
    gate_id VARCHAR(20) NOT NULL REFERENCES public.varchi(gate_id),
    esito SMALLINT NOT NULL,
    PRIMARY KEY (data, ora, ticket_id, gate_id)
);

CREATE INDEX IF NOT EXISTS idx_tornelli_ticket_id ON public.passaggi_tornelli(ticket_id);
CREATE INDEX IF NOT EXISTS idx_biglietti_ordine ON public.biglietti(id_ordine);