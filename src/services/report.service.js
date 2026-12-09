const db = require('../data/db');
const { isOverdue } = require('./task.service');
const { TASK_STATUSES, TASK_PRIORITIES } = require('../config/constants');

/**
 * Raporlama servisi: görevler üzerinde sayma, gruplama ve özetleme.
 */

const percent = (part, total) => (total ? Math.round((part / total) * 1000) / 10 : 0);

const countBy = (items, key, keys) => {
  const result = Object.fromEntries(keys.map((k) => [k, 0]));
  items.forEach((item) => {
    result[item[key]] = (result[item[key]] || 0) + 1;
  });
  return result;
};

const brief = ({ id, title, priority, assignee, dueDate, completedAt }) => ({
  id,
  title,
  priority,
  assignee,
  dueDate,
  completedAt,
});

const completed = () => {
  const tasks = db.findAll('tasks');
  const done = tasks.filter((t) => t.status === 'completed');
  return {
    count: done.length,
    totalTasks: tasks.length,
    completionRate: percent(done.length, tasks.length),
    tasks: done.map(brief),
  };
};

const pending = () => {
  const tasks = db.findAll('tasks');
  const open = tasks.filter((t) => t.status === 'pending');
  return {
    count: open.length,
    totalTasks: tasks.length,
    byPriority: countBy(open, 'priority', TASK_PRIORITIES),
    tasks: open.map(brief),
  };
};

const summary = () => {
  const tasks = db.findAll('tasks');
  const users = db.findAll('users');
  const projects = db.findAll('projects');
  const byStatus = countBy(tasks, 'status', TASK_STATUSES);

  const byAssignee = users.map((u) => {
    const own = tasks.filter((t) => t.assignee === u.username);
    const done = own.filter((t) => t.status === 'completed').length;
    return {
      username: u.username,
      name: u.name,
      total: own.length,
      completed: done,
      open: own.length - done,
    };
  });

  const byProject = projects.map((p) => {
    const own = tasks.filter((t) => t.projectId === p.id);
    const done = own.filter((t) => t.status === 'completed').length;
    return {
      projectId: p.id,
      name: p.name,
      total: own.length,
      completed: done,
      progress: percent(done, own.length),
    };
  });

  return {
    totals: {
      tasks: tasks.length,
      users: users.length,
      projects: projects.length,
    },
    byStatus,
    byPriority: countBy(tasks, 'priority', TASK_PRIORITIES),
    completionRate: percent(byStatus.completed, tasks.length),
    overdueTasks: tasks.filter(isOverdue).length,
    unassignedTasks: tasks.filter((t) => t.assignee === null).length,
    byAssignee,
    byProject,
    generatedAt: new Date().toISOString(),
  };
};

module.exports = { completed, pending, summary };
