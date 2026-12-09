/**
 * Veriyi başlangıç (örnek) haline döndürür.
 * Kullanım: npm run seed
 */
const db = require('../src/data/db');
const config = require('../src/config');

db.reset().then(() => {
  console.log(`Örnek veriler yüklendi -> ${config.dataFile}`);
});
