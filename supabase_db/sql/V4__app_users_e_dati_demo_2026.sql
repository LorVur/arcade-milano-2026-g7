-- V4__app_users_e_dati_demo_2026.sql
-- Creazione utenti applicativi, registro anomalie runtime e biglietti demo 2026

CREATE TABLE IF NOT EXISTS public.app_users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    ruolo VARCHAR(20) NOT NULL CHECK (ruolo IN ('DIREZIONE', 'STAFF', 'ESPOSITORE')),
    id_espositore VARCHAR(20) NULL REFERENCES public.espositori(id_espositore),
    codice_stand_attivo VARCHAR(20) NULL REFERENCES public.planimetria(codice_stand),
    nome_visualizzato VARCHAR(150) NOT NULL,
    attivo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Registro anomalie runtime (requisito trasversale n. 2 della guida operativa)
CREATE TABLE IF NOT EXISTS public.anomaly_logs (
    id SERIAL PRIMARY KEY,
    sorgente VARCHAR(50) NOT NULL,
    tipo_anomalia VARCHAR(100) NOT NULL,
    descrizione TEXT NOT NULL,
    valore_rilevato VARCHAR(255),
    azione_intrapresa VARCHAR(100) NOT NULL,
    rilevato_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Utenti demo (Password in chiaro per tutti: "Arcade2026!")
INSERT INTO public.app_users (username, password_hash, ruolo, id_espositore, codice_stand_attivo, nome_visualizzato)
VALUES
    ('direzione@arcade.it', '$2a$10$HwE26P715sQ9jYJsf2OnGuQSyy.QyF9uSxUuh2BymAPi93KuJH2J6', 'DIREZIONE',  NULL,     NULL,     'Direzione ARCADE Milano'),
    ('staff@arcade.it',     '$2a$10$gwWW0ScJFUUJWFJkPYhqsu92D.EEtoRhskq1ih01X2tubftV.LHnu', 'STAFF',      NULL,     NULL,     'Staff Operativo Fiera'),
    ('stand.a01@arcade.it', '$2a$10$uYHZzdl1sSHA33hlonbfmue1KAzzYWR7OGh6r83I060EbSUiX0q0O', 'ESPOSITORE', 'ESP001', 'P1-A01', 'Espositore Stand P1-A01'),
    ('stand.a02@arcade.it', '$2a$10$2tp6rBbaFNjJNorT/tF1R.AdzVBYrPV1bnnwpi1//eKqpPnm/k/Ue', 'ESPOSITORE', 'ESP002', 'P1-A02', 'Espositore Stand P1-A02')
ON CONFLICT (username) DO NOTHING;

-- Biglietti demo 2026 per testare lo scanner QR (2 adulti + 1 minore Ridotto)
INSERT INTO public.biglietti (
    id_biglietto, id_ordine, data_acquisto, canale, tipo_biglietto,
    giorno_valido, prezzo, persone, fascia_eta_titolare, provincia, codice_sconto
)
VALUES
    ('T2600001', 'ORD260001', '2026-11-15 10:30:00', 'Online', 'Giornaliero',     '2026-12-18', 25.00, 1, '25-34', 'MI', NULL),
    ('T2600002', 'ORD260002', '2026-11-16 14:15:00', 'Online', 'Abbonamento 3gg', '2026-12-18', 55.00, 1, '18-24', 'TO', 'EARLY26'),
    ('T2600003', 'ORD260003', '2026-11-18 16:40:00', 'Cassa',  'Ridotto',         '2026-12-18', 15.00, 1, '<18',   'MB', NULL)
ON CONFLICT (id_biglietto) DO NOTHING;