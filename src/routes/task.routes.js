const { Router } = require('express');
const controller = require('../controllers/task.controller');
const { validate, validateIdParam } = require('../middlewares/validate');
const { taskSchema, taskStatusSchema } = require('../validators/schemas');

const router = Router();

// Not: /search ve /assignee/:username rotaları /:id'den ÖNCE tanımlanmalı,
// aksi halde "search" kelimesi id olarak yorumlanır.
router.get('/search', controller.searchTasks);
router.get('/assignee/:username', controller.getTasksByAssignee);

router
  .route('/')
  .get(controller.getTasks)
  .post(validate(taskSchema, 'create'), controller.createTask);

router.patch(
  '/:id/status',
  validateIdParam,
  validate(taskStatusSchema, 'create'),
  controller.updateTaskStatus
);

router
  .route('/:id')
  .all(validateIdParam)
  .get(controller.getTask)
  .put(validate(taskSchema, 'replace'), controller.replaceTask)
  .patch(validate(taskSchema, 'update'), controller.updateTask)
  .delete(controller.deleteTask);

module.exports = router;
