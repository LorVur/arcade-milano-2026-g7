// ScanDtos.java
package com.arcade.fiera.dto;

public class ScanDtos {
    public record ValidateQrRequest(
            String ticketId,
            String overrideCodiceStand // Usato solo se STAFF/DIREZIONE simula uno stand
    ) {}

    public record ValidateQrResponse(
            boolean valid,
            boolean minorBlocked,
            String ticketId,
            String displayCategoria, // "Ridotto" per minori, tipo_biglietto per adulti
            String fasciaEta,        // Popolato solo per adulti; mascherato per minori
            String provincia,
            String codiceStand,
            String idEspositore,
            String message
    ) {}

    public record RegisterLeadRequest(
            String ticketId,
            String email,
            String interesse,
            boolean consensoMarketing,
            String overrideCodiceStand
    ) {}
}