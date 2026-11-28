package repository;

import model.VehicleLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface VehicleLogRepository extends JpaRepository<VehicleLog, Long> {
    // Belirli bir araca ait tüm logları kronolojik olarak listelemek için
    List<VehicleLog> findByVehicleIdOrderByIdDesc(Long vehicleId);
}