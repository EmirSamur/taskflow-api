const fs = require('fs');
const path = require('path');
const config = require('../config');

/**
 * JSON dosyası tabanlı basit veri katmanı.
 *
 * - Uygulama açılırken data/db.json okunur ve bellekte tutulur.
 * - Her değişiklikten sonra dosyaya tekrar yazılır.
 * - Yazma işlemi önce geçici bir dosyaya yapılır, sonra asıl dosyanın
 *   üzerine taşınır. Böylece yazma sırasında hata olursa dosya bozulmaz.
 * - Yazmalar sıraya alınır, aynı anda iki yazma işlemi çakışmaz.
 */

const COLLECTIONS = ['users', 'projects', 'tasks'];

let state = null;
let writeQueue = Promise.resolve();

const emptyState = () => ({
  counters: { users: 0, projects: 0, tasks: 0 },
  users: [],
  projects: [],
  tasks: [],
});

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf-8'));

/**
 * Veri dosyasını yükler. Dosya yoksa seed.json'dan oluşturur.
 */
const load = () => {
  const file = config.dataFile;
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const initial = fs.existsSync(config.seedFile) ? readJson(config.seedFile) : emptyState();
    fs.writeFileSync(file, JSON.stringify(initial, null, 2));
  }
  state = { ...emptyState(), ...readJson(file) };
  return state;
};

const getState = () => state || load();

const persist = () => {
  const file = config.dataFile;
  const snapshot = JSON.stringify(getState(), null, 2);
  writeQueue = writeQueue.then(async () => {
    const tmp = `${file}.tmp`;
    await fs.promises.writeFile(tmp, snapshot);
    await fs.promises.rename(tmp, file);
  });
  return writeQueue;
};

const assertCollection = (name) => {
  if (!COLLECTIONS.includes(name)) throw new Error(`Bilinmeyen koleksiyon: ${name}`);
};

const findAll = (collection) => {
  assertCollection(collection);
  return getState()[collection];
};

const findById = (collection, id) =>
  findAll(collection).find((item) => item.id === Number(id)) || null;

const insert = async (collection, data) => {
  assertCollection(collection);
  const db = getState();
  db.counters[collection] += 1;
  const now = new Date().toISOString();
  const record = { id: db.counters[collection], ...data, createdAt: now, updatedAt: now };
  db[collection].push(record);
  await persist();
  return record;
};

const update = async (collection, id, changes) => {
  const record = findById(collection, id);
  if (!record) return null;
  Object.assign(record, changes, { updatedAt: new Date().toISOString() });
  await persist();
  return record;
};

const remove = async (collection, id) => {
  assertCollection(collection);
  const db = getState();
  const index = db[collection].findIndex((item) => item.id === Number(id));
  if (index === -1) return null;
  const [removed] = db[collection].splice(index, 1);
  await persist();
  return removed;
};

/**
 * Birden fazla kaydı tek seferde güncellemek için (ör. silinen bir
 * kullanıcının görevlerini boşa çıkarmak).
 */
const updateWhere = async (collection, predicate, changes) => {
  const now = new Date().toISOString();
  const matched = findAll(collection).filter(predicate);
  matched.forEach((item) => Object.assign(item, changes, { updatedAt: now }));
  if (matched.length) await persist();
  return matched.length;
};

/**
 * Veriyi seed.json içeriğine geri döndürür (test ve demo için).
 */
const reset = async () => {
  state = fs.existsSync(config.seedFile) ? readJson(config.seedFile) : emptyState();
  await persist();
  return state;
};

module.exports = { load, findAll, findById, insert, update, remove, updateWhere, reset };
