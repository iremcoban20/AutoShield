package service;

import model.SecurityAlarm;
import model.Vehicle;
import model.VehicleLog;
import repository.SecurityAlarmRepository;
import repository.VehicleLogRepository;
import repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VehicleLogService {

    private final VehicleLogRepository vehicleLogRepository;
    private final SecurityAlarmRepository securityAlarmRepository;
    private final VehicleRepository vehicleRepository;

    // 1. Araçtan gelen logu kaydetme ve ANLIK siber analiz yapma fonksiyonu
    public VehicleLog processAndSaveLog(String vehicleToken, String logType, String logContent, String ipAddress) {
        // Token'a ait aracı bulalım, yoksa log kaydetmeyelim
        Vehicle vehicle = vehicleRepository.findByVehicleToken(vehicleToken)
                .orElseThrow(() -> new RuntimeException("Yetkisiz veya geçersiz araç token'ı!"));

        // Log nesnesini oluşturup veri tabanına yazalım
        VehicleLog log = new VehicleLog();
        log.setVehicle(vehicle);
        log.setLogType(logType);
        log.setLogContent(logContent);
        log.setIpAddress(ipAddress);
        VehicleLog savedLog = vehicleLogRepository.save(log);

        // Kural Tabanlı Tehdit Analizi (SIEM Kuralları) tetikleniyor
        checkSecurityRules(vehicle, log);

        return savedLog;
    }

    // 2. Siber Güvenlik Analiz Kuralları (Kural Motoru)
    private void checkSecurityRules(Vehicle vehicle, VehicleLog log) {

        // KURAL 1: CAN Bus üzerinde anormal enjeksiyon saldırısı şüphesi
        if ("CAN_BUS".equals(log.getLogType()) && log.getLogContent().contains("0x00000000")) {
            createAlarm(vehicle, "Kritik CAN Bus Enjeksiyon Şüphesi", "CRITICAL",
                    "Araç can-bus hattında kritik sistemleri (Fren/Motor) taklit etmeye çalışan '0x00000000' kimlikli veri enjeksiyonu tespit edildi!");
        }

        // KURAL 2: Ağ (Network) üzerinden kaba kuvvet veya sızma girişimi
        if ("NETWORK".equals(log.getLogType()) && log.getLogContent().toLowerCase().contains("failed login")) {
            createAlarm(vehicle, "Tehdit Aktörü Port Tarama / Brute Force", "HIGH",
                    "Aracın dış dünyaya açık gateway modülüne arka arkaya başarısız istekler atıldı. Kaynak IP: " + log.getIpAddress());
        }

        // KURAL 3: Kritik batarya veya donanım anomalisi
        if ("BATTERY".equals(log.getLogType()) && log.getLogContent().toLowerCase().contains("overheat")) {
            createAlarm(vehicle, "Donanımsal Sabotaj veya Aşırı Isınma", "MEDIUM",
                    "Batarya yönetim sisteminden (BMS) kritik sıcaklık uyarısı alındı. Fiziksel müdahale veya DoS saldırısı kaynaklı aşırı yüklenme olabilir.");
        }
    }

    // 3. Alarm Oluşturma Yardımcı Fonksiyonu
    private void createAlarm(Vehicle vehicle, String title, String severity, String description) {
        SecurityAlarm alarm = new SecurityAlarm();
        alarm.setVehicle(vehicle);
        alarm.setTitle(title);
        alarm.setSeverity(severity);
        alarm.setDescription(description);
        alarm.setIsResolved(false);
        securityAlarmRepository.save(alarm);
    }

    // 4. Analistin arayüzde görebilmesi için tüm logları listeleme
    public List<VehicleLog> getAllLogs() {
        return vehicleLogRepository.findAll();
    }
}