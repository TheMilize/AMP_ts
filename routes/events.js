const express = require('express');

const router = express.Router();

// GET /api/events - Получить все события
router.get('/', async (req, res) => {
  try {
    const result = await req.app.locals.pool.query(`
      SELECT 
        e.id,
        e.name,
        e.total_seats,
        COUNT(b.id) as booked_seats,
        (e.total_seats - COUNT(b.id)) as available_seats
      FROM events e
      LEFT JOIN bookings b ON e.id = b.event_id
      GROUP BY e.id, e.name, e.total_seats
      ORDER BY e.id
    `);

    res.json({
      events: result.rows
    });
  } catch (err) {
    console.error('Ошибка при получении событий:', err);
    res.status(500).json({
      error: 'Внутренняя ошибка сервера',
      message: err.message
    });
  }
});

// GET /api/events/:id - Получить конкретное событие
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await req.app.locals.pool.query(`
      SELECT 
        e.id,
        e.name,
        e.total_seats,
        COUNT(b.id) as booked_seats,
        (e.total_seats - COUNT(b.id)) as available_seats
      FROM events e
      LEFT JOIN bookings b ON e.id = b.event_id
      WHERE e.id = $1
      GROUP BY e.id, e.name, e.total_seats
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Событие не найдено',
        event_id: id
      });
    }

    res.json({
      event: result.rows[0]
    });
  } catch (err) {
    console.error('Ошибка при получении события:', err);
    res.status(500).json({
      error: 'Внутренняя ошибка сервера',
      message: err.message
    });
  }
});

module.exports = (pool) => {
  return (req, res, next) => {
    req.app.locals.pool = pool;
    return router(req, res, next);
  };
};
