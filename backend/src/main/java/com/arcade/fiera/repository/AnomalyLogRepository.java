// AnomalyLogRepository.java
package com.arcade.fiera.repository;

import com.arcade.fiera.entity.AnomalyLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AnomalyLogRepository extends JpaRepository<AnomalyLog, Integer> {
    List<AnomalyLog> findTop20ByOrderByRilevatoAtDesc();
}