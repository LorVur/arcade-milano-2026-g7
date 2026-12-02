// AppUserRepository.java
package com.arcade.fiera.repository;

import com.arcade.fiera.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AppUserRepository extends JpaRepository<AppUser, Integer> {
    Optional<AppUser> findByUsernameAndAttivoTrue(String username);
}