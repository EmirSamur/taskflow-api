# Postman Test Ekran Görüntüleri

Tüm testler Postman üzerinde yerel sunucuya (`http://localhost:3000/api`) karşı çalıştırılmıştır.

## Özet

| Dosya | İstek | Sonuç |
|---|---|---|
| [01-gorev-ekle.png](01-gorev-ekle.png) | `POST /api/tasks` – Görev ekleme | `201 Created` · 3/3 test |
| [02-gorev-listele.png](02-gorev-listele.png) | `GET /api/tasks` – Görev listeleme | `200 OK` · 3/3 test |
| [03-gorev-detay.png](03-gorev-detay.png) | `GET /api/tasks/13` – Görev detayı | `200 OK` · 3/3 test |
| [04-gorev-guncelle-put.png](04-gorev-guncelle-put.png) | `PUT /api/tasks/13` – Tam güncelleme | `200 OK` · 3/3 test |
| [05-gorev-guncelle-patch.png](05-gorev-guncelle-patch.png) | `PATCH /api/tasks/13` – Kısmi güncelleme | `200 OK` · 3/3 test |
| [06-gorev-durum-guncelle.png](06-gorev-durum-guncelle.png) | `PATCH /api/tasks/13/status` – Durum güncelleme | `200 OK` · 3/3 test |
| [07-gorev-sil.png](07-gorev-sil.png) | `DELETE /api/tasks/13` – Görev silme | `200 OK` · 2/2 test |
| [08-silinen-gorev-404.png](08-silinen-gorev-404.png) | `GET /api/tasks/13` – Silinen görev artık yok | `404 Not Found` · 2/2 test |
| [09](09-collection-runner-1.png) – [12](12-collection-runner-4.png) | Koleksiyonun tamamı (Collection Runner) | **96 / 96 test başarılı, 0 hata** |
| [13-logger.png](13-logger.png) | Logger middleware konsol çıktısı | 41 isteğin tamamı kayıt altında |

---

## 1. Görev Ekleme — `POST /api/tasks`

![Görev ekleme](01-gorev-ekle.png)

## 2. Görev Listeleme — `GET /api/tasks`

![Görev listeleme](02-gorev-listele.png)

## 3. Görev Detayı — `GET /api/tasks/:id`

![Görev detayı](03-gorev-detay.png)

## 4. Görev Güncelleme (tamamı) — `PUT /api/tasks/:id`

![Görev güncelleme PUT](04-gorev-guncelle-put.png)

## 5. Görev Güncelleme (kısmi) — `PATCH /api/tasks/:id`

![Görev güncelleme PATCH](05-gorev-guncelle-patch.png)

## 6. Görev Durumu Güncelleme — `PATCH /api/tasks/:id/status`

![Görev durumu güncelleme](06-gorev-durum-guncelle.png)

## 7. Görev Silme — `DELETE /api/tasks/:id`

![Görev silme](07-gorev-sil.png)

## 8. Silinen Görevin Kontrolü — `404 Not Found`

Silme işleminden sonra aynı görev istendiğinde API'nin `404` döndüğü doğrulanmıştır.

![Silinen görev 404](08-silinen-gorev-404.png)

## 9. Collection Runner — Tüm Testler

Koleksiyondaki 41 istek tek seferde çalıştırılmış, **96 testin tamamı başarılı** olmuştur (Failed: 0).

![Collection Runner 1](09-collection-runner-1.png)

![Collection Runner 2](10-collection-runner-2.png)

![Collection Runner 3](11-collection-runner-3.png)

![Collection Runner 4](12-collection-runner-4.png)

## 10. Logger Middleware Çıktısı

Collection Runner sırasında gelen her istek; zaman damgası, HTTP metodu, endpoint, durum kodu ve işlem süresiyle birlikte konsola yazılmıştır. Aynı kayıtlar `logs/access.log` dosyasına da eklenir.

![Logger çıktısı](13-logger.png)
