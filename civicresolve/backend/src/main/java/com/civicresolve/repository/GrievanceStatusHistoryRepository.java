package com.civicresolve.repository;

import com.civicresolve.entity.GrievanceStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GrievanceStatusHistoryRepository extends JpaRepository<GrievanceStatusHistory, Long> {
    List<GrievanceStatusHistory> findByGrievanceIdOrderByCreatedAtDesc(Long grievanceId);
}
