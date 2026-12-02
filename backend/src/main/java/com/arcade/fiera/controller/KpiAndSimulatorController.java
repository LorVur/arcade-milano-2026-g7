// KpiAndSimulatorController.java
package com.arcade.fiera.controller;

import com.arcade.fiera.config.UserPrincipal;
import com.arcade.fiera.service.KpiAndSimulatorService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class KpiAndSimulatorController {
    private final KpiAndSimulatorService service;

    public KpiAndSimulatorController(KpiAndSimulatorService service) {
        this.service = service;
    }

    // Accessibile da ESPOSITORE (solo il proprio ID -> 403 sugli altri) o STAFF/DIREZIONE
    @GetMapping("/exhibitors/{idEspositore}/dashboard")
    public Map<String, Object> getExhibitorDashboard(@PathVariable String idEspositore,
                                                     @AuthenticationPrincipal UserPrincipal user) {
        return service.getExhibitorDashboard(idEspositore, user);
    }

    // Accessibile solo da STAFF e DIREZIONE
    @GetMapping("/staff/dashboard")
    @PreAuthorize("hasAnyRole('STAFF', 'DIREZIONE')")
    public Map<String, Object> getStaffDashboard() {
        return service.getStaffLiveDashboard();
    }

    // Simulatore letture dal vivo per la demo
    @PostMapping("/simulator/run")
    @PreAuthorize("hasAnyRole('STAFF', 'DIREZIONE')")
    public Map<String, Object> runSimulator(@RequestParam(defaultValue = "15") int events) {
        return service.runDemoSimulation(events);
    }
}