import express from 'express';
import cors from 'cors';

import { isDatabaseConnected } from './config/db.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import usersRouter from './routes/users.js';
import ticketsRouter from './routes/tickets.js';

const app = express();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (
        process.env.NODE_ENV !== 'production' &&
        /^https?:\/\/localhost:\d+$/.test(origin)
      ) {
        callback(null, true);
        return;
      }

      const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
      callback(null, origin === clientUrl);
    },
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({
    data: {
      status: 'ok',
      database: isDatabaseConnected() ? 'connected' : 'disconnected',
    },
  });
});

app.use('/api/users', usersRouter);
app.use('/api/tickets', ticketsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
