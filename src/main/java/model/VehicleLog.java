package model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "vehicle_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class VehicleLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Bir log mutlaka bir araca ait olmalı (Many-to-One ilişkisi)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @Column(name = "log_type", nullable = false)
    private String logType; // CAN_BUS, NETWORK, BATTERY, GPS

    @Column(name = "log_content", columnDefinition = "TEXT", nullable = false)
    private String logContent; // JSON formatında ham log içeriği

    @Column(name = "ip_address")
    private String ipAddress; // Bağlantı kuran IP (Siber analiz için kritik)

    @Column(name = "received_at")
    private LocalDateTime receivedAt = LocalDateTime.now();
}