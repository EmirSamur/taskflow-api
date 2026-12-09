const reportService = require('../services/report.service');
const { sendSuccess } = require('../utils/response');

// GET /api/reports/completed
const getCompleted = (req, res) => sendSuccess(res, { data: reportService.completed() });

// GET /api/reports/pending
const getPending = (req, res) => sendSuccess(res, { data: reportService.pending() });

// GET /api/reports/summary
const getSummary = (req, res) => sendSuccess(res, { data: reportService.summary() });

module.exports = { getCompleted, getPending, getSummary };
