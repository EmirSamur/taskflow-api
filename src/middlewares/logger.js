const fs = require('fs');
const path = require('path');
const config = require('../config');

/**
 * Logger middleware
 *
 * Gelen her isteği; zaman damgası, HTTP metodu, endpoint, cevap durum kodu
 * ve işlem süresi ile birlikte hem konsola hem de logs/access.log dosyasına yazar.
 *
 * Örnek satır:
 * [2026-12-09T11:20:31.512Z] GET /api/tasks?status=completed 200 - 3.41 ms
 */

let stream = null;

const getStream = () => {
  if (!stream) {
    fs.mkdirSync(path.dirname(config.logFile), { recursive: true });
    stream = fs.createWriteStream(config.logFile, { flags: 'a' });
  }
  return stream;
};

const COLORS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

const colorForStatus = (status) => {
  if (status >= 500) return COLORS.red;
  if (status >= 400) return COLORS.yellow;
  return COLORS.green;
};

const logger = (req, res, next) => {
  const start = process.hrtime.bigint();
  const timestamp = new Date().toISOString();

  // Cevap gönderildiğinde çalışır, böylece durum kodu ve süre de kaydedilir
  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const { method, originalUrl } = req;
    const status = res.statusCode;
    const line = `[${timestamp}] ${method} ${originalUrl} ${status} - ${durationMs.toFixed(2)} ms`;

    if (config.logToConsole) {
      const color = colorForStatus(status);
      console.log(
        `${COLORS.cyan}[${timestamp}]${COLORS.reset} ${method} ${originalUrl} ` +
          `${color}${status}${COLORS.reset} - ${durationMs.toFixed(2)} ms`
      );
    }

    if (config.logToFile) {
      getStream().write(`${line}\n`);
    }
  });

  next();
};

module.exports = logger;
