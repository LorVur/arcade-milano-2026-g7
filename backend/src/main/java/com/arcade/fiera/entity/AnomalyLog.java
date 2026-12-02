// AnomalyLog.java
package com.arcade.fiera.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "anomaly_logs", schema = "public")
public class AnomalyLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String sorgente;

    @Column(name = "tipo_anomalia")
    private String tipoAnomalia;

    private String descrizione;

    @Column(name = "valore_rilevato")
    private String valoreRilevato;

    @Column(name = "azione_intrapresa")
    private String azioneIntrapresa;

    @Column(name = "rilevato_at")
    private LocalDateTime rilevatoAt = LocalDateTime.now();

    public AnomalyLog() {}

    public AnomalyLog(String sorgente, String tipoAnomalia, String descrizione, String valoreRilevato, String azioneIntrapresa) {
        this.sorgente = sorgente;
        this.tipoAnomalia = tipoAnomalia;
        this.descrizione = descrizione;
        this.valoreRilevato = valoreRilevato;
        this.azioneIntrapresa = azioneIntrapresa;
    }

    public Integer getId() { return id; }
    public String getSorgente() { return sorgente; }
    public String getTipoAnomalia() { return tipoAnomalia; }
    public String getDescrizione() { return descrizione; }
    public String getValoreRilevato() { return valoreRilevato; }
    public String getAzioneIntrapresa() { return azioneIntrapresa; }
    public LocalDateTime getRilevatoAt() { return rilevatoAt; }
}