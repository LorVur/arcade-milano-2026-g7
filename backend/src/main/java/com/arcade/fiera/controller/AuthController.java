// AuthController.java
package com.arcade.fiera.controller;

import com.arcade.fiera.config.JwtService;
import com.arcade.fiera.dto.AuthDtos.*;
import com.arcade.fiera.entity.AppUser;
import com.arcade.fiera.repository.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AppUserRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(AppUserRepository userRepo, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest req) {
        AppUser user = userRepo.findByUsernameAndAttivoTrue(req.username().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenziali non valide."));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenziali non valide.");
        }

        String token = jwtService.generateToken(user);
        return new LoginResponse(
                token,
                user.getUsername(),
                user.getRuolo(),
                user.getIdEspositore(),
                user.getCodiceStandAttivo(),
                user.getNomeVisualizzato()
        );
    }
}