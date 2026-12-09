const db = require('../data/db');
const AppError = require('../utils/AppError');
const { paginate, sortItems } = require('../utils/queryHelpers');
const { PROJECT_STATUSES } = require('../config/constants');

const COLLECTION = 'projects';
const SORTABLE_FIELDS = ['name', 'status', 'createdAt'];

const DEFAULTS = { description: null, status: 'active', owner: null };

const checkOwner = ({ owner }) => {
  if (owner === undefined || owner === null) return;
  if (!db.findAll('users').some((u) => u.username === owner)) {
    throw AppError.badRequest(`"${owner}" kullanıcı adına sahip bir çalışan yok`);
  }
};

/**
 * Projeye ait görevlerin özetini hesaplar (ilerleme yüzdesi dahil).
 */
const withStats = (project) => {
  const tasks = db.findAll('tasks').filter((t) => t.projectId === project.id);
  const completed = tasks.filter((t) => t.status === 'completed').length;
  return {
    ...project,
    stats: {
      totalTasks: tasks.length,
      completedTasks: completed,
      progress: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
    },
  };
};

const list = (query = {}) => {
  const { status, sort } = query;
  if (status !== undefined && !PROJECT_STATUSES.includes(status)) {
    throw AppError.badRequest(`status şu değerlerden biri olmalıdır: ${PROJECT_STATUSES.join(', ')}`);
  }
  let projects = db.findAll(COLLECTION);
  if (status) projects = projects.filter((p) => p.status === status);
  const result = paginate(sortItems(projects, sort || 'createdAt', SORTABLE_FIELDS), query);
  result.data = result.data.map(withStats);
  return result;
};

const findOrFail = (id) => {
  const project = db.findById(COLLECTION, id);
  if (!project) throw AppError.notFound(`${id} id'li proje bulunamadı`);
  return project;
};

const getById = (id) => withStats(findOrFail(id));

const create = async (data) => {
  checkOwner(data);
  return db.insert(COLLECTION, { name: data.name, ...DEFAULTS, ...data });
};

const replace = async (id, data) => {
  findOrFail(id);
  checkOwner(data);
  return db.update(COLLECTION, id, { ...DEFAULTS, ...data });
};

const update = async (id, data) => {
  findOrFail(id);
  checkOwner(data);
  return db.update(COLLECTION, id, data);
};

/**
 * Proje silinince ona bağlı görevler silinmez, projeden ayrılır.
 */
const remove = async (id) => {
  const project = findOrFail(id);
  const detachedTasks = await db.updateWhere('tasks', (t) => t.projectId === project.id, {
    projectId: null,
  });
  await db.remove(COLLECTION, id);
  return { project, detachedTasks };
};

module.exports = { list, getById, findOrFail, create, replace, update, remove };
