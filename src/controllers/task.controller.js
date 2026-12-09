const taskService = require('../services/task.service');
const { sendSuccess } = require('../utils/response');

// GET /api/tasks
const getTasks = (req, res) => {
  const { data, meta } = taskService.list(req.query);
  sendSuccess(res, { data, meta });
};

// GET /api/tasks/search?keyword=...
const searchTasks = (req, res) => {
  const { data, meta } = taskService.search(req.query);
  sendSuccess(res, { data, meta });
};

// GET /api/tasks/assignee/:username
const getTasksByAssignee = (req, res) => {
  const { data, meta } = taskService.listByAssignee(req.params.username, req.query);
  sendSuccess(res, { data, meta });
};

// GET /api/tasks/:id
const getTask = (req, res) => {
  sendSuccess(res, { data: taskService.getById(req.params.id) });
};

// POST /api/tasks
const createTask = async (req, res) => {
  const task = await taskService.create(req.body);
  sendSuccess(res, { statusCode: 201, message: 'Görev oluşturuldu', data: task });
};

// PUT /api/tasks/:id
const replaceTask = async (req, res) => {
  const task = await taskService.replace(req.params.id, req.body);
  sendSuccess(res, { message: 'Görev güncellendi', data: task });
};

// PATCH /api/tasks/:id
const updateTask = async (req, res) => {
  const task = await taskService.update(req.params.id, req.body);
  sendSuccess(res, { message: 'Görev güncellendi', data: task });
};

// PATCH /api/tasks/:id/status
const updateTaskStatus = async (req, res) => {
  const task = await taskService.updateStatus(req.params.id, req.body.status);
  sendSuccess(res, { message: `Görev durumu "${task.status}" olarak güncellendi`, data: task });
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  const task = await taskService.remove(req.params.id);
  sendSuccess(res, { message: 'Görev silindi', data: task });
};

module.exports = {
  getTasks,
  searchTasks,
  getTasksByAssignee,
  getTask,
  createTask,
  replaceTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
