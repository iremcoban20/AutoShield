package controller;

import model.VehicleLog;
import service.VehicleLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // React arayüzümüzün tarayıcıda engellenmeden bağlanabilmesi için (CORS izni)
public class VehicleLogController {

    private final VehicleLogService vehicleLogService;

    // Araçların HTTP POST isteğiyle sisteme log göndermesini sağlayan API ucu
    @PostMapping("/send")
    public ResponseEntity<VehicleLog> logAl(@RequestBody Map<String, String> request) {
        String token = request.get("vehicleToken");
        String type = request.get("logType");
        String content = request.get("logContent");
        String ip = request.get("ipAddress");

        VehicleLog kaydedilenLog = vehicleLogService.processAndSaveLog(token, type, content, ip);
        return ResponseEntity.ok(kaydedilenLog);
    }

    // İleride React ekranında tüm log geçmişini listelemek için kullanacağımız API ucu
    @GetMapping
    public ResponseEntity<List<VehicleLog>> tumLoglariGetir() {
        return ResponseEntity.ok(vehicleLogService.getAllLogs());
    }
}