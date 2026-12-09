# TaskFlow API Dokümantasyonu

**Base URL:** `http://localhost:3000/api`

Tüm istek ve cevaplar JSON formatındadır. Veri gönderilen isteklerde `Content-Type: application/json` başlığı kullanılmalıdır.

## Cevap Formatı

Başarılı cevap:

```json
{
  "success": true,
  "message": "İsteğe bağlı açıklama",
  "data": {},
  "meta": { "total": 12, "page": 1, "limit": 10, "totalPages": 2, "hasNextPage": true, "hasPrevPage": false }
}
```

`meta` sadece liste döndüren endpoint'lerde bulunur.

Hatalı cevap:

```json
{
  "success": false,
  "error": {
    "message": "Doğrulama hatası",
    "details": [{ "field": "title", "message": "title alanı zorunludur" }]
  }
}
```

`details` sadece doğrulama hatalarında bulunur.

---

## Görevler (Tasks)

### Görev nesnesi

| Alan | Tip | Açıklama |
|---|---|---|
| `id` | number | Otomatik verilir |
| `title` | string | **Zorunlu.** 3–120 karakter |
| `description` | string \| null | En fazla 1000 karakter |
| `status` | string | `pending` (varsayılan), `in-progress`, `completed` |
| `priority` | string | `low`, `medium` (varsayılan), `high` |
| `assignee` | string \| null | Kayıtlı bir çalışanın `username` değeri |
| `projectId` | number \| null | Kayıtlı bir projenin id'si |
| `dueDate` | string \| null | Teslim tarihi, ör. `2026-12-31` |
| `completedAt` | string \| null | Durum `completed` olunca otomatik dolar |
| `createdAt`, `updatedAt` | string | Otomatik (ISO 8601) |

`id`, `completedAt`, `createdAt`, `updatedAt` alanları istekle gönderilemez; gönderilirse `400` döner.

---

### `GET /tasks` — Görevleri listele

| Query | Örnek | Açıklama |
|---|---|---|
| `status` | `completed` | Duruma göre filtre |
| `priority` | `high` | Önceliğe göre filtre |
| `assignee` | `musa` | Atanan kişiye göre filtre |
| `projectId` | `1` | Projeye göre filtre |
| `overdue` | `true` / `false` | Teslim tarihi geçmiş ve bitmemiş görevler |
| `sort` | `-priority,createdAt` | Sıralama alanları: `createdAt`, `updatedAt`, `dueDate`, `priority`, `title`, `status`. Başında `-` = azalan. Varsayılan: `createdAt` |
| `page` | `1` | Sayfa numarası (varsayılan 1) |
| `limit` | `10` | Sayfa başına kayıt (varsayılan 10, en fazla 100) |

Filtreler birlikte kullanılabilir:

```
GET /api/tasks?status=pending&priority=high&sort=dueDate&page=1&limit=5
```

**200 OK**

```json
{
  "success": true,
  "data": [
    {
      "id": 9,
      "title": "Veritabanı yedekleme planı",
      "description": "Göç öncesi tüm verilerin yedeklenmesi",
      "status": "pending",
      "priority": "high",
      "assignee": "burak",
      "projectId": 3,
      "dueDate": "2026-12-01",
      "completedAt": null,
      "createdAt": "2026-11-18T09:00:00.000Z",
      "updatedAt": "2026-11-18T09:00:00.000Z"
    }
  ],
  "meta": { "total": 2, "page": 1, "limit": 5, "totalPages": 1, "hasNextPage": false, "hasPrevPage": false }
}
```

Geçersiz filtre değeri (`?status=bitti`) → **400**

---

### `GET /tasks/:id` — Görev detayı

```
GET /api/tasks/3
```

**200 OK** → `data` içinde görev nesnesi
**404** → `"3 id'li görev bulunamadı"`
**400** → id sayı değilse (`/api/tasks/abc`)

---

### `POST /tasks` — Görev oluştur

```json
{
  "title": "Bildirim servisinin yazılması",
  "description": "Görev atandığında çalışana bildirim gönderilecek",
  "priority": "high",
  "assignee": "musa",
  "projectId": 1,
  "dueDate": "2026-12-31"
}
```

Sadece `title` zorunludur, diğer alanlar gönderilmezse varsayılan değer alır.

**201 Created** → oluşturulan görev
**400** → eksik/hatalı alan, olmayan çalışan veya proje

---

### `PUT /tasks/:id` — Görevi tamamen güncelle

Görevin tüm alanlarını değiştirir. Gönderilmeyen alanlar **varsayılan değerlerine döner** (ör. `assignee` gönderilmezse `null` olur). `title` zorunludur.

```json
{
  "title": "Bildirim servisinin yazılması (e-posta + push)",
  "status": "in-progress",
  "priority": "high",
  "assignee": "ahmet",
  "projectId": 1,
  "dueDate": "2027-01-05"
}
```

**200 OK** · **400** · **404**

---

### `PATCH /tasks/:id` — Görevi kısmen güncelle

Sadece gönderilen alanlar değişir. En az bir alan gönderilmelidir.

```json
{ "priority": "medium" }
```

**200 OK** · **400** (boş gövde veya hatalı alan) · **404**

---

### `PATCH /tasks/:id/status` — Durum güncelle

```json
{ "status": "completed" }
```

Durum `completed` olduğunda `completedAt` alanı otomatik doldurulur; başka bir duruma dönülürse `null` yapılır.

**200 OK** · **400** · **404**

---

### `DELETE /tasks/:id` — Görevi sil

**200 OK** → silinen görev `data` içinde döner
**404** → görev yok

---

### `GET /tasks/search?keyword=` — Görev ara

Başlık ve açıklamada büyük/küçük harf duyarsız arama yapar. `page`, `limit`, `sort` desteklenir.

```
GET /api/tasks/search?keyword=backend
```

**200 OK** → `meta.keyword` aranan kelimeyi içerir
**400** → `keyword` gönderilmemişse

---

### `GET /tasks/assignee/:username` — Çalışana göre görevler

```
GET /api/tasks/assignee/musa
```

`/tasks` ile aynı filtreleri destekler (ör. `?status=pending`).

**200 OK** · **404** → çalışan yok

---

## Çalışanlar (Users)

| Alan | Tip | Kural |
|---|---|---|
| `name` | string | **Zorunlu**, 2–60 karakter |
| `username` | string | **Zorunlu**, benzersiz, 3–30 karakter, küçük harf / rakam / `.` `_` `-` |
| `email` | string | **Zorunlu**, benzersiz, geçerli e-posta |
| `role` | string | `developer` (varsayılan), `designer`, `tester`, `manager` |

| Metot | Endpoint | Açıklama |
|---|---|---|
| `GET` | `/users` | Liste. Query: `role`, `sort` (`name`, `username`, `role`, `createdAt`), `page`, `limit` |
| `GET` | `/users/:id` | Detay |
| `GET` | `/users/:id/tasks` | Çalışanın görevleri (görev filtreleri desteklenir) |
| `POST` | `/users` | Ekle → **201**, kullanıcı adı/e-posta kayıtlıysa **409** |
| `PUT` | `/users/:id` | Tamamen güncelle |
| `PATCH` | `/users/:id` | Kısmen güncelle |
| `DELETE` | `/users/:id` | Sil |

Notlar:

- Kullanıcı adı değiştirilirse, o kişiye atanmış görevler ve sahibi olduğu projeler de yeni kullanıcı adıyla güncellenir.
- Çalışan silinirse görevleri silinmez, `assignee` değeri `null` olur.

Örnek:

```json
POST /api/users
{ "name": "Ayşe Çelik", "username": "ayse", "email": "ayse@taskflow.dev", "role": "developer" }
```

---

## Projeler (Projects)

| Alan | Tip | Kural |
|---|---|---|
| `name` | string | **Zorunlu**, 3–80 karakter |
| `description` | string \| null | En fazla 1000 karakter |
| `status` | string | `active` (varsayılan), `on-hold`, `completed` |
| `owner` | string \| null | Kayıtlı bir çalışanın `username` değeri |

| Metot | Endpoint | Açıklama |
|---|---|---|
| `GET` | `/projects` | Liste. Query: `status`, `sort` (`name`, `status`, `createdAt`), `page`, `limit` |
| `GET` | `/projects/:id` | Detay + görev istatistikleri |
| `GET` | `/projects/:id/tasks` | Projenin görevleri |
| `POST` | `/projects` | Ekle → **201** |
| `PUT` | `/projects/:id` | Tamamen güncelle |
| `PATCH` | `/projects/:id` | Kısmen güncelle |
| `DELETE` | `/projects/:id` | Sil (görevler projeden ayrılır, silinmez) |

Proje detayı ve listesi `stats` alanını içerir:

```json
"stats": { "totalTasks": 4, "completedTasks": 2, "progress": 50 }
```

---

## Raporlar (Reports)

### `GET /reports/completed`

```json
{
  "success": true,
  "data": {
    "count": 4,
    "totalTasks": 12,
    "completionRate": 33.3,
    "tasks": [{ "id": 1, "title": "Login API endpoint'inin yazılması", "priority": "high", "assignee": "musa", "dueDate": "2026-11-20", "completedAt": "2026-11-18T14:30:00.000Z" }]
  }
}
```

### `GET /reports/pending`

```json
{
  "success": true,
  "data": {
    "count": 5,
    "totalTasks": 12,
    "byPriority": { "low": 2, "medium": 1, "high": 2 },
    "tasks": []
  }
}
```

### `GET /reports/summary`

```json
{
  "success": true,
  "data": {
    "totals": { "tasks": 12, "users": 5, "projects": 3 },
    "byStatus": { "pending": 5, "in-progress": 3, "completed": 4 },
    "byPriority": { "low": 4, "medium": 4, "high": 4 },
    "completionRate": 33.3,
    "overdueTasks": 2,
    "unassignedTasks": 1,
    "byAssignee": [{ "username": "musa", "name": "Musa Yılmaz", "total": 3, "completed": 2, "open": 1 }],
    "byProject": [{ "projectId": 1, "name": "E-Ticaret Mobil Uygulaması", "total": 4, "completed": 2, "progress": 50 }],
    "generatedAt": "2026-12-09T11:20:31.512Z"
  }
}
```

---

## Genel

| Metot | Endpoint | Açıklama |
|---|---|---|
| `GET` | `/` | API adı, sürümü ve kaynak listesi |
| `GET` | `/health` | `{ "status": "ok", "uptime": 42, "timestamp": "..." }` |

## Durum Kodları

| Kod | Anlamı |
|---|---|
| `200` | Başarılı |
| `201` | Oluşturuldu |
| `400` | Hatalı istek (doğrulama, geçersiz id, geçersiz filtre, bozuk JSON) |
| `404` | Kayıt veya endpoint bulunamadı |
| `409` | Çakışma (kullanıcı adı / e-posta zaten var) |
| `500` | Sunucu hatası |
