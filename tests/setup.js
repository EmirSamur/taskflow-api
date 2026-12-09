// Testler gerçek veri dosyasını bozmasın diye ayrı bir dosya kullanılır
process.env.DATA_FILE = `data/test-${process.pid}.json`;
process.env.LOG_TO_CONSOLE = 'false';
process.env.LOG_TO_FILE = 'false';
process.env.NODE_ENV = 'test';
