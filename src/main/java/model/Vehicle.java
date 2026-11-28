package model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "vehicles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "vehicle_token", unique = true, nullable = false)
    private String vehicleToken;

    @Column(name = "plate_number", nullable = false)
    private String plateNumber;

    @Column(name = "model")
    private String model;

    @Column(name = "status")
    private String status = "ACTIVE"; // Varsayılan olarak ACTIVE başlayacak

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}