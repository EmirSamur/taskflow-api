const db = require('../data/db');
const AppError = require('../utils/AppError');
const { paginate, sortItems } = require('../utils/queryHelpers');
const { USER_ROLES } = require('../config/constants');

const COLLECTION = 'users';
const SORTABLE_FIELDS = ['name', 'username', 'role', 'createdAt'];

/**
 * Kullanıcı adı ve e-posta benzersiz olmalı.
 * Güncellemede kullanıcının kendi kaydı hariç tutulur.
 */
const ensureUnique = ({ username, email }, exceptId = null) => {
  const others = db.findAll(COLLECTION).filter((u) => u.id !== exceptId);
  if (username && others.some((u) => u.username === username)) {
    throw AppError.conflict(`"${username}" kullanıcı adı zaten kullanılıyor`);
  }
  if (email && others.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw AppError.conflict(`"${email}" e-posta adresi zaten kayıtlı`);
  }
};

const list = (query = {}) => {
  const { role, sort } = query;
  if (role !== undefined && !USER_ROLES.includes(role)) {
    throw AppError.badRequest(`role şu değerlerden biri olmalıdır: ${USER_ROLES.join(', ')}`);
  }
  let users = db.findAll(COLLECTION);
  if (role) users = users.filter((u) => u.role === role);
  return paginate(sortItems(users, sort || 'name', SORTABLE_FIELDS), query);
};

const getById = (id) => {
  const user = db.findById(COLLECTION, id);
  if (!user) throw AppError.notFound(`${id} id'li çalışan bulunamadı`);
  return user;
};

const create = async (data) => {
  ensureUnique(data);
  return db.insert(COLLECTION, { role: 'developer', ...data });
};

/**
 * Kullanıcı adı değişirse, o kişiye atanmış görevler ve
 * sahibi olduğu projeler de yeni kullanıcı adıyla güncellenir.
 */
const applyUpdate = async (id, changes) => {
  const user = getById(id);
  ensureUnique(changes, user.id);
  const oldUsername = user.username;
  const updated = await db.update(COLLECTION, id, changes);

  if (changes.username && changes.username !== oldUsername) {
    await db.updateWhere('tasks', (t) => t.assignee === oldUsername, { assignee: changes.username });
    await db.updateWhere('projects', (p) => p.owner === oldUsername, { owner: changes.username });
  }
  return updated;
};

const replace = async (id, data) => applyUpdate(id, { role: 'developer', ...data });

const update = async (id, data) => applyUpdate(id, data);

/**
 * Çalışan silinince görevleri "atanmamış" duruma düşer,
 * sahibi olduğu projelerin sahibi boşaltılır. Görevler silinmez.
 */
const remove = async (id) => {
  const user = getById(id);
  const unassignedTasks = await db.updateWhere('tasks', (t) => t.assignee === user.username, {
    assignee: null,
  });
  await db.updateWhere('projects', (p) => p.owner === user.username, { owner: null });
  await db.remove(COLLECTION, id);
  return { user, unassignedTasks };
};

module.exports = { list, getById, create, replace, update, remove };
