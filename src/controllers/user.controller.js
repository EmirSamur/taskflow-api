const userService = require('../services/user.service');
const taskService = require('../services/task.service');
const { sendSuccess } = require('../utils/response');

// GET /api/users
const getUsers = (req, res) => {
  const { data, meta } = userService.list(req.query);
  sendSuccess(res, { data, meta });
};

// GET /api/users/:id
const getUser = (req, res) => {
  sendSuccess(res, { data: userService.getById(req.params.id) });
};

// GET /api/users/:id/tasks
const getUserTasks = (req, res) => {
  const user = userService.getById(req.params.id);
  const { data, meta } = taskService.list({ ...req.query, assignee: user.username });
  sendSuccess(res, { data, meta });
};

// POST /api/users
const createUser = async (req, res) => {
  const user = await userService.create(req.body);
  sendSuccess(res, { statusCode: 201, message: 'Çalışan oluşturuldu', data: user });
};

// PUT /api/users/:id
const replaceUser = async (req, res) => {
  const user = await userService.replace(req.params.id, req.body);
  sendSuccess(res, { message: 'Çalışan güncellendi', data: user });
};

// PATCH /api/users/:id
const updateUser = async (req, res) => {
  const user = await userService.update(req.params.id, req.body);
  sendSuccess(res, { message: 'Çalışan güncellendi', data: user });
};

// DELETE /api/users/:id
const deleteUser = async (req, res) => {
  const { user, unassignedTasks } = await userService.remove(req.params.id);
  sendSuccess(res, {
    message: `Çalışan silindi. ${unassignedTasks} görev atanmamış duruma getirildi`,
    data: user,
  });
};

module.exports = {
  getUsers,
  getUser,
  getUserTasks,
  createUser,
  replaceUser,
  updateUser,
  deleteUser,
};
