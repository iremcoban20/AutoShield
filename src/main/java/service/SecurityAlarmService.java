package service;

import model.SecurityAlarm;
import repository.SecurityAlarmRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SecurityAlarmService {

    private final SecurityAlarmRepository securityAlarmRepository;

    // 1. Henüz çözülmemiş, aktif siber saldırı alarmlarını listeler
    public List<SecurityAlarm> getActiveAlarmlar() {
        return securityAlarmRepository.findByIsResolvedFalseOrderByIdDesc();
    }

    // 2. Siber analist saldırıyı inceleyip "Çözüldü" dediğinde durumu günceller
    public SecurityAlarm alarmiCoz(Long alarmId) {
        SecurityAlarm alarm = securityAlarmRepository.findById(alarmId)
                .orElseThrow(() -> new RuntimeException("Alarm bulunamadı!"));

        alarm.setIsResolved(true);
        return securityAlarmRepository.save(alarm);
    }
}