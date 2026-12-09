-- ============================================================================
-- V3: VISTE SQL PER DASHBOARD KPI & ANALYTICS (POWER APPS)
-- ============================================================================

-- 1. KPI Generali Biglietteria per Edizione (2024 vs 2025)
CREATE OR REPLACE VIEW public.vw_kpi_biglietteria_edizione AS
SELECT
    EXTRACT(YEAR FROM data_acquisto)::INTEGER AS edizione,
    COUNT(DISTINCT id_ordine) AS totale_ordini,
    COUNT(*) AS totale_biglietti,
    SUM(persone) AS totale_persone_coperte,
    ROUND(SUM(prezzo), 2) AS fatturato_totale_eur,
    ROUND(AVG(prezzo), 2) AS prezzo_medio_biglietto_eur,
    ROUND(SUM(prezzo) / NULLIF(COUNT(DISTINCT id_ordine), 0), 2) AS scontrino_medio_ordine_eur,
    COUNT(*) FILTER (WHERE codice_sconto IS NOT NULL) AS biglietti_scontati,
    ROUND(
        100.0 * COUNT(*) FILTER (WHERE codice_sconto IS NOT NULL) / NULLIF(COUNT(*), 0),
        2
    ) AS pct_biglietti_scontati
FROM public.biglietti
GROUP BY EXTRACT(YEAR FROM data_acquisto)
ORDER BY edizione;

-- 2. Mix Vendite Biglietteria per Canale e Tipologia Biglietto
CREATE OR REPLACE VIEW public.vw_kpi_biglietteria_mix AS
SELECT
    EXTRACT(YEAR FROM data_acquisto)::INTEGER AS edizione,
    canale,
    tipo_biglietto,
    COUNT(*) AS numero_biglietti,
    SUM(persone) AS persone_coperte,
    ROUND(SUM(prezzo), 2) AS fatturato_eur
FROM public.biglietti
GROUP BY EXTRACT(YEAR FROM data_acquisto), canale, tipo_biglietto
ORDER BY edizione, fatturato_eur DESC;

-- 3. Profilo Demografico e Geografico Visitatori
CREATE OR REPLACE VIEW public.vw_kpi_visitatori_demografia AS
SELECT
    EXTRACT(YEAR FROM data_acquisto)::INTEGER AS edizione,
    COALESCE(fascia_eta_titolare, 'Non dichiarata') AS fascia_eta,
    COALESCE(provincia, 'N/D') AS provincia,
    COUNT(*) AS numero_biglietti,
    SUM(persone) AS persone_coperte
FROM public.biglietti
GROUP BY EXTRACT(YEAR FROM data_acquisto), fascia_eta_titolare, provincia
ORDER BY edizione, numero_biglietti DESC;

-- 4. Tasso di Show-Up (Biglietti Venduti vs Biglietti Entrati ai Tornelli)
CREATE OR REPLACE VIEW public.vw_kpi_showup_edizione AS
WITH biglietti_anno AS (
    SELECT
        EXTRACT(YEAR FROM data_acquisto)::INTEGER AS edizione,
        id_biglietto
    FROM public.biglietti
),
ingressi_validi AS (
    SELECT DISTINCT
        EXTRACT(YEAR FROM data)::INTEGER AS edizione,
        ticket_id
    FROM public.passaggi_tornelli
    WHERE esito = 1
)
SELECT
    b.edizione,
    COUNT(b.id_biglietto) AS biglietti_emessi,
    COUNT(i.ticket_id) AS biglietti_entrati,
    COUNT(b.id_biglietto) - COUNT(i.ticket_id) AS biglietti_noshow,
    ROUND(100.0 * COUNT(i.ticket_id) / NULLIF(COUNT(b.id_biglietto), 0), 2) AS tasso_showup_pct
FROM biglietti_anno b
LEFT JOIN ingressi_validi i
    ON b.edizione = i.edizione AND b.id_biglietto = i.ticket_id
GROUP BY b.edizione
ORDER BY b.edizione;

-- 5. Affluenza Oraria e Giornaliera per Varco (Tornelli + Sicurezza)
CREATE OR REPLACE VIEW public.vw_kpi_tornelli_flussi AS
SELECT
    EXTRACT(YEAR FROM t.data)::INTEGER AS edizione,
    t.data,
    EXTRACT(HOUR FROM t.ora)::INTEGER AS fascia_oraria,
    t.gate_id,
    v.descrizione AS nome_varco,
    COUNT(*) FILTER (WHERE t.esito = 1) AS ingressi_validi,
    COUNT(*) FILTER (WHERE t.esito = 0) AS accessi_respinti,
    COUNT(*) FILTER (WHERE t.esito = 0 AND b.id_biglietto IS NULL) AS biglietti_inesistenti_respinti
FROM public.passaggi_tornelli t
LEFT JOIN public.varchi v ON t.gate_id = v.gate_id
LEFT JOIN public.biglietti b ON t.ticket_id = b.id_biglietto
GROUP BY EXTRACT(YEAR FROM t.data), t.data, EXTRACT(HOUR FROM t.ora), t.gate_id, v.descrizione
ORDER BY t.data, fascia_oraria, t.gate_id;

-- 6. KPI Commerciale B2B, Incassi e Rinnovi per Edizione
CREATE OR REPLACE VIEW public.vw_kpi_commerciale_edizione AS
SELECT
    edizione,
    COUNT(*) AS numero_contratti,
    ROUND(SUM(imponibile_listino_eur), 2) AS valore_listino_eur,
    ROUND(SUM(imponibile_eur), 2) AS fatturato_netto_eur,
    ROUND(AVG(sconto_pct), 2) AS sconto_medio_pct,
    ROUND(AVG(imponibile_eur), 2) AS valore_medio_contratto_eur,
    COUNT(*) FILTER (WHERE rinnovo = TRUE) AS contratti_rinnovati,
    ROUND(100.0 * COUNT(*) FILTER (WHERE rinnovo = TRUE) / NULLIF(COUNT(*), 0), 2) AS tasso_rinnovo_pct,
    COUNT(*) FILTER (WHERE acconto_pagato_il IS NULL) AS acconti_non_pagati,
    COUNT(*) FILTER (WHERE saldo_pagato_il IS NULL) AS saldi_non_pagati,
    COUNT(*) FILTER (WHERE saldo_pagato_il > saldo_scadenza) AS saldi_pagati_in_ritardo
FROM public.contratti
GROUP BY edizione
ORDER BY edizione;

-- 7. Occupazione Padiglioni (mq Venduti vs mq Disponibili per Edizione)
CREATE OR REPLACE VIEW public.vw_kpi_occupazione_padiglioni AS
WITH capacita_padiglione AS (
    SELECT
        p.padiglione,
        p.nome_padiglione,
        e.edizione,
        SUM(p.mq) AS mq_disponibili,
        COUNT(p.codice_stand) AS stand_totali
    FROM public.planimetria p
    CROSS JOIN (SELECT DISTINCT edizione FROM public.contratti) e
    WHERE p.attivo_dal <= e.edizione
    GROUP BY p.padiglione, p.nome_padiglione, e.edizione
),
occupazione_reale AS (
    SELECT
        p.padiglione,
        c.edizione,
        SUM(p.mq) AS mq_venduti,
        COUNT(DISTINCT c.codice_stand) AS stand_venduti,
        ROUND(SUM(c.imponibile_eur), 2) AS ricavo_padiglione_eur
    FROM public.contratti c
    JOIN public.planimetria p ON c.codice_stand = p.codice_stand
    GROUP BY p.padiglione, c.edizione
)
SELECT
    cap.edizione,
    cap.padiglione,
    cap.nome_padiglione,
    cap.stand_totali,
    COALESCE(occ.stand_venduti, 0) AS stand_venduti,
    cap.mq_disponibili,
    COALESCE(occ.mq_venduti, 0) AS mq_venduti,
    ROUND(100.0 * COALESCE(occ.mq_venduti, 0) / NULLIF(cap.mq_disponibili, 0), 2) AS tasso_occupazione_mq_pct,
    COALESCE(occ.ricavo_padiglione_eur, 0) AS ricavo_padiglione_eur
FROM capacita_padiglione cap
LEFT JOIN occupazione_reale occ
    ON cap.padiglione = occ.padiglione AND cap.edizione = occ.edizione
ORDER BY cap.edizione, cap.padiglione;

-- 8. Scomposizione Ricavi B2B per Voce di Listino (Spazi, Maggiorazioni, Sponsor, Extra)
CREATE OR REPLACE VIEW public.vw_kpi_ricavi_voci_listino AS
SELECT
    c.edizione,
    CASE
        WHEN r.codice LIKE 'SPAZIO-%' THEN 'Spazio Espositivo'
        WHEN r.codice LIKE 'MAGG%' THEN 'Maggiorazione Posizione'
        WHEN r.codice LIKE 'SP-%' THEN 'Sponsorizzazioni'
        WHEN r.codice LIKE 'EX-%' THEN 'Servizi Extra'
        ELSE 'Altro'
    END AS categoria_voce,
    r.codice,
    SUM(r.quantita) AS quantita_totale,
    ROUND(SUM(r.importo_eur), 2) AS importo_totale_eur
FROM public.righe_contratto r
JOIN public.contratti c ON r.id_contratto = c.id_contratto
GROUP BY c.edizione, categoria_voce, r.codice
ORDER BY c.edizione, importo_totale_eur DESC;

-- 9. Performance Espositori 2025: Spesa Contratto vs Traffico Stand & ROI Lead
CREATE OR REPLACE VIEW public.vw_kpi_performance_espositori_2025 AS
WITH visite_per_stand AS (
    SELECT
        codice_stand,
        SUM(scansioni) AS totale_scansioni
    FROM public.visite_stand
    GROUP BY codice_stand
),
lead_per_espositore AS (
    SELECT
        id_espositore,
        COUNT(*) AS totale_lead,
        COUNT(*) FILTER (WHERE consenso_marketing = 'SI') AS lead_con_consenso
    FROM public.contatti_stand
    GROUP BY id_espositore
)
SELECT
    e.id_espositore,
    e.ragione_sociale,
    e.settore,
    c.codice_stand,
    p.padiglione,
    p.mq,
    c.imponibile_eur AS spesa_contratto_2025_eur,
    COALESCE(v.totale_scansioni, 0) AS totale_scansioni,
    ROUND(COALESCE(v.totale_scansioni, 0)::NUMERIC / NULLIF(p.mq, 0), 2) AS scansioni_per_mq,
    COALESCE(l.totale_lead, 0) AS totale_lead,
    COALESCE(l.lead_con_consenso, 0) AS lead_con_consenso,
    ROUND(100.0 * COALESCE(l.totale_lead, 0) / NULLIF(v.totale_scansioni, 0), 2) AS conversion_rate_lead_pct,
    ROUND(c.imponibile_eur / NULLIF(l.totale_lead, 0), 2) AS costo_per_lead_eur
FROM public.contratti c
JOIN public.espositori e ON c.id_espositore = e.id_espositore
JOIN public.planimetria p ON c.codice_stand = p.codice_stand
LEFT JOIN visite_per_stand v ON c.codice_stand = v.codice_stand
LEFT JOIN lead_per_espositore l ON e.id_espositore = l.id_espositore
WHERE c.edizione = 2025
ORDER BY c.imponibile_eur DESC;

-- 10. Distribuzione Interessi dei Lead Raccolti agli Stand (2025)
CREATE OR REPLACE VIEW public.vw_kpi_lead_interessi_2025 AS
SELECT
    interesse,
    fascia_eta,
    COUNT(*) AS numero_contatti,
    COUNT(*) FILTER (WHERE consenso_marketing = 'SI') AS con_consenso_marketing
FROM public.contatti_stand
GROUP BY interesse, fascia_eta
ORDER BY numero_contatti DESC;