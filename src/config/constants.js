// Sistem genelinde kullanılan sabit değerler

const TASK_STATUSES = ['pending', 'in-progress', 'completed'];

const TASK_PRIORITIES = ['low', 'medium', 'high'];

// Önceliğe göre sıralama yaparken kullanılan ağırlıklar
const PRIORITY_WEIGHT = { low: 1, medium: 2, high: 3 };

const PROJECT_STATUSES = ['active', 'on-hold', 'completed'];

const USER_ROLES = ['developer', 'designer', 'tester', 'manager'];

module.exports = {
  TASK_STATUSES,
  TASK_PRIORITIES,
  PRIORITY_WEIGHT,
  PROJECT_STATUSES,
  USER_ROLES,
};
