/**
 * Tüm başarılı cevaplar aynı formatta döner:
 * { success: true, message?, data, meta? }
 */
const sendSuccess = (res, { statusCode = 200, message, data, meta } = {}) => {
  const body = { success: true };
  if (message) body.message = message;
  if (data !== undefined) body.data = data;
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
};

module.exports = { sendSuccess };
