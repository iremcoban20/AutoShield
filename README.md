# AutoShield — Bağlantılı Araçlar İçin Gerçek Zamanlı Siber Güvenlik (SOC) ve Anomali Tespit Otomasyonu

**AutoShield**, bağlantılı araçların **CAN-Bus** ve telemetri verilerini gerçek zamanlı olarak izleyen, olası siber tehditleri ve sistem anomalilerini tespit eden **B2B SaaS** tabanlı bir Güvenlik Operasyon Merkezi (SOC) ve erken uyarı otomasyon sistemidir.

---


## Uygulama İçi Görseller 
* ![Ekran Görüntüsü 1](screenshots/autoshield11.png)

* ![Ekran Görüntüsü 2](screenshots/autoshield22.png)

* ![Ekran Görüntüsü 3](screenshots/autoshield33.png)

* ![Ekran Görüntüsü 3](screenshots/autoshield44.png)
## Öne Çıkan Özellikler

* **Gerçek Zamanlı CAN-Bus ve Telemetri İzleme:** Araçlardan gelen log ve telemetri akışlarını takip ederek olağan dışı durumları tespit eder.
* **Otomatik Alarm ve Tehdit Algılama:** Kural ve anomali odaklı yapısıyla şüpheli hareketlerde güvenlik alarmları üretir.
* **Katmanlı SOC Operasyonu (Tier 1 & Tier 3):** Olay triyajından kritik tehdit müdahalesine kadar analist seviyelerine göre yapılandırılmış yönetim akışı sunar.
* **Filo ve B2B SaaS Odaklı Mimari:** Kurumsal filo senaryolarına ve ölçeklenebilir kullanıma uygun modüler yapıda tasarlanmıştır.

---

## Teknoloji Yığını

* **Backend:** Java, Spring Boot (Spring Web, Spring Data JPA, Spring Security)
* **Frontend:** React, Vite
* **Veritabanı:** PostgreSQL 15
* **Altyapı & Konteynerizasyon:** Docker, Docker Compose

---

## Proje Yapısı

```text
autoshield/
├── src/                        # Spring Boot backend kaynak kodları (Controller, Service, Model, Repository)
├── autoshield-frontend/        # React + Vite SOC arayüzü
├── docker-compose.yml          # PostgreSQL ve Backend servis tanımları
├── Dockerfile                  # Backend imaj yapılandırması
└── pom.xml                     # Maven bağımlılık ve derleme ayarları