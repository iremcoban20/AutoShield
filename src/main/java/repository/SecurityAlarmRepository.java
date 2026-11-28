package repository;

import model.SecurityAlarm;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SecurityAlarmRepository extends JpaRepository<SecurityAlarm, Long> {
    // Çözülmemiş (aktif) alarmları siber analistin ekranına basmak için filtreleme
    List<SecurityAlarm> findByIsResolvedFalseOrderByIdDesc();
}