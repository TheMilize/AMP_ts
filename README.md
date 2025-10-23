# Система бронирования мероприятий

Простое API для бронирования мест на мероприятия с веб-интерфейсом.

## Что это

- API для бронирования мест на события
- Один пользователь не может забронировать одно событие дважды
- Веб-интерфейс для тестирования
- База данных PostgreSQL

## Технологии

- Node.js + Express
- PostgreSQL
- HTML + JavaScript (фронтенд)
- Docker

## Быстрый запуск

1. Убедитесь что у вас установлен Docker и Docker Compose

2. Клонируйте проект и запустите:
```bash
git clone <repository-url>
cd AMP_ts
docker-compose up --build
```

3. Откройте в браузере:
- **Веб-интерфейс**: http://localhost:8080
- **API**: http://localhost:3000

## Как пользоваться

### Через веб-интерфейс (http://localhost:8080)
1. Выберите событие из списка
2. Введите ID пользователя (например: user123)
3. Нажмите "Забронировать место"

### Через API

**Бронирование места:**
```bash
curl -X POST http://localhost:3000/api/bookings/reserve \
  -H "Content-Type: application/json" \
  -d '{"event_id": 1, "user_id": "user123"}'
```

**Получить список событий:**
```bash
curl http://localhost:3000/api/events
```

**Получить все бронирования:**
```bash
curl http://localhost:3000/api/bookings
```

## API Endpoints

- `POST /api/bookings/reserve` - забронировать место
- `GET /api/events` - список событий
- `GET /api/bookings` - все бронирования
- `GET /api/bookings/user/:user_id` - бронирования пользователя
- `GET /health` - проверка работы API

## Тестовые данные

При запуске создаются 3 события:
- Конференция по веб-разработке (100 мест)
- Мастер-класс по Node.js (50 мест)  
- Встреча разработчиков (200 мест)

## Остановка

```bash
docker-compose down
```

## Структура проекта

```
├── server.js              # Основной сервер
├── routes/                # API маршруты
├── config.js              # Конфигурация БД
├── init.sql               # Инициализация БД
├── frontend/              # Веб-интерфейс
└── docker-compose.yml     # Docker конфигурация
```
