package ro.uvt.info.cs2playbook.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ro.uvt.info.cs2playbook.model.Playbook;

public interface PlaybookRepository extends JpaRepository<Playbook, Long> {
}