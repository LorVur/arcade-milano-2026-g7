package com.arcade.fiera.service;

import com.arcade.fiera.config.UserPrincipal;
import com.arcade.fiera.entity.AnomalyLog;
import com.arcade.fiera.repository.AnomalyLogRepository;
import com.arcade.fiera.repository.ContattoStandRepository;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class KpiAndSimulatorService {
    private final JdbcTemplate jdbcTemplate;
    private final ContattoStandRepository contattoRepo;
    private final AnomalyLogRepository anomalyRepo;
    private final Random random = new Random();

    public KpiAndSimulatorService(JdbcTemplate jdbcTemplate,
                                  ContattoStandRepository contattoRepo,
                                  AnomalyLogRepository anomalyRepo) {
        this.jdbcTemplate = jdbcTemplate;
        this.contattoRepo = contattoRepo;
        this.anomalyRepo = anomalyRepo;
    }

    // 1. PORTALE ESPOSITORE: Row-Level Security applicativa (blocco 403 + log audit su anomaly_logs)
    public Map<String, Object> getExhibitorDashboard(String requestedIdEspositore, UserPrincipal user) {
        if (user.isEspositore() && !Objects.equals(user.idEspositore(), requestedIdEspositore)) {
            String codiceStand = user.codiceStand() != null ? user.codiceStand() : "N/D";
            anomalyRepo.save(new AnomalyLog(
                    "PORTALE_ESPOSITORE",
                    "ACCESSO_NON_AUTORIZZATO_403",
                    "Tentativo di lettura KPI dell'espositore " + requestedIdEspositore
                            + " da parte dello stand " + codiceStand
                            + " (espositore " + user.idEspositore() + ").",
                    codiceStand,
                    "BLOCCATO_403"
            ));

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Accesso negato (403): un espositore può consultare esclusivamente i propri dati."
            );
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("idEspositore", requestedIdEspositore);

        // Legge dalla vista KPI condivisa (Single Source of Truth con Power BI)
        var kpiStorico = jdbcTemplate.queryForList(
                "SELECT * FROM public.vw_kpi_performance_espositori_2025 WHERE id_espositore = ?",
                requestedIdEspositore
        );
        result.put("kpiStorico2025", kpiStorico.isEmpty() ? Map.of() : kpiStorico.get(0));

        // Dati live raccolti in fiera (visite + contatti)
        Integer visiteLive = jdbcTemplate.queryForObject(
                """
                SELECT COALESCE(SUM(v.scansioni), 0)
                FROM public.visite_stand v
                JOIN public.contratti c ON c.codice_stand = v.codice_stand
                WHERE c.id_espositore = ?
                """,
                Integer.class,
                requestedIdEspositore
        );
        long contattiTotali = contattoRepo.countByIdEspositore(requestedIdEspositore);

        result.put("visiteTotali", visiteLive != null ? visiteLive : 0);
        result.put("contattiTotali", contattiTotali);
        result.put("ultimiContatti", contattoRepo.findByIdEspositoreOrderByTimestampDesc(requestedIdEspositore));

        // Media aggregata anonima della fiera (colonne reali V3: totale_lead, totale_scansioni)
        Map<String, Object> mediaFiera = jdbcTemplate.queryForMap(
                """
                SELECT ROUND(AVG(totale_lead), 1) AS media_contatti_fiera,
                       ROUND(AVG(totale_scansioni), 1) AS media_visite_fiera
                FROM public.vw_kpi_performance_espositori_2025
                """
        );
        result.put("benchmarkAggregatoFiera", mediaFiera);

        return result;
    }

    // 2. CRUSCOTTO STAFF: Legge le viste KPI ufficiali + traffico live odierno
    public Map<String, Object> getStaffLiveDashboard() {
        Map<String, Object> dashboard = new LinkedHashMap<>();
        dashboard.put("biglietteriaEdizioni", jdbcTemplate.queryForList("SELECT * FROM public.vw_kpi_biglietteria_edizione ORDER BY edizione"));
        dashboard.put("commercialeEdizioni", jdbcTemplate.queryForList("SELECT * FROM public.vw_kpi_commerciale_edizione ORDER BY edizione"));
        dashboard.put("occupazionePadiglioni", jdbcTemplate.queryForList("SELECT * FROM public.vw_kpi_occupazione_padiglioni ORDER BY edizione, padiglione"));

        // Presenze live simulate/registrate oggi per padiglione (estratto da gate_id es. 'P1-Nord' -> 'P1')
        var livePadiglioni = jdbcTemplate.queryForList(
                """
                SELECT SPLIT_PART(p.gate_id, '-', 1) AS padiglione,
                       COUNT(*) AS ingressi_live,
                       0 AS uscite_live,
                       COUNT(*) AS presenti_stimati
                FROM public.passaggi_tornelli p
                WHERE p.data = CURRENT_DATE AND p.esito = 1
                GROUP BY SPLIT_PART(p.gate_id, '-', 1)
                ORDER BY padiglione
                """
        );
        dashboard.put("presenzeLiveOggi", livePadiglioni);
        dashboard.put("ultimeAnomalie", anomalyRepo.findTop20ByOrderByRilevatoAtDesc());
        return dashboard;
    }

    // 3. SIMULATORE DEMO: Genera passaggi tornelli, visite stand e intercetta anomalie
    @Transactional
    public Map<String, Object> runDemoSimulation(int eventiCount) {
        List<String> varchi = jdbcTemplate.queryForList("SELECT gate_id FROM public.varchi", String.class);
        List<String> stands = List.of("P1-A01", "P1-A02");
        List<String> sampleTickets = jdbcTemplate.queryForList("SELECT id_biglietto FROM public.biglietti LIMIT 50", String.class);

        int tornelliCreati = 0;
        int visiteStandCreate = 0;
        int anomalieIntercettate = 0;
        LocalDate oggi = LocalDate.now();
        LocalTime oraCorrente = LocalTime.now().truncatedTo(ChronoUnit.HOURS);

        for (int i = 0; i < eventiCount; i++) {
            String varco = varchi.get(random.nextInt(varchi.size()));

            // Ogni ~5 eventi simula un'anomalia reale per la dimostrazione
            if (i % 5 == 4) {
                String fakeTicket = "T99_ERR_" + random.nextInt(999);
                anomalyRepo.save(new AnomalyLog(
                        "SIMULATORE_TORNELLI",
                        "BIGLIETTO_NON_EMESSO",
                        "Lettura al varco " + varco + " di un codice biglietto inesistente.",
                        fakeTicket,
                        "BLOCCATO_IN_QUARANTENA"
                ));
                anomalieIntercettate++;
                continue;
            }

            String ticket = sampleTickets.get(random.nextInt(sampleTickets.size()));
            LocalTime oraTornello = LocalTime.now().truncatedTo(ChronoUnit.SECONDS).plusNanos(i * 1_000_000L);

            jdbcTemplate.update(
                    """
                    INSERT INTO public.passaggi_tornelli (data, ora, ticket_id, gate_id, esito)
                    VALUES (?, ?, ?, ?, 1)
                    ON CONFLICT (data, ora, ticket_id, gate_id) DO NOTHING
                    """,
                    oggi, oraTornello, ticket, varco
            );
            tornelliCreati++;

            String stand = stands.get(random.nextInt(stands.size()));
            int updated = jdbcTemplate.update(
                    "UPDATE public.visite_stand SET scansioni = scansioni + 1 WHERE codice_stand = ? AND data = ? AND ora = ?",
                    stand, oggi, oraCorrente
            );
            if (updated == 0) {
                jdbcTemplate.update(
                        """
                        INSERT INTO public.visite_stand (codice_stand, data, ora, scansioni, padiglione, zona)
                        SELECT p.codice_stand, ?, ?, 1, p.padiglione, LEFT(p.posizione, 10)
                        FROM public.planimetria p WHERE p.codice_stand = ?
                        """,
                        oggi, oraCorrente, stand
                );
            }
            visiteStandCreate++;
        }

        return Map.of(
                "status", "OK",
                "passaggiTornelliGenerati", tornelliCreati,
                "visiteStandGenerate", visiteStandCreate,
                "anomalieIntercettateELoggate", anomalieIntercettate
        );
    }
}