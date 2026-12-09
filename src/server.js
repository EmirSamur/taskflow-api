const app = require('./app');
const config = require('./config');
const db = require('./data/db');

// Veri dosyasını yükle (yoksa seed verisinden oluşturulur)
db.load();

const server = app.listen(config.port, () => {
  console.log(`TaskFlow API http://localhost:${config.port}/api adresinde çalışıyor`);
});

// Ctrl+C ile kapatıldığında açık bağlantıları düzgünce kapat
const shutdown = () => {
  console.log('\nSunucu kapatılıyor...');
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
