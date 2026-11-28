package model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "security_alarms")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SecurityAlarm {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @Column(name = "title", nullable = false)
    private String title; // Örn: "Dos Saldırısı Girişimi", "Yetkisiz CAN Bus Erişimi"

    @Column(name = "severity", nullable = false)
    private String severity; // CRITICAL, HIGH, MEDIUM, LOW

    @Column(name = "description", columnDefinition = "TEXT")
    private String description; // Saldırının detayları ve analiste çözüm önerisi

    @Column(name = "is_resolved")
    private Boolean isResolved = false; // Analist alarmı inceleyip çözdü mü?

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}