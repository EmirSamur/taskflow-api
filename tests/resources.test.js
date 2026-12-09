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

describe('Çalışanlar (users)', () => {
  test('Yeni çalışan eklenir', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ name: 'Ayşe Çelik', username: 'ayse', email: 'ayse@taskflow.dev' });
    expect(res.status).toBe(201);
    expect(res.body.data.role).toBe('developer');
  });

  test('Aynı kullanıcı adı ikinci kez eklenemez (409)', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ name: 'Başka Musa', username: 'musa', email: 'baska@taskflow.dev' });
    expect(res.status).toBe(409);
  });

  test('Kullanıcı adı değişince görevler de güncellenir', async () => {
    await request(app).patch('/api/users/1').send({ username: 'musa.y' });
    const res = await request(app).get('/api/tasks/assignee/musa.y');
    expect(res.body.meta.total).toBe(3);
  });

  test('Çalışan silinince görevleri atanmamış olur', async () => {
    await request(app).delete('/api/users/1');
    const task = await request(app).get('/api/tasks/1');
    expect(task.body.data.assignee).toBeNull();
  });

  test('Çalışanın görevleri listelenir', async () => {
    const res = await request(app).get('/api/users/2/tasks');
    expect(res.body.data.every((t) => t.assignee === 'elif')).toBe(true);
  });
});

describe('Projeler (projects)', () => {
  test('Proje detayında ilerleme bilgisi döner', async () => {
    const res = await request(app).get('/api/projects/1');
    expect(res.body.data.stats).toEqual({ totalTasks: 4, completedTasks: 2, progress: 50 });
  });

  test('Proje silinince görevler projeden ayrılır', async () => {
    await request(app).delete('/api/projects/1');
    const task = await request(app).get('/api/tasks/1');
    expect(task.body.data.projectId).toBeNull();
  });

  test('Olmayan proje sahibi ile proje oluşturulamaz', async () => {
    const res = await request(app).post('/api/projects').send({ name: 'Deneme', owner: 'yok' });
    expect(res.status).toBe(400);
  });
});

describe('Raporlar', () => {
  test('Tamamlanan görev sayısı', async () => {
    const res = await request(app).get('/api/reports/completed');
    expect(res.body.data.count).toBe(4);
  });

  test('Bekleyen görev sayısı', async () => {
    const res = await request(app).get('/api/reports/pending');
    expect(res.body.data.count).toBe(5);
  });

  test('Genel özet', async () => {
    const res = await request(app).get('/api/reports/summary');
    expect(res.body.data.totals).toEqual({ tasks: 12, users: 5, projects: 3 });
    expect(res.body.data.byStatus).toEqual({ pending: 5, 'in-progress': 3, completed: 4 });
  });
});
