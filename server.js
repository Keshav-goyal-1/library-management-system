const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const app = express();

// Middleware
// Configure CORS to allow frontend origins. Read allowed client URL from
// environment or fall back to common localhost ports used in development.
// During local development we allow any localhost origin (any port) so the
// React/Vite dev server can run on different ports (3000, 5001, 5173, etc.).
const allowedClientFromEnv = process.env.CLIENT_URL;

app.use(cors({
  origin: function(origin, callback) {
    // Allow non-browser requests (like curl, Postman) where origin is undefined
    if (!origin) return callback(null, true);

    // Allow explicit client URL from env
    if (allowedClientFromEnv && origin === allowedClientFromEnv) {
      return callback(null, true);
    }

    // Allow any http(s)://localhost:PORT or 127.0.0.1:PORT during development
    const localhostRegex = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
    if (localhostRegex.test(origin)) {
      return callback(null, true);
    }

    // Otherwise block
    return callback(new Error('CORS policy: Origin not allowed'));
  },
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/test';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => {
  console.error('MongoDB connection error:', err);
  console.log('Trying to connect to MongoDB...');
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/books', require('./routes/books'));
app.use('/api/users', require('./routes/users'));
app.use('/api/borrow', require('./routes/borrow'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
