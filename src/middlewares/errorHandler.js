const AppError = require('../utils/AppError');
const config = require('../config');

/**
 * Tanımlı olmayan bir endpoint'e istek gelirse 404 döner.
 */
const notFound = (req, res, next) => {
  next(AppError.notFound(`Endpoint bulunamadı: ${req.method} ${req.originalUrl}`));
};

/**
 * Merkezi hata yakalayıcı. Tüm hatalar buraya düşer ve
 * aynı formatta cevaplanır:
 * { success: false, error: { message, details? } }
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Bozuk JSON gövdesi (express.json() hatası)
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: { message: 'İstek gövdesi geçerli bir JSON değil' },
    });
  }

  if (err instanceof AppError) {
    const error = { message: err.message };
    if (err.details) error.details = err.details;
    return res.status(err.statusCode).json({ success: false, error });
  }

  // Beklenmeyen hata: detayını sadece sunucu loguna yaz, kullanıcıya gösterme
  console.error(err);
  const error = { message: 'Sunucuda beklenmeyen bir hata oluştu' };
  if (config.env === 'development') error.debug = err.message;
  return res.status(500).json({ success: false, error });
};

module.exports = { notFound, errorHandler };
