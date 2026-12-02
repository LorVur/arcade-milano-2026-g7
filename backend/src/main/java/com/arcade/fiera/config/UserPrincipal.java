// UserPrincipal.java
package com.arcade.fiera.config;

public record UserPrincipal(
        String username,
        String ruolo,
        String idEspositore,
        String codiceStand,
        String nomeVisualizzato
) {
    public boolean isEspositore() {
        return "ESPOSITORE".equalsIgnoreCase(ruolo);
    }
}