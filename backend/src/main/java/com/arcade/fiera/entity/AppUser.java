// AppUser.java
package com.arcade.fiera.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "app_users", schema = "public")
public class AppUser {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(nullable = false)
    private String ruolo; // DIREZIONE, STAFF, ESPOSITORE

    @Column(name = "id_espositore")
    private String idEspositore;

    @Column(name = "codice_stand_attivo")
    private String codiceStandAttivo;

    @Column(name = "nome_visualizzato", nullable = false)
    private String nomeVisualizzato;

    @Column(nullable = false)
    private Boolean attivo = true;

    public Integer getId() { return id; }
    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
    public String getRuolo() { return ruolo; }
    public String getIdEspositore() { return idEspositore; }
    public String getCodiceStandAttivo() { return codiceStandAttivo; }
    public String getNomeVisualizzato() { return nomeVisualizzato; }
    public Boolean getAttivo() { return attivo; }
}