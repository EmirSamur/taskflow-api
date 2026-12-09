const config = require('../config');
const AppError = require('./AppError');
const { PRIORITY_WEIGHT } = require('../config/constants');

/**
 * ?page=1&limit=10 parametrelerini okur ve listeyi sayfalar.
 */
const paginate = (items, query) => {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit =
    query.limit === undefined ? config.pagination.defaultLimit : Number(query.limit);

  if (!Number.isInteger(page) || page < 1) {
    throw AppError.badRequest('page pozitif bir tam sayı olmalıdır');
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > config.pagination.maxLimit) {
    throw AppError.badRequest(
      `limit 1 ile ${config.pagination.maxLimit} arasında bir tam sayı olmalıdır`
    );
  }

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;

  return {
    data: items.slice(start, start + limit),
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

/**
 * ?sort=createdAt (artan) veya ?sort=-createdAt (azalan) şeklinde sıralama.
 * Virgülle birden fazla alan verilebilir: ?sort=-priority,createdAt
 */
const sortItems = (items, sortParam, allowedFields) => {
  if (!sortParam) return items;

  const rules = String(sortParam)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((field) => {
      const desc = field.startsWith('-');
      const name = desc ? field.slice(1) : field;
      if (!allowedFields.includes(name)) {
        throw AppError.badRequest(
          `Geçersiz sıralama alanı: "${name}". İzin verilenler: ${allowedFields.join(', ')}`
        );
      }
      return { name, desc };
    });

  const valueOf = (item, field) => {
    const value = item[field];
    if (field === 'priority') return PRIORITY_WEIGHT[value] || 0;
    if (value === null || value === undefined) return null;
    if (typeof value === 'string') return value.toLocaleLowerCase('tr');
    return value;
  };

  return [...items].sort((a, b) => {
    for (const { name, desc } of rules) {
      const va = valueOf(a, name);
      const vb = valueOf(b, name);
      if (va === vb) continue;
      // Boş değerler her zaman sona gider
      if (va === null) return 1;
      if (vb === null) return -1;
      const result = va > vb ? 1 : -1;
      return desc ? -result : result;
    }
    return 0;
  });
};

module.exports = { paginate, sortItems };
