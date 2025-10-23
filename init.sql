-- Создание таблицы events
CREATE TABLE IF NOT EXISTS events (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    total_seats INTEGER NOT NULL
);

-- Создание таблицы bookings
CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- Создание уникального индекса для предотвращения дублирования бронирований
CREATE UNIQUE INDEX IF NOT EXISTS unique_booking 
ON bookings(event_id, user_id);

-- Вставка тестовых данных
INSERT INTO events (name, total_seats) VALUES 
('Конференция по веб-разработке', 100),
('Мастер-класс по Node.js', 50),
('Встреча разработчиков', 200)
ON CONFLICT DO NOTHING;
