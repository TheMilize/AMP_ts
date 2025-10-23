const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const config = require('./config');
const bookingRoutes = require('./routes/bookings');
const eventRoutes = require('./routes/events');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const pool = new Pool(config[process.env.NODE_ENV || 'development']);

// Test database connection
pool.connect()
  .then(() => console.log('Подключение к базе данных установлено'))
  .catch(err => console.error('Ошибка подключения к базе данных:', err));

// Routes
app.use('/api/bookings', bookingRoutes(pool));
app.use('/api/events', eventRoutes(pool));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Внутренняя ошибка сервера',
    message: err.message 
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Эндпоинт не найден' });
});

app.listen(port, () => {
  console.log(`Сервер запущен на порту ${port}`);
  console.log(`Health check: http://localhost:${port}/health`);
});
