const { Router } = require('express');
const controller = require('../controllers/project.controller');
const { validate, validateIdParam } = require('../middlewares/validate');
const { projectSchema } = require('../validators/schemas');

const router = Router();

router
  .route('/')
  .get(controller.getProjects)
  .post(validate(projectSchema, 'create'), controller.createProject);

router.get('/:id/tasks', validateIdParam, controller.getProjectTasks);

router
  .route('/:id')
  .all(validateIdParam)
  .get(controller.getProject)
  .put(validate(projectSchema, 'replace'), controller.replaceProject)
  .patch(validate(projectSchema, 'update'), controller.updateProject)
  .delete(controller.deleteProject);

module.exports = router;
