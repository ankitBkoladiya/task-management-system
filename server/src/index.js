require('dotenv').config();
const http = require('http');
const path = require('path');
const app = require('./modules/app');
const { connectMongo } = require('./modules/config/db');
const { scheduleDailyReminders } = require('./jobs/reminder');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await connectMongo();

    const server = http.createServer(app);

    // Socket.io setup
    const { Server } = require('socket.io');
    const io = new Server(server, {
      cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        credentials: true,
      },
    });

    app.set('io', io);

    io.on('connection', (socket) => {
      // placeholder events
      socket.on('disconnect', () => {});
    });

    server.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

    // Schedule cron jobs
    scheduleDailyReminders();
  } catch (err) {
    console.error('Fatal startup error:', err);
    process.exit(1);
  }
})();
