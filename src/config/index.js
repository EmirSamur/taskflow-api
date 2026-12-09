const path = require('path');
require('dotenv').config({ quiet: true });

const rootDir = path.resolve(__dirname, '..', '..');

const config = {
  port: Number(process.env.PORT) || 3000,
  env: process.env.NODE_ENV || 'development',
  dataFile: process.env.DATA_FILE
    ? path.resolve(rootDir, process.env.DATA_FILE)
    : path.join(rootDir, 'data', 'db.json'),
  seedFile: path.join(rootDir, 'data', 'seed.json'),
  logFile: process.env.LOG_FILE
    ? path.resolve(rootDir, process.env.LOG_FILE)
    : path.join(rootDir, 'logs', 'access.log'),
  logToFile: process.env.LOG_TO_FILE !== 'false',
  logToConsole: process.env.LOG_TO_CONSOLE !== 'false',
  pagination: {
    defaultLimit: 10,
    maxLimit: 100,
  },
};

module.exports = config;
