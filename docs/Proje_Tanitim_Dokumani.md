# TaskFlow — Proje Tanıtım Dokümanı

**Proje:** TaskFlow – Görev ve Proje Yönetim Sistemi API'si
**Geliştiren:** Emir Samur
**Program:** Software Persona – Node.js ile Backend Programlama Bitirme Projesi
**Teknolojiler:** Node.js, Express.js, REST API, JSON

---

## 1. Projenin Amacı

TaskFlow, bir yazılım ekibinin görevlerini, projelerini ve çalışanların sorumluluklarını tek bir yerden takip edebilmesi için geliştirilmiş bir REST API'dir. Proje; Node.js ve Express.js ile sunucu geliştirme, routing, middleware kullanımı, CRUD işlemleri ve JSON ile veri yönetimi konularının uygulamalı olarak gösterilmesini amaçlar.

## 2. Senaryo

Bir yazılım şirketinde birden fazla proje aynı anda yürütülmektedir. Yöneticiler hangi işin kime verildiğini, hangi görevin bittiğini, hangisinin geciktiğini ve hangi işlerin acil olduğunu takip etmekte zorlanmaktadır.

TaskFlow bu sorunu şu şekilde çözer:

- Her iş bir **görev** olarak kaydedilir (başlık, açıklama, öncelik, teslim tarihi).
- Görev bir **çalışana** atanır ve bir **projeye** bağlanır.
- Görevin durumu `pending` (bekliyor) → `in-progress` (devam ediyor) → `completed` (tamamlandı) şeklinde takip edilir.
- Yöneticiler görevleri duruma, önceliğe veya kişiye göre filtreleyebilir, arama yapabilir.
- **Raporlar** ile kaç görevin bittiği, kaçının beklediği ve hangi çalışanın ne kadar iş yükü olduğu görülür.

Sistemin bir arayüzü yoktur; web veya mobil uygulamaların kullanabileceği bir backend servisi olarak tasarlanmıştır. Tüm işlemler HTTP istekleriyle yapılır ve cevaplar JSON formatında döner.

## 3. Sistem Özeti

### Veri modeli

| Varlık | Alanlar |
|---|---|
| **Görev (Task)** | id, title, description, status, priority, assignee, projectId, dueDate, completedAt, createdAt, updatedAt |
| **Çalışan (User)** | id, name, username, email, role, createdAt, updatedAt |
| **Proje (Project)** | id, name, description, status, owner, createdAt, updatedAt |

İlişkiler: Bir görev en fazla bir çalışana (`assignee` → `username`) ve en fazla bir projeye (`projectId`) bağlıdır. Bir çalışan veya proje silindiğinde ona bağlı görevler silinmez, sadece bağlantı kaldırılır.

### Mimari

Proje katmanlı bir yapıda geliştirilmiştir:

```
routes → middlewares (validate) → controllers → services → data (JSON dosyası)
```

- **Routes:** Hangi URL'in hangi fonksiyona gideceğini belirler.
- **Middlewares:** Logger (her isteği kaydeder), validation (gelen veriyi kontrol eder) ve hata yönetimi.
- **Controllers:** İsteği alır, ilgili servisi çağırır ve cevabı döner.
- **Services:** İş kuralları burada bulunur (filtreleme, atanan kişinin var olup olmadığının kontrolü, raporların hesaplanması).
- **Data:** Veriler `data/db.json` dosyasında tutulur, her değişiklikten sonra dosyaya kaydedilir.

### Temel özellikler

| Zorunlu kapsam | Ek olarak geliştirilenler |
|---|---|
| Görev ekleme, listeleme, detay, güncelleme, silme | Duruma / önceliğe / kişiye göre filtreleme |
| Express ile routing yapısı | Arama, sayfalama ve sıralama |
| Logger middleware (konsol + log dosyası) | Validation middleware (400 hata mesajları) |
| Postman ile test | Tamamlanan, bekleyen ve genel özet raporları |
| | Çalışan ve proje yönetimi |
| | Jest ile 35 otomatik test, hazır Postman koleksiyonu |

### Endpoint özeti

| Kaynak | Ana endpoint'ler |
|---|---|
| Görevler | `GET/POST /api/tasks`, `GET/PUT/PATCH/DELETE /api/tasks/:id`, `/api/tasks/search`, `/api/tasks/assignee/:username` |
| Çalışanlar | `/api/users`, `/api/users/:id`, `/api/users/:id/tasks` |
| Projeler | `/api/projects`, `/api/projects/:id`, `/api/projects/:id/tasks` |
| Raporlar | `/api/reports/completed`, `/api/reports/pending`, `/api/reports/summary` |

Tüm endpoint'lerin ayrıntısı için [API.md](API.md), kurulum için [README](../README.md) dosyasına bakılabilir.

## 4. Sonuç

TaskFlow ile eğitimde öğrenilen Node.js ve Express.js temelleri, gerçek bir iş senaryosu üzerinden uçtan uca çalışan bir REST API'ye dönüştürülmüştür. Zorunlu CRUD ve logger gereksinimlerine ek olarak validation, filtreleme, raporlama ve otomatik test gibi ileri seviye özellikler de projeye eklenmiştir.
