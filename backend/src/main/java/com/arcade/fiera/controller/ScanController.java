// ScanController.java
package com.arcade.fiera.controller;

import com.arcade.fiera.config.UserPrincipal;
import com.arcade.fiera.dto.ScanDtos.*;
import com.arcade.fiera.entity.ContattoStand;
import com.arcade.fiera.service.ScanService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/scan")
public class ScanController {
    private final ScanService scanService;

    public ScanController(ScanService scanService) {
        this.scanService = scanService;
    }

    @PostMapping("/validate")
    public ValidateQrResponse validateQr(@RequestBody ValidateQrRequest req,
                                         @AuthenticationPrincipal UserPrincipal user) {
        return scanService.validateAndCountVisit(req.ticketId(), req.overrideCodiceStand(), user);
    }

    @PostMapping("/lead")
    public ContattoStand registerLead(@RequestBody RegisterLeadRequest req,
                                      @AuthenticationPrincipal UserPrincipal user) {
        return scanService.registerLead(req, user);
    }
}