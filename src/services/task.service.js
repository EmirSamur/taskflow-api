const db = require('../data/db');
const AppError = require('../utils/AppError');
const { paginate, sortItems } = require('../utils/queryHelpers');
const { TASK_STATUSES, TASK_PRIORITIES } = require('../config/constants');

const COLLECTION = 'tasks';
const SORTABLE_FIELDS = ['createdAt', 'updatedAt', 'dueDate', 'priority', 'title', 'status'];

const DEFAULTS = {
  description: null,
  status: 'pending',
  priority: 'medium',
  assignee: null,
  projectId: null,
  dueDate: null,
};

// ---------- Yardımcı fonksiyonlar ----------

const isOverdue = (task) =>
  task.status !== 'completed' && task.dueDate !== null && new Date(task.dueDate) < new Date();

/**
 * Atanan kişi ve proje gerçekten var mı kontrol eder.
 */
const checkReferences = ({ assignee, projectId }) => {
  if (assignee !== undefined && assignee !== null) {
    const user = db.findAll('users').find((u) => u.username === assignee);
    if (!user) throw AppError.badRequest(`"${assignee}" kullanıcı adına sahip bir çalışan yok`);
  }
  if (projectId !== undefined && projectId !== null) {
    if (!db.findById('projects', projectId)) {
      throw AppError.badRequest(`${projectId} id'li bir proje yok`);
    }
  }
};

/**
 * Durum "completed" olduğunda tamamlanma zamanını kaydeder,
 * başka bir duruma geçerse temizler.
 */
const completedAtFor = (task, newStatus) => {
  if (newStatus === undefined || newStatus === task.status) return {};
  return { completedAt: newStatus === 'completed' ? new Date().toISOString() : null };
};

const ensureOneOf = (name, value, allowed) => {
  if (value !== undefined && !allowed.includes(value)) {
    throw AppError.badRequest(`${name} şu değerlerden biri olmalıdır: ${allowed.join(', ')}`);
  }
};

// ---------- Servis fonksiyonları ----------

/**
 * Görevleri listeler. Desteklenen query parametreleri:
 * status, priority, assignee, projectId, overdue=true, sort, page, limit
 */
const list = (query = {}) => {
  const { status, priority, assignee, projectId, overdue, sort } = query;

  ensureOneOf('status', status, TASK_STATUSES);
  ensureOneOf('priority', priority, TASK_PRIORITIES);
  if (overdue !== undefined && !['true', 'false'].includes(overdue)) {
    throw AppError.badRequest('overdue true veya false olmalıdır');
  }

  let tasks = db.findAll(COLLECTION);

  if (status) tasks = tasks.filter((t) => t.status === status);
  if (priority) tasks = tasks.filter((t) => t.priority === priority);
  if (assignee) tasks = tasks.filter((t) => t.assignee === assignee);
  if (projectId) tasks = tasks.filter((t) => t.projectId === Number(projectId));
  if (overdue === 'true') tasks = tasks.filter(isOverdue);
  if (overdue === 'false') tasks = tasks.filter((t) => !isOverdue(t));

  tasks = sortItems(tasks, sort || 'createdAt', SORTABLE_FIELDS);
  return paginate(tasks, query);
};

/**
 * Başlık ve açıklamada anahtar kelime arar (büyük/küçük harf duyarsız).
 */
const search = (query = {}) => {
  const keyword = (query.keyword || '').trim();
  if (!keyword) throw AppError.badRequest('Arama için keyword parametresi zorunludur');

  const needle = keyword.toLocaleLowerCase('tr');
  const matches = db
    .findAll(COLLECTION)
    .filter((t) =>
      [t.title, t.description].some((text) => text && text.toLocaleLowerCase('tr').includes(needle))
    );

  const result = paginate(sortItems(matches, query.sort || 'createdAt', SORTABLE_FIELDS), query);
  result.meta.keyword = keyword;
  return result;
};

const listByAssignee = (username, query = {}) => {
  const user = db.findAll('users').find((u) => u.username === username);
  if (!user) throw AppError.notFound(`"${username}" kullanıcı adına sahip bir çalışan bulunamadı`);
  return list({ ...query, assignee: username });
};

const getById = (id) => {
  const task = db.findById(COLLECTION, id);
  if (!task) throw AppError.notFound(`${id} id'li görev bulunamadı`);
  return task;
};

const create = async (data) => {
  checkReferences(data);
  const task = { title: data.title, ...DEFAULTS, ...data };
  task.completedAt = task.status === 'completed' ? new Date().toISOString() : null;
  return db.insert(COLLECTION, task);
};

/**
 * PUT: Görevin tamamını değiştirir. Gönderilmeyen alanlar varsayılana döner.
 */
const replace = async (id, data) => {
  const task = getById(id);
  checkReferences(data);
  const next = { ...DEFAULTS, ...data };
  return db.update(COLLECTION, id, { ...next, ...completedAtFor(task, next.status) });
};

/**
 * PATCH: Sadece gönderilen alanları günceller.
 */
const update = async (id, data) => {
  const task = getById(id);
  checkReferences(data);
  return db.update(COLLECTION, id, { ...data, ...completedAtFor(task, data.status) });
};

const updateStatus = async (id, status) => update(id, { status });

const remove = async (id) => {
  getById(id);
  return db.remove(COLLECTION, id);
};

module.exports = {
  list,
  search,
  listByAssignee,
  getById,
  create,
  replace,
  update,
  updateStatus,
  remove,
  isOverdue,
};
