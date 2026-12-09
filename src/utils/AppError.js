/**
 * Uygulama içinde bilerek fırlatılan hatalar için özel hata sınıfı.
 * statusCode ile birlikte fırlatılır, errorHandler middleware'i
 * bu bilgiyi kullanarak doğru HTTP cevabını döner.
 */
class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }

  static badRequest(message, details) {
    return new AppError(message, 400, details);
  }

  static notFound(message) {
    return new AppError(message, 404);
  }

  static conflict(message) {
    return new AppError(message, 409);
  }
}

module.exports = AppError;
