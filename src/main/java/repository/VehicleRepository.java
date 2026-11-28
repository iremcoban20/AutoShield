package repository;

import model.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    // Araçların sisteme gönderdiği benzersiz token'a göre aracı bulabilmek için özel sorgu
    Optional<Vehicle> findByVehicleToken(String vehicleToken);
}