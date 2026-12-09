const { Router } = require('express');
const controller = require('../controllers/user.controller');
const { validate, validateIdParam } = require('../middlewares/validate');
const { userSchema } = require('../validators/schemas');

const router = Router();

router
  .route('/')
  .get(controller.getUsers)
  .post(validate(userSchema, 'create'), controller.createUser);

router.get('/:id/tasks', validateIdParam, controller.getUserTasks);

router
  .route('/:id')
  .all(validateIdParam)
  .get(controller.getUser)
  .put(validate(userSchema, 'replace'), controller.replaceUser)
  .patch(validate(userSchema, 'update'), controller.updateUser)
  .delete(controller.deleteUser);

module.exports = router;
