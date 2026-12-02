// ContattoStand.java
package com.arcade.fiera.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "contatti_stand", schema = "public")
public class ContattoStand {
    @Id
    @Column(name = "id_contatto")
    private String idContatto;

    @Column(name = "codice_stand", nullable = false)
    private String codiceStand;

    @Column(name = "id_espositore", nullable = false)
    private String idEspositore;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @Column(nullable = false)
    private String email;

    @Column(name = "fascia_eta")
    private String fasciaEta;

    private String provincia;

    @Column(name = "consenso_marketing")
    private String consensoMarketing;

    private String interesse;

    public String getIdContatto() { return idContatto; }
    public void setIdContatto(String idContatto) { this.idContatto = idContatto; }
    public String getCodiceStand() { return codiceStand; }
    public void setCodiceStand(String codiceStand) { this.codiceStand = codiceStand; }
    public String getIdEspositore() { return idEspositore; }
    public void setIdEspositore(String idEspositore) { this.idEspositore = idEspositore; }
    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getFasciaEta() { return fasciaEta; }
    public void setFasciaEta(String fasciaEta) { this.fasciaEta = fasciaEta; }
    public String getProvincia() { return provincia; }
    public void setProvincia(String provincia) { this.provincia = provincia; }
    public String getConsensoMarketing() { return consensoMarketing; }
    public void setConsensoMarketing(String consensoMarketing) { this.consensoMarketing = consensoMarketing; }
    public String getInteresse() { return interesse; }
    public void setInteresse(String interesse) { this.interesse = interesse; }
}