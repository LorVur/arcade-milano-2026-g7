// Biglietto.java
package com.arcade.fiera.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "biglietti", schema = "public")
public class Biglietto {
    @Id
    @Column(name = "id_biglietto")
    private String idBiglietto;

    @Column(name = "id_ordine")
    private String idOrdine;

    @Column(name = "data_acquisto")
    private LocalDate dataAcquisto;

    private String canale;

    @Column(name = "tipo_biglietto")
    private String tipoBiglietto;

    private Integer persone;
    private BigDecimal prezzo;

    @Column(name = "codice_sconto")
    private String codiceSconto;

    @Column(name = "fascia_eta_titolare")
    private String fasciaEtaTitolare;

    private String provincia;

    public String getIdBiglietto() { return idBiglietto; }
    public String getTipoBiglietto() { return tipoBiglietto; }
    public String getFasciaEtaTitolare() { return fasciaEtaTitolare; }
    public String getProvincia() { return provincia; }
}