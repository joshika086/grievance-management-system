package com.civicresolve.repository;

import com.civicresolve.entity.Grievance;
import com.civicresolve.entity.GrievanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface GrievanceRepository extends JpaRepository<Grievance, Long> {

    List<Grievance> findByCitizenIdOrderByCreatedAtDesc(Long citizenId);

    List<Grievance> findTop5ByCitizenIdOrderByCreatedAtDesc(Long citizenId);

    Optional<Grievance> findByGrievanceCodeIgnoreCase(String grievanceCode);

    long countByCitizenId(Long citizenId);

    long countByCitizenIdAndStatusIn(Long citizenId, List<GrievanceStatus> statuses);

    long countByCitizenIdAndStatus(Long citizenId, GrievanceStatus status);

    long countByStatusIn(List<GrievanceStatus> statuses);

    long countByStatus(GrievanceStatus status);

    List<Grievance> findTop10ByOrderByCreatedAtDesc();

    List<Grievance> findAllByOrderByCreatedAtDesc();

    @Query("""
            SELECT g FROM Grievance g
            JOIN g.citizen c
            WHERE (:status IS NULL OR g.status = :status)
              AND (
                :search IS NULL OR :search = ''
                OR LOWER(g.grievanceCode) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(g.title) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(COALESCE(g.category, '')) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(COALESCE(g.aiCategory, '')) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(c.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(c.email) LIKE LOWER(CONCAT('%', :search, '%'))
              )
            ORDER BY g.createdAt DESC
            """)
    List<Grievance> searchGrievances(
            @Param("search") String search,
            @Param("status") GrievanceStatus status
    );
}
