const projectService = require('../services/project.service');
const taskService = require('../services/task.service');
const { sendSuccess } = require('../utils/response');

// GET /api/projects
const getProjects = (req, res) => {
  const { data, meta } = projectService.list(req.query);
  sendSuccess(res, { data, meta });
};

// GET /api/projects/:id
const getProject = (req, res) => {
  sendSuccess(res, { data: projectService.getById(req.params.id) });
};

// GET /api/projects/:id/tasks
const getProjectTasks = (req, res) => {
  const project = projectService.findOrFail(req.params.id);
  const { data, meta } = taskService.list({ ...req.query, projectId: project.id });
  sendSuccess(res, { data, meta });
};

// POST /api/projects
const createProject = async (req, res) => {
  const project = await projectService.create(req.body);
  sendSuccess(res, { statusCode: 201, message: 'Proje oluşturuldu', data: project });
};

// PUT /api/projects/:id
const replaceProject = async (req, res) => {
  const project = await projectService.replace(req.params.id, req.body);
  sendSuccess(res, { message: 'Proje güncellendi', data: project });
};

// PATCH /api/projects/:id
const updateProject = async (req, res) => {
  const project = await projectService.update(req.params.id, req.body);
  sendSuccess(res, { message: 'Proje güncellendi', data: project });
};

// DELETE /api/projects/:id
const deleteProject = async (req, res) => {
  const { project, detachedTasks } = await projectService.remove(req.params.id);
  sendSuccess(res, {
    message: `Proje silindi. ${detachedTasks} görev projeden ayrıldı`,
    data: project,
  });
};

module.exports = {
  getProjects,
  getProject,
  getProjectTasks,
  createProject,
  replaceProject,
  updateProject,
  deleteProject,
};
