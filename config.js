module.exports = {
  development: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'booking_db',
    user: process.env.DB_USER || 'booking_user',
    password: process.env.DB_PASSWORD || 'booking_password'
  },
  production: {
    host: process.env.DB_HOST || 'postgres',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'booking_db',
    user: process.env.DB_USER || 'booking_user',
    password: process.env.DB_PASSWORD || 'booking_password'
  }
};
