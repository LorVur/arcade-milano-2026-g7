-- ============================================================================
-- PROCEDURA DI BONIFICA RECORD DI TEST CON CONTEGGI PRIMA E DOPO
-- Rimuove esclusivamente i dati operativi generati nella sessione di collaudo
-- (data odierna / simulatore), preservando integralmente i dati storici 2025.
-- ============================================================================

-- 1. CONTEGGI PRIMA DELLA PULIZIA
SELECT '1_PRIMA' AS fase, 'passaggi_tornelli' AS tabella,
       COUNT(*) AS totale_tabella,
       COUNT(*) FILTER (WHERE data = CURRENT_DATE) AS record_test
FROM public.passaggi_tornelli
UNION ALL
SELECT '1_PRIMA', 'visite_stand',
       COUNT(*),
       COUNT(*) FILTER (WHERE data = CURRENT_DATE)
FROM public.visite_stand
UNION ALL
SELECT '1_PRIMA', 'contatti_stand',
       COUNT(*),
       COUNT(*) FILTER (WHERE timestamp::date = CURRENT_DATE OR email ILIKE '%test%')
FROM public.contatti_stand
UNION ALL
SELECT '1_PRIMA', 'anomaly_logs',
       COUNT(*),
       COUNT(*) FILTER (WHERE sorgente = 'SIMULATORE_TORNELLI' OR rilevato_at::date = CURRENT_DATE)
FROM public.anomaly_logs
ORDER BY tabella;

-- 2. RIMOZIONE RECORD DI TEST
BEGIN;

DELETE FROM public.contatti_stand
WHERE timestamp::date = CURRENT_DATE
   OR email ILIKE '%test%';

DELETE FROM public.visite_stand
WHERE data = CURRENT_DATE;

DELETE FROM public.passaggi_tornelli
WHERE data = CURRENT_DATE;

DELETE FROM public.anomaly_logs
WHERE sorgente = 'SIMULATORE_TORNELLI'
   OR rilevato_at::date = CURRENT_DATE;

COMMIT;

-- 3. CONTEGGI DOPO LA PULIZIA
SELECT '2_DOPO' AS fase, 'passaggi_tornelli' AS tabella,
       COUNT(*) AS totale_tabella,
       COUNT(*) FILTER (WHERE data = CURRENT_DATE) AS record_test
FROM public.passaggi_tornelli
UNION ALL
SELECT '2_DOPO', 'visite_stand',
       COUNT(*),
       COUNT(*) FILTER (WHERE data = CURRENT_DATE)
FROM public.visite_stand
UNION ALL
SELECT '2_DOPO', 'contatti_stand',
       COUNT(*),
       COUNT(*) FILTER (WHERE timestamp::date = CURRENT_DATE OR email ILIKE '%test%')
FROM public.contatti_stand
UNION ALL
SELECT '2_DOPO', 'anomaly_logs',
       COUNT(*),
       COUNT(*) FILTER (WHERE sorgente = 'SIMULATORE_TORNELLI' OR rilevato_at::date = CURRENT_DATE)
FROM public.anomaly_logs
ORDER BY tabella;