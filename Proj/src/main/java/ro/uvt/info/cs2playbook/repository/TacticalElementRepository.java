package ro.uvt.info.cs2playbook.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ro.uvt.info.cs2playbook.model.TacticalElement;
import ro.uvt.info.cs2playbook.model.TacticalGroup;

import java.util.Optional;

public interface TacticalElementRepository extends JpaRepository<TacticalElement, Long> {

    @Query("SELECT g FROM TacticalGroup g JOIN g.children c WHERE c.id = :childId")
    Optional<TacticalGroup> findParentByChildId(@Param("childId") Long childId);
}