# TaskFlow API

**Görev ve Proje Yönetim Sistemi REST API'si.** Node.js ve Express.js ile geliştirildi.

Bir yazılım ekibinin görevlerini, projelerini ve çalışanlarını takip etmesi için hazırlanmış bir backend servisidir. Görevler oluşturulabilir, çalışanlara atanabilir, durumları ve öncelikleri takip edilebilir, filtrelenebilir ve raporlanabilir.

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Tests](https://img.shields.io/badge/tests-35%20passed-brightgreen)

---

## İçindekiler

- [Özellikler](#özellikler)
- [Kurulum](#kurulum)
- [Proje Yapısı](#proje-yapısı)
- [Endpoint Listesi](#endpoint-listesi)
- [Örnek İstekler](#örnek-i̇stekler)
- [Logger Middleware](#logger-middleware)
- [Test](#test)
- [Dokümanlar](#dokümanlar)

---

## Özellikler

| Özellik | Açıklama |
|---|---|
| **Görev CRUD** | Görev ekleme, listeleme, detay, güncelleme (PUT/PATCH) ve silme |
| **Logger middleware** | Her isteğin zamanı, metodu, endpoint'i, durum kodu ve süresi konsola ve `logs/access.log` dosyasına yazılır |
| **Validation middleware** | `title`, `description`, `priority`, `assignee` vb. alanlar kontrol edilir; hatalı istekte alan bazlı açıklamalarla `400` döner |
| **Filtreleme** | Duruma, önceliğe, atanan kişiye, projeye ve gecikme durumuna göre |
| **Arama** | Başlık ve açıklamada anahtar kelime araması |
| **Sayfalama ve sıralama** | `?page=1&limit=10`, `?sort=-priority,createdAt` |
| **Çalışanlar ve projeler** | Görevler bir çalışana ve bir projeye bağlanabilir |
| **Raporlar** | Tamamlanan / bekleyen görevler ve genel sistem özeti |
| **Merkezi hata yönetimi** | Tüm hatalar aynı formatta döner, tanımsız endpoint'lere `404` |
| **Kalıcı veri** | Veriler `data/db.json` dosyasında saklanır, sunucu kapansa da kaybolmaz |
| **Otomatik testler** | Jest + Supertest ile 35 test |
| **Postman koleksiyonu** | 41 hazır istek, her birinde otomatik test kontrolü |

---

## Kurulum

### Gereksinimler

- [Node.js](https://nodejs.org/) 18 veya üzeri
- npm (Node.js ile birlikte gelir)
- [Postman](https://www.postman.com/downloads/) (test için)

### Adımlar

**1. Projeyi indirin**

```bash
git clone https://github.com/EmirSamur/taskflow-api.git
cd taskflow-api
```

**2. Bağımlılıkları kurun**

```bash
npm install
```

**3. (İsteğe bağlı) Ortam değişkenlerini ayarlayın**

```bash
cp .env.example .env
```

Varsayılan port `3000`'dir. Değiştirmek için `.env` dosyasındaki `PORT` değerini düzenleyin.

**4. Sunucuyu başlatın**

```bash
npm start
```

Geliştirme sırasında, kod değiştikçe sunucunun otomatik yeniden başlaması için:

```bash
npm run dev
```

Sunucu açıldığında konsolda şu mesaj görünür:

```
TaskFlow API http://localhost:3000/api adresinde çalışıyor
```

Tarayıcıda `http://localhost:3000/api` adresini açarak API'nin çalıştığını görebilirsiniz.

### Komutlar

| Komut | Açıklama |
|---|---|
| `npm start` | Sunucuyu başlatır |
| `npm run dev` | Sunucuyu nodemon ile başlatır (otomatik yeniden başlatma) |
| `npm run seed` | Verileri başlangıçtaki örnek verilere sıfırlar |
| `npm test` | Otomatik testleri çalıştırır |

> İlk çalıştırmada `data/db.json` dosyası, `data/seed.json` içindeki örnek verilerle (5 çalışan, 3 proje, 12 görev) otomatik oluşturulur.

---

## Proje Yapısı

```
taskflow-api/
├── src/
│   ├── app.js                  # Express uygulaması ve middleware sırası
│   ├── server.js               # Sunucuyu başlatan dosya
│   ├── config/
│   │   ├── index.js            # Port, dosya yolları vb. ayarlar
│   │   └── constants.js        # Durum, öncelik ve rol değerleri
│   ├── routes/                 # URL tanımları (routing)
│   │   ├── index.js
│   │   ├── task.routes.js
│   │   ├── user.routes.js
│   │   ├── project.routes.js
│   │   └── report.routes.js
│   ├── controllers/            # İsteği alır, servisi çağırır, cevabı döner
│   ├── services/               # İş mantığı (filtreleme, kontrol, rapor)
│   ├── middlewares/
│   │   ├── logger.js           # İstek loglama
│   │   ├── validate.js         # Veri doğrulama
│   │   └── errorHandler.js     # 404 ve merkezi hata yönetimi
│   ├── validators/
│   │   └── schemas.js          # Doğrulama kuralları
│   ├── data/
│   │   └── db.js               # JSON dosya tabanlı veri katmanı
│   └── utils/                  # Hata sınıfı, cevap formatı, sayfalama/sıralama
├── data/
│   └── seed.json               # Örnek başlangıç verileri
├── logs/                       # access.log burada oluşur
├── postman/
│   └── TaskFlow.postman_collection.json
├── docs/
│   ├── Proje_Tanitim_Dokumani.md
│   ├── API.md                  # Endpoint'lerin detaylı açıklaması
│   ├── TEST.md                 # Test senaryoları
│   └── screenshots/            # Postman test ekran görüntüleri
├── tests/                      # Jest + Supertest testleri
├── scripts/
│   └── seed.js
├── .env.example
└── package.json
```

İstek akışı:

```
İstek → logger → cors → express.json → router → validate → controller → service → db.js (JSON)
                                                                              ↓
Cevap ←──────────────────────────────── errorHandler (hata olursa) ←──────────┘
```

---

## Endpoint Listesi

Tüm endpoint'ler `/api` ön ekiyle başlar. Detaylı açıklama ve örnekler için: [docs/API.md](docs/API.md)

### Görevler

| Metot | Endpoint | Açıklama |
|---|---|---|
| `GET` | `/api/tasks` | Görevleri listeler (filtre, sıralama, sayfalama destekli) |
| `GET` | `/api/tasks/:id` | Görev detayını getirir |
| `POST` | `/api/tasks` | Yeni görev oluşturur |
| `PUT` | `/api/tasks/:id` | Görevi tamamen günceller |
| `PATCH` | `/api/tasks/:id` | Görevin sadece gönderilen alanlarını günceller |
| `PATCH` | `/api/tasks/:id/status` | Sadece görevin durumunu günceller |
| `DELETE` | `/api/tasks/:id` | Görevi siler |
| `GET` | `/api/tasks/search?keyword=` | Başlık ve açıklamada arama yapar |
| `GET` | `/api/tasks/assignee/:username` | Bir çalışana atanmış görevleri listeler |

**Görev listesi için query parametreleri**

| Parametre | Örnek | Açıklama |
|---|---|---|
| `status` | `?status=completed` | `pending`, `in-progress`, `completed` |
| `priority` | `?priority=high` | `low`, `medium`, `high` |
| `assignee` | `?assignee=musa` | Atanan kişinin kullanıcı adı |
| `projectId` | `?projectId=1` | Proje id'si |
| `overdue` | `?overdue=true` | Teslim tarihi geçmiş, bitmemiş görevler |
| `sort` | `?sort=-priority,createdAt` | Başında `-` olursa azalan sıralama |
| `page`, `limit` | `?page=2&limit=5` | Sayfalama (varsayılan limit 10, en fazla 100) |

### Çalışanlar ve Projeler

| Metot | Endpoint | Açıklama |
|---|---|---|
| `GET` `POST` | `/api/users` | Çalışanları listeler / ekler |
| `GET` `PUT` `PATCH` `DELETE` | `/api/users/:id` | Çalışan detayı / güncelleme / silme |
| `GET` | `/api/users/:id/tasks` | Çalışanın görevleri |
| `GET` `POST` | `/api/projects` | Projeleri listeler / ekler |
| `GET` `PUT` `PATCH` `DELETE` | `/api/projects/:id` | Proje detayı (ilerleme yüzdesi ile) / güncelleme / silme |
| `GET` | `/api/projects/:id/tasks` | Projenin görevleri |

### Raporlar ve Genel

| Metot | Endpoint | Açıklama |
|---|---|---|
| `GET` | `/api/reports/completed` | Tamamlanan görev sayısı ve oranı |
| `GET` | `/api/reports/pending` | Bekleyen görev sayısı (önceliğe göre dağılım) |
| `GET` | `/api/reports/summary` | Duruma, önceliğe, çalışana ve projeye göre genel özet |
| `GET` | `/api` | API bilgisi |
| `GET` | `/api/health` | Sağlık kontrolü |

---

## Örnek İstekler

### Görev oluşturma

```http
POST /api/tasks
Content-Type: application/json

{
  "title": "Bildirim servisinin yazılması",
  "description": "Görev atandığında çalışana bildirim gönderilecek",
  "priority": "high",
  "assignee": "musa",
  "projectId": 1,
  "dueDate": "2026-12-31"
}
```

Cevap `201 Created`:

```json
{
  "success": true,
  "message": "Görev oluşturuldu",
  "data": {
    "id": 13,
    "title": "Bildirim servisinin yazılması",
    "description": "Görev atandığında çalışana bildirim gönderilecek",
    "status": "pending",
    "priority": "high",
    "assignee": "musa",
    "projectId": 1,
    "dueDate": "2026-12-31",
    "completedAt": null,
    "createdAt": "2026-12-09T11:20:31.512Z",
    "updatedAt": "2026-12-09T11:20:31.512Z"
  }
}
```

### Hatalı istek

```http
POST /api/tasks
Content-Type: application/json

{ "title": "a", "priority": "acil" }
```

Cevap `400 Bad Request`:

```json
{
  "success": false,
  "error": {
    "message": "Doğrulama hatası",
    "details": [
      { "field": "title", "message": "title en az 3 karakter olmalıdır" },
      { "field": "priority", "message": "priority şu değerlerden biri olmalıdır: low, medium, high" }
    ]
  }
}
```

### HTTP durum kodları

| Kod | Ne zaman? |
|---|---|
| `200` | Başarılı işlem |
| `201` | Kayıt oluşturuldu |
| `400` | Eksik / hatalı veri, geçersiz id veya filtre |
| `404` | Kayıt ya da endpoint bulunamadı |
| `409` | Kullanıcı adı veya e-posta zaten kayıtlı |
| `500` | Sunucuda beklenmeyen hata |

---

## Logger Middleware

`src/middlewares/logger.js` gelen her isteği kaydeder. Cevap gönderildiği anda çalıştığı için durum kodunu ve işlem süresini de yazabilir.

Konsolda (durum koduna göre renkli) ve `logs/access.log` dosyasında şu formatta görünür:

```
[2026-12-09T11:20:31.512Z] POST /api/tasks 201 - 2.84 ms
[2026-12-09T11:20:35.104Z] GET /api/tasks?status=completed 200 - 0.91 ms
[2026-12-09T11:20:40.377Z] GET /api/tasks/999 404 - 0.42 ms
```

Konsol ya da dosya loglaması `.env` içindeki `LOG_TO_CONSOLE` ve `LOG_TO_FILE` ile kapatılabilir.

---

## Test

### Postman ile test

1. Sunucuyu başlatın: `npm start`
2. Temiz veriyle başlamak için: `npm run seed`
3. Postman'de **Import** butonuna tıklayıp `postman/TaskFlow.postman_collection.json` dosyasını seçin.
4. Koleksiyonu açıp istekleri sırayla gönderin veya **Run collection** ile hepsini birden çalıştırın.

Koleksiyondaki her istekte otomatik kontroller vardır (durum kodu, dönen veri). Sonuçlar Postman'de **Test Results** sekmesinde görünür.

**Sonuç: 41 istek, 96 test, 0 hata.**

![Postman Collection Runner](docs/screenshots/09-collection-runner-1.png)

Görev ekleme, listeleme, detay, güncelleme ve silme isteklerinin tek tek ekran görüntüleri: [docs/screenshots](docs/screenshots)

Logger middleware'in test sırasındaki konsol çıktısı:

![Logger çıktısı](docs/screenshots/13-logger.png)

### Otomatik testler

```bash
npm test
```

```
Test Suites: 2 passed, 2 total
Tests:       35 passed, 35 total
```

Testler gerçek veri dosyasına dokunmaz, ayrı bir geçici dosya kullanır.

---

## Dokümanlar

| Doküman | İçerik |
|---|---|
| [Proje Tanıtım Dokümanı](docs/Proje_Tanitim_Dokumani.md) | Projenin amacı, senaryosu ve sistem özeti |
| [API Dokümantasyonu](docs/API.md) | Tüm endpoint'ler, istek ve cevap örnekleri |
| [Test Dokümantasyonu](docs/TEST.md) | Test senaryoları ve beklenen sonuçlar |

---

**Geliştiren:** Emir Samur · Software Persona Node.js Backend Programlama Bitirme Projesi
