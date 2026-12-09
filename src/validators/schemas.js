const {
  TASK_STATUSES,
  TASK_PRIORITIES,
  PROJECT_STATUSES,
  USER_ROLES,
} = require('../config/constants');

// Görev (Task) şeması
const taskSchema = {
  title: { type: 'string', required: true, minLength: 3, maxLength: 120 },
  description: { type: 'string', maxLength: 1000, nullable: true },
  status: { type: 'string', enum: TASK_STATUSES },
  priority: { type: 'string', enum: TASK_PRIORITIES },
  assignee: { type: 'string', nullable: true, maxLength: 30 },
  projectId: { type: 'integer', nullable: true },
  dueDate: { type: 'date', nullable: true },
};

// Sadece durum güncellemek için (PATCH /tasks/:id/status)
const taskStatusSchema = {
  status: { type: 'string', required: true, enum: TASK_STATUSES },
};

// Kullanıcı (çalışan) şeması
const userSchema = {
  name: { type: 'string', required: true, minLength: 2, maxLength: 60 },
  username: {
    type: 'string',
    required: true,
    minLength: 3,
    maxLength: 30,
    pattern: /^[a-z0-9._-]+$/,
    patternMessage: 'username sadece küçük harf, rakam, nokta, tire ve alt çizgi içerebilir',
  },
  email: {
    type: 'string',
    required: true,
    maxLength: 100,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    patternMessage: 'email geçerli bir e-posta adresi olmalıdır',
  },
  role: { type: 'string', enum: USER_ROLES },
};

// Proje şeması
const projectSchema = {
  name: { type: 'string', required: true, minLength: 3, maxLength: 80 },
  description: { type: 'string', maxLength: 1000, nullable: true },
  status: { type: 'string', enum: PROJECT_STATUSES },
  owner: { type: 'string', nullable: true, maxLength: 30 },
};

module.exports = { taskSchema, taskStatusSchema, userSchema, projectSchema };
