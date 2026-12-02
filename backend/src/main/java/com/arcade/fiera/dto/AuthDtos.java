// AuthDtos.java
package com.arcade.fiera.dto;

public class AuthDtos {
    public record LoginRequest(String username, String password) {}
    public record LoginResponse(
            String token,
            String username,
            String ruolo,
            String idEspositore,
            String codiceStand,
            String nomeVisualizzato
    ) {}
}