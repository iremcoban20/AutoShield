package controller;

import model.SecurityAlarm;
import service.SecurityAlarmService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/alarms")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // React bağlantı izni
public class SecurityAlarmController {

    private final SecurityAlarmService securityAlarmService;

    // React'teki siber güvenlik dashboard'una sadece AKTİF (çözülmemiş) alarmları basar
    @GetMapping("/active")
    public ResponseEntity<List<SecurityAlarm>> aktifAlarmlariGetir() {
        return ResponseEntity.ok(securityAlarmService.getActiveAlarmlar());
    }

    // Analist arayüzden "Saldırıyı Çözdüm / Engelledim" butonuna bastığında tetiklenecek uç nokta
    @PutMapping("/{id}/resolve")
    public ResponseEntity<SecurityAlarm> alarmiCoz(@PathVariable Long id) {
        SecurityAlarm cozuldenAlarm = securityAlarmService.alarmiCoz(id);
        return ResponseEntity.ok(cozuldenAlarm);
    }
}