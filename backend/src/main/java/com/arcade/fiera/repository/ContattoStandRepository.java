// ContattoStandRepository.java
package com.arcade.fiera.repository;

import com.arcade.fiera.entity.ContattoStand;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ContattoStandRepository extends JpaRepository<ContattoStand, String> {
    List<ContattoStand> findByIdEspositoreOrderByTimestampDesc(String idEspositore);
    long countByIdEspositore(String idEspositore);
}