const fs = require('fs');
const request = require('supertest');
const app = require('../src/app');
const db = require('../src/data/db');
const config = require('../src/config');

beforeEach(async () => {
  await db.reset();
});

afterAll(() => {
  fs.rmSync(config.dataFile, { force: true });
});

describe('Görev CRUD işlemleri', () => {
  test('POST /api/tasks yeni görev oluşturur (201)', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: 'API dokümantasyonu', priority: 'high', assignee: 'musa', projectId: 1 });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      id: 13,
      title: 'API dokümantasyonu',
      status: 'pending',
      priority: 'high',
      assignee: 'musa',
      projectId: 1,
    });
  });

  test('GET /api/tasks tüm görevleri listeler', async () => {
    const res = await request(app).get('/api/tasks?limit=100');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(12);
    expect(res.body.meta.total).toBe(12);
  });

  test('GET /api/tasks/:id görev detayını getirir', async () => {
    const res = await request(app).get('/api/tasks/3');
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Sepet servisinin geliştirilmesi');
  });

  test('PATCH /api/tasks/:id sadece gönderilen alanı günceller', async () => {
    const res = await request(app).patch('/api/tasks/3').send({ priority: 'low' });
    expect(res.status).toBe(200);
    expect(res.body.data.priority).toBe('low');
    expect(res.body.data.title).toBe('Sepet servisinin geliştirilmesi');
  });

  test('PUT /api/tasks/:id görevi tamamen değiştirir', async () => {
    const res = await request(app).put('/api/tasks/3').send({ title: 'Yeni başlık' });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      title: 'Yeni başlık',
      status: 'pending',
      priority: 'medium',
      assignee: null,
    });
  });

  test('PATCH /api/tasks/:id/status tamamlanınca completedAt dolar', async () => {
    const res = await request(app).patch('/api/tasks/4/status').send({ status: 'completed' });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('completed');
    expect(res.body.data.completedAt).not.toBeNull();
  });

  test('DELETE /api/tasks/:id görevi siler, sonra 404 döner', async () => {
    const del = await request(app).delete('/api/tasks/5');
    expect(del.status).toBe(200);

    const get = await request(app).get('/api/tasks/5');
    expect(get.status).toBe(404);
  });

  test('Değişiklikler JSON dosyasına kaydedilir', async () => {
    await request(app).post('/api/tasks').send({ title: 'Kalıcı görev' });
    const saved = JSON.parse(fs.readFileSync(config.dataFile, 'utf-8'));
    expect(saved.tasks.some((t) => t.title === 'Kalıcı görev')).toBe(true);
  });
});

describe('Hata durumları', () => {
  test('Olmayan görev 404 döner', async () => {
    const res = await request(app).get('/api/tasks/999');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('Geçersiz id 400 döner', async () => {
    const res = await request(app).get('/api/tasks/abc');
    expect(res.status).toBe(400);
  });

  test('Başlıksız görev 400 döner ve alan hatasını belirtir', async () => {
    const res = await request(app).post('/api/tasks').send({ priority: 'high' });
    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'title' })])
    );
  });

  test('Geçersiz öncelik ve bilinmeyen alan 400 döner', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: 'Deneme', priority: 'acil', id: 50 });
    expect(res.status).toBe(400);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['priority', 'id']));
  });

  test('Olmayan kullanıcıya görev atanamaz', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'Deneme', assignee: 'yok' });
    expect(res.status).toBe(400);
  });

  test('Bozuk JSON 400 döner', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Content-Type', 'application/json')
      .send('{bozuk');
    expect(res.status).toBe(400);
  });

  test('Boş PATCH isteği 400 döner', async () => {
    const res = await request(app).patch('/api/tasks/1').send({});
    expect(res.status).toBe(400);
  });

  test('Tanımsız endpoint 404 döner', async () => {
    const res = await request(app).get('/api/olmayan');
    expect(res.status).toBe(404);
  });
});

describe('Filtreleme, arama, sıralama ve sayfalama', () => {
  test('Duruma göre filtreleme', async () => {
    const res = await request(app).get('/api/tasks?status=completed');
    expect(res.body.data.every((t) => t.status === 'completed')).toBe(true);
    expect(res.body.meta.total).toBe(4);
  });

  test('Önceliğe göre filtreleme', async () => {
    const res = await request(app).get('/api/tasks?priority=high');
    expect(res.body.data.every((t) => t.priority === 'high')).toBe(true);
  });

  test('Geçersiz filtre değeri 400 döner', async () => {
    const res = await request(app).get('/api/tasks?status=bitti');
    expect(res.status).toBe(400);
  });

  test('Anahtar kelime ile arama (büyük/küçük harf duyarsız)', async () => {
    const res = await request(app).get('/api/tasks/search?keyword=BACKEND');
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBeGreaterThan(0);
  });

  test('keyword olmadan arama 400 döner', async () => {
    const res = await request(app).get('/api/tasks/search');
    expect(res.status).toBe(400);
  });

  test('Kullanıcı bazlı listeleme', async () => {
    const res = await request(app).get('/api/tasks/assignee/musa');
    expect(res.body.data.every((t) => t.assignee === 'musa')).toBe(true);
  });

  test('Sayfalama', async () => {
    const res = await request(app).get('/api/tasks?page=2&limit=5');
    expect(res.body.data).toHaveLength(5);
    expect(res.body.meta).toMatchObject({ page: 2, limit: 5, totalPages: 3, hasNextPage: true });
  });

  test('Önceliğe göre azalan sıralama', async () => {
    const res = await request(app).get('/api/tasks?sort=-priority&limit=100');
    const order = { high: 3, medium: 2, low: 1 };
    const weights = res.body.data.map((t) => order[t.priority]);
    expect(weights).toEqual([...weights].sort((a, b) => b - a));
  });
});
