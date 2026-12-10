// ScanService.java
package com.arcade.fiera.service;

import com.arcade.fiera.config.UserPrincipal;
import com.arcade.fiera.dto.ScanDtos.*;
import com.arcade.fiera.entity.AnomalyLog;
import com.arcade.fiera.entity.Biglietto;
import com.arcade.fiera.entity.ContattoStand;
import com.arcade.fiera.repository.AnomalyLogRepository;
import com.arcade.fiera.repository.BigliettoRepository;
import com.arcade.fiera.repository.ContattoStandRepository;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
public class ScanService {
    private final BigliettoRepository bigliettoRepo;
    private final ContattoStandRepository contattoRepo;
    private final AnomalyLogRepository anomalyRepo;
    private final JdbcTemplate jdbcTemplate;

    public ScanService(BigliettoRepository bigliettoRepo,
                       ContattoStandRepository contattoRepo,
                       AnomalyLogRepository anomalyRepo,
                       JdbcTemplate jdbcTemplate) {
        this.bigliettoRepo = bigliettoRepo;
        this.contattoRepo = contattoRepo;
        this.anomalyRepo = anomalyRepo;
        this.jdbcTemplate = jdbcTemplate;
    }

    private static final java.util.Set<String> FASCE_MINORI = java.util.Set.of(
            "0-7", "8-13", "14-17", "0-17", "<18"
    );

    private boolean isMinore(Biglietto b) {
        String fascia = b.getFasciaEtaTitolare() != null
                ? b.getFasciaEtaTitolare().trim().toLowerCase()
                : "";
        String tipo = b.getTipoBiglietto() != null
                ? b.getTipoBiglietto().trim().toLowerCase()
                : "";

        boolean fasciaMinore = FASCE_MINORI.contains(fascia);
        boolean tipoMinore = tipo.equals("ridotto")
                || tipo.startsWith("giornaliero ridotto")
                || tipo.equals("gratuito under 8");

        return fasciaMinore || tipoMinore;
    }

    private String resolveStand(UserPrincipal user, String overrideStand) {
        if (user.isEspositore()) {
            if (user.codiceStand() == null) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nessuno stand associato all'account espositore.");
            }
            return user.codiceStand();
        }
        return (overrideStand != null && !overrideStand.isBlank()) ? overrideStand : "P1-A01";
    }

    private String resolveEspositoreByStand(UserPrincipal user, String codiceStand) {
        if (user.isEspositore()) {
            return user.idEspositore();
        }
        return jdbcTemplate.query(
                "SELECT id_espositore FROM public.contratti WHERE codice_stand = ? AND id_espositore IS NOT NULL ORDER BY edizione DESC LIMIT 1",
                rs -> rs.next() ? rs.getString("id_espositore") : "ESP001",
                codiceStand
        );
    }

    @Transactional
    public ValidateQrResponse validateAndCountVisit(String rawTicketId, String overrideStand, UserPrincipal user) {
        String ticketId = rawTicketId != null ? rawTicketId.trim().toUpperCase() : "";
        String stand = resolveStand(user, overrideStand);
        String idEspositore = resolveEspositoreByStand(user, stand);

        Biglietto biglietto = bigliettoRepo.findById(ticketId).orElse(null);
        if (biglietto == null) {
            anomalyRepo.save(new AnomalyLog(
                    "SCANNER_STAND",
                    "BIGLIETTO_INESISTENTE",
                    "Tentativo di scansione allo stand " + stand + " di un codice biglietto non presente in anagrafica.",
                    ticketId,
                    "SCARTATO_E_LOGGATO"
            ));
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Biglietto non trovato: " + ticketId + " (anomalia registrata).");
        }

        // Registra sempre il passaggio anonimo aggregato in visite_stand
        incrementaVisitaAnonimaStand(stand);

        // TUTELA MINORI: se minore, maschera come "Ridotto" e blocca la raccolta lead
        if (isMinore(biglietto)) {
            return new ValidateQrResponse(
                    true,
                    true,
                    biglietto.getIdBiglietto(),
                    "Ridotto",
                    null,
                    null,
                    stand,
                    idEspositore,
                    "Visita anonima conteggiata. Titolare categoria 'Ridotto' (minore): registrazione contatto nominativo BLOCCATA per tutela privacy."
            );
        }

        return new ValidateQrResponse(
                true,
                false,
                biglietto.getIdBiglietto(),
                biglietto.getTipoBiglietto(),
                biglietto.getFasciaEtaTitolare(),
                biglietto.getProvincia(),
                stand,
                idEspositore,
                "Biglietto adulto validato e visita registrata. Puoi salvare il contatto commerciale."
        );
    }

    @Transactional
    public ContattoStand registerLead(RegisterLeadRequest req, UserPrincipal user) {
        String ticketId = req.ticketId().trim().toUpperCase();
        Biglietto biglietto = bigliettoRepo.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Biglietto non valido."));

        // Doppio controllo lato server: impedisce qualsiasi salvataggio nominativo di minori
        if (isMinore(biglietto)) {
            anomalyRepo.save(new AnomalyLog(
                    "SCANNER_STAND",
                    "TENTATIVO_LEAD_MINORE",
                    "Tentativo di salvataggio contatto nominativo per biglietto Ridotto/minore.",
                    ticketId,
                    "BLOCCATO_TUTELA_MINORI"
            ));
            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "Operazione negata: i biglietti di categoria 'Ridotto' (minori) non possono essere salvati nei contatti commerciali."
            );
        }

        String stand = resolveStand(user, req.overrideCodiceStand());
        String idEspositore = resolveEspositoreByStand(user, stand);

        ContattoStand contatto = new ContattoStand();
        contatto.setIdContatto("L26" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        contatto.setCodiceStand(stand);
        contatto.setIdEspositore(idEspositore);
        contatto.setTimestamp(LocalDateTime.now());
        contatto.setEmail(req.email().trim().toLowerCase());
        contatto.setFasciaEta(biglietto.getFasciaEtaTitolare());
        contatto.setProvincia(biglietto.getProvincia());
        contatto.setConsensoMarketing(Boolean.TRUE.equals(req.consensoMarketing()) ? "SI" : "NO");
        contatto.setInteresse(req.interesse());

        return contattoRepo.save(contatto);
    }

    private void incrementaVisitaAnonimaStand(String codiceStand) {
        LocalDate oggi = LocalDate.now();
        LocalTime oraCorrente = LocalTime.now().truncatedTo(ChronoUnit.HOURS);
        int updated = jdbcTemplate.update(
                "UPDATE public.visite_stand SET scansioni = scansioni + 1 WHERE codice_stand = ? AND data = ? AND ora = ?",
                codiceStand, oggi, oraCorrente
        );
        if (updated == 0) {
            jdbcTemplate.update(
                    """
                    INSERT INTO public.visite_stand (codice_stand, data, ora, scansioni, padiglione, zona)
                    SELECT p.codice_stand, ?, ?, 1, p.padiglione, LEFT(p.posizione, 10)
                    FROM public.planimetria p WHERE p.codice_stand = ?
                    """,
                    oggi, oraCorrente, codiceStand
            );
        }
    }
}