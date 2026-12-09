# TaskFlow Test Dokümantasyonu

Proje iki şekilde test edilmiştir:

1. **Postman** ile elle ve koleksiyon çalıştırıcısı (Collection Runner) ile
2. **Jest + Supertest** ile otomatik testler (`npm test`)

Her iki testten önce `npm run seed` ile veriler başlangıç haline getirilir. Başlangıç verisinde 5 çalışan, 3 proje ve 12 görev bulunur.

---

## 1. Postman Testleri

**Koleksiyon:** `postman/TaskFlow.postman_collection.json`

### Nasıl çalıştırılır?

1. `npm run seed` ve ardından `npm start`
2. Postman → **Import** → koleksiyon dosyasını seçin
3. Koleksiyonun üzerindeki **⋯** menüsünden **Run collection** seçin ve **Run TaskFlow API** butonuna basın
4. Tüm testlerin yeşil (passed) olduğu görülür

Koleksiyondaki `baseUrl` değişkeni `http://localhost:3000/api` olarak ayarlıdır. Port değiştirildiyse koleksiyonun **Variables** sekmesinden güncellenmelidir.

### Test senaryoları

#### Temel CRUD (zorunlu kapsam)

| # | Senaryo | İstek | Beklenen |
|---|---|---|---|
| 1 | Yeni görev ekleme | `POST /tasks` | `201`, görev `pending` durumunda oluşur, id `{{taskId}}` değişkenine kaydedilir |
| 2 | Görevleri listeleme | `GET /tasks` | `200`, dizi ve `meta.total` döner |
| 3 | Görev detayı | `GET /tasks/{{taskId}}` | `200`, doğru görev döner |
| 4 | Tam güncelleme | `PUT /tasks/{{taskId}}` | `200`, durum `in-progress`, atanan `ahmet` olur |
| 5 | Kısmi güncelleme | `PATCH /tasks/{{taskId}}` | `200`, sadece öncelik değişir |
| 6 | Durum güncelleme | `PATCH /tasks/{{taskId}}/status` | `200`, `completed` olur, `completedAt` dolar |
| 7 | Görev silme | `DELETE /tasks/{{taskId}}` | `200` |
| 8 | Silinen görevi getirme | `GET /tasks/{{taskId}}` | `404` |

#### Filtreleme, arama, sayfalama

| # | Senaryo | İstek | Beklenen |
|---|---|---|---|
| 9 | Duruma göre | `GET /tasks?status=completed` | Tüm sonuçlar `completed` |
| 10 | Önceliğe göre | `GET /tasks?priority=high` | Tüm sonuçlar `high` |
| 11 | Arama | `GET /tasks/search?keyword=backend` | En az bir sonuç |
| 12 | Kişiye göre | `GET /tasks/assignee/musa` | Tüm sonuçlar `musa`'ya ait |
| 13 | Sayfalama | `GET /tasks?page=1&limit=5` | En fazla 5 kayıt |
| 14 | Sıralama | `GET /tasks?sort=-createdAt` | `200` |
| 15 | Gecikmiş görevler | `GET /tasks?overdue=true` | `200` |
| 16 | Birleşik filtre | `GET /tasks?status=pending&priority=high&sort=dueDate` | `200` |

#### Çalışanlar, projeler, raporlar

| # | Senaryo | Beklenen |
|---|---|---|
| 17–22 | Çalışan ekleme, listeleme, detay, görevleri, güncelleme, silme | `201` / `200` |
| 23–28 | Proje ekleme, listeleme, detay (ilerleme), görevleri, güncelleme, silme | `201` / `200` |
| 29 | `GET /reports/completed` | `count` sayı olarak döner |
| 30 | `GET /reports/pending` | `200` |
| 31 | `GET /reports/summary` | `byStatus` ve `byAssignee` alanları var |

#### Hata senaryoları (validation)

| # | Senaryo | Gönderilen | Beklenen |
|---|---|---|---|
| 32 | Başlıksız görev | `{ "priority": "high" }` | `400`, `title alanı zorunludur` |
| 33 | Geçersiz öncelik | `{ "title": "...", "priority": "acil" }` | `400` |
| 34 | Olmayan çalışana atama | `{ "title": "...", "assignee": "olmayan" }` | `400` |
| 35 | Geçersiz id | `GET /tasks/abc` | `400` |
| 36 | Olmayan görev | `GET /tasks/9999` | `404` |
| 37 | Geçersiz filtre | `GET /tasks?status=bitti` | `400` |
| 38 | Aynı kullanıcı adı | `POST /users` (`username: musa`) | `409` |
| 39 | Tanımsız endpoint | `GET /olmayan-endpoint` | `404` |

Koleksiyonda toplam **41 istek** bulunur ve hepsi otomatik test kontrolü içerir.

### Sonuç

Collection Runner ile koleksiyonun tamamı çalıştırılmış, **96 testin 96'sı başarılı** olmuştur (Failed: 0, ortalama cevap süresi 8 ms).

### Ekran görüntüleri

Tüm Postman test ekran görüntüleri ve açıklamaları [`docs/screenshots`](screenshots) klasöründedir.

---

## 2. Otomatik Testler (Jest + Supertest)

```bash
npm test
```

Testler `tests/` klasöründedir ve gerçek `data/db.json` dosyasını değiştirmez; her test öncesinde ayrı bir geçici dosya seed verisiyle sıfırlanır.

| Dosya | Kapsam | Test sayısı |
|---|---|---|
| `tests/tasks.test.js` | Görev CRUD, hata durumları, filtreleme, arama, sıralama, sayfalama, dosyaya kayıt | 24 |
| `tests/resources.test.js` | Çalışanlar, projeler, ilişkiler (silme/yeniden adlandırma), raporlar | 11 |

Sonuç:

```
Test Suites: 2 passed, 2 total
Tests:       35 passed, 35 total
```
