const { Router } = require('express');
const taskRoutes = require('./task.routes');
const userRoutes = require('./user.routes');
const projectRoutes = require('./project.routes');
const reportRoutes = require('./report.routes');
const { sendSuccess } = require('../utils/response');
const pkg = require('../../package.json');

const router = Router();

// API hakkında genel bilgi ve endpoint listesi
router.get('/', (req, res) => {
  sendSuccess(res, {
    message: 'TaskFlow API çalışıyor',
    data: {
      name: 'TaskFlow API',
      version: pkg.version,
      resources: {
        tasks: '/api/tasks',
        users: '/api/users',
        projects: '/api/projects',
        reports: '/api/reports/summary',
        health: '/api/health',
      },
      docs: 'docs/API.md',
    },
  });
});

// Sunucunun ayakta olup olmadığını kontrol etmek için
router.get('/health', (req, res) => {
  sendSuccess(res, {
    data: {
      status: 'ok',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/tasks', taskRoutes);
router.use('/users', userRoutes);
router.use('/projects', projectRoutes);
router.use('/reports', reportRoutes);

module.exports = router;
