const express = require('express');
const cors = require('cors');
const logger = require('./middlewares/logger');
const { notFound, errorHandler } = require('./middlewares/errorHandler');
const routes = require('./routes');

const app = express();

// Middleware sırası önemlidir: önce logger, sonra gövde okuma, en son rotalar
app.use(logger);
app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => res.redirect('/api'));
app.use('/api', routes);

// Hiçbir rotaya uymayan istekler ve hatalar
app.use(notFound);
app.use(errorHandler);

module.exports = app;
