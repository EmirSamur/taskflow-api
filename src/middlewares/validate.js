const AppError = require('../utils/AppError');

/**
 * Validation middleware
 *
 * Gelen isteğin gövdesini (req.body) verilen şemaya göre kontrol eder.
 * Hata varsa 400 Bad Request ile her alan için açıklayıcı mesaj döner.
 *
 * Şema örneği:
 *   title: { type: 'string', required: true, minLength: 3, maxLength: 120 }
 *   priority: { type: 'string', enum: ['low', 'medium', 'high'] }
 *
 * Desteklenen tipler: string, integer, date, boolean
 *
 * mode:
 *   'create'  -> zorunlu alanlar kontrol edilir (POST)
 *   'replace' -> zorunlu alanlar kontrol edilir (PUT)
 *   'update'  -> sadece gönderilen alanlar kontrol edilir (PATCH)
 */

const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const checkField = (field, rule, value) => {
  if (value === null) {
    return rule.nullable ? null : `${field} boş (null) olamaz`;
  }

  switch (rule.type) {
    case 'string': {
      if (typeof value !== 'string') return `${field} metin (string) olmalıdır`;
      const trimmed = value.trim();
      if (rule.required && trimmed.length === 0) return `${field} boş bırakılamaz`;
      if (rule.minLength && trimmed.length < rule.minLength) {
        return `${field} en az ${rule.minLength} karakter olmalıdır`;
      }
      if (rule.maxLength && trimmed.length > rule.maxLength) {
        return `${field} en fazla ${rule.maxLength} karakter olabilir`;
      }
      if (rule.pattern && !rule.pattern.test(trimmed)) {
        return rule.patternMessage || `${field} geçerli formatta değil`;
      }
      break;
    }
    case 'integer':
      if (!Number.isInteger(value) || value < 1) return `${field} pozitif bir tam sayı olmalıdır`;
      break;
    case 'boolean':
      if (typeof value !== 'boolean') return `${field} true veya false olmalıdır`;
      break;
    case 'date':
      if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
        return `${field} geçerli bir tarih olmalıdır (ör. 2026-12-31)`;
      }
      break;
    default:
      return `${field} için tanımsız kural`;
  }

  if (rule.enum && !rule.enum.includes(value)) {
    return `${field} şu değerlerden biri olmalıdır: ${rule.enum.join(', ')}`;
  }

  return null;
};

const validate = (schema, mode = 'create') => (req, res, next) => {
  const body = req.body;

  if (!isPlainObject(body)) {
    return next(AppError.badRequest('İstek gövdesi geçerli bir JSON nesnesi olmalıdır'));
  }

  const errors = [];

  // Şemada olmayan alanların gönderilmesini engelle (ör. id, createdAt)
  const unknown = Object.keys(body).filter((key) => !schema[key]);
  unknown.forEach((key) => errors.push({ field: key, message: `${key} alanı kabul edilmiyor` }));

  if (mode === 'update' && Object.keys(body).length === 0) {
    return next(AppError.badRequest('Güncellemek için en az bir alan gönderilmelidir'));
  }

  for (const [field, rule] of Object.entries(schema)) {
    const present = Object.prototype.hasOwnProperty.call(body, field);

    if (!present) {
      if (rule.required && mode !== 'update') {
        errors.push({ field, message: `${field} alanı zorunludur` });
      }
      continue;
    }

    const message = checkField(field, rule, body[field]);
    if (message) errors.push({ field, message });
  }

  if (errors.length) {
    return next(AppError.badRequest('Doğrulama hatası', errors));
  }

  // Metin alanlarının başındaki/sonundaki boşlukları temizle
  const clean = {};
  for (const [field, value] of Object.entries(body)) {
    clean[field] = typeof value === 'string' ? value.trim() : value;
  }
  req.body = clean;

  return next();
};

/**
 * URL'deki :id parametresinin pozitif tam sayı olduğunu kontrol eder.
 */
const validateIdParam = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return next(AppError.badRequest(`Geçersiz id: "${req.params.id}". id pozitif bir tam sayı olmalıdır`));
  }
  return next();
};

module.exports = { validate, validateIdParam };
