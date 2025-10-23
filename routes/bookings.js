const express = require('express');
const Joi = require('joi');

const router = express.Router();

// Схема валидации для бронирования
const bookingSchema = Joi.object({
  event_id: Joi.number().integer().positive().required(),
  user_id: Joi.string().min(1).max(255).required()
});

// POST /api/bookings/reserve - Бронирование места
router.post('/reserve', async (req, res) => {
  const client = await req.app.locals.pool.connect();
  
  try {
    // Валидация входных данных
    const { error, value } = bookingSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Ошибка валидации',
        details: error.details[0].message
      });
    }

    const { event_id, user_id } = value;

    await client.query('BEGIN');

    // Проверяем существование события
    const eventResult = await client.query(
      'SELECT id, name, total_seats FROM events WHERE id = $1',
      [event_id]
    );

    if (eventResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        error: 'Событие не найдено',
        event_id: event_id
      });
    }

    const event = eventResult.rows[0];

    // Проверяем, не забронировал ли уже пользователь это событие
    const existingBooking = await client.query(
      'SELECT id FROM bookings WHERE event_id = $1 AND user_id = $2',
      [event_id, user_id]
    );

    if (existingBooking.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        error: 'Пользователь уже забронировал место на это событие',
        event_id: event_id,
        user_id: user_id
      });
    }

    // Подсчитываем количество уже забронированных мест
    const bookedSeatsResult = await client.query(
      'SELECT COUNT(*) as booked_count FROM bookings WHERE event_id = $1',
      [event_id]
    );

    const bookedSeats = parseInt(bookedSeatsResult.rows[0].booked_count);

    // Проверяем, есть ли свободные места
    if (bookedSeats >= event.total_seats) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        error: 'Нет свободных мест',
        event_name: event.name,
        total_seats: event.total_seats,
        booked_seats: bookedSeats
      });
    }

    // Создаем бронирование
    const bookingResult = await client.query(
      'INSERT INTO bookings (event_id, user_id) VALUES ($1, $2) RETURNING id, created_at',
      [event_id, user_id]
    );

    await client.query('COMMIT');

    const booking = bookingResult.rows[0];

    res.status(201).json({
      message: 'Место успешно забронировано',
      booking: {
        id: booking.id,
        event_id: event_id,
        user_id: user_id,
        created_at: booking.created_at
      },
      event: {
        id: event.id,
        name: event.name,
        total_seats: event.total_seats,
        available_seats: event.total_seats - bookedSeats - 1
      }
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Ошибка при создании бронирования:', err);
    
    // Проверяем, если это ошибка уникальности (дублирование)
    if (err.code === '23505') {
      return res.status(409).json({
        error: 'Пользователь уже забронировал место на это событие',
        event_id: req.body.event_id,
        user_id: req.body.user_id
      });
    }

    res.status(500).json({
      error: 'Внутренняя ошибка сервера',
      message: err.message
    });
  } finally {
    client.release();
  }
});

// GET /api/bookings - Получить все бронирования
router.get('/', async (req, res) => {
  try {
    const result = await req.app.locals.pool.query(`
      SELECT 
        b.id,
        b.event_id,
        b.user_id,
        b.created_at,
        e.name as event_name,
        e.total_seats
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      ORDER BY b.created_at DESC
    `);

    res.json({
      bookings: result.rows
    });
  } catch (err) {
    console.error('Ошибка при получении бронирований:', err);
    res.status(500).json({
      error: 'Внутренняя ошибка сервера',
      message: err.message
    });
  }
});

// GET /api/bookings/user/:user_id - Получить бронирования пользователя
router.get('/user/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    
    const result = await req.app.locals.pool.query(`
      SELECT 
        b.id,
        b.event_id,
        b.user_id,
        b.created_at,
        e.name as event_name,
        e.total_seats
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC
    `, [user_id]);

    res.json({
      user_id: user_id,
      bookings: result.rows
    });
  } catch (err) {
    console.error('Ошибка при получении бронирований пользователя:', err);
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
