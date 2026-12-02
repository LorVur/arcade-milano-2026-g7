// BigliettoRepository.java
package com.arcade.fiera.repository;

import com.arcade.fiera.entity.Biglietto;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BigliettoRepository extends JpaRepository<Biglietto, String> {
}