const jwt = require('jsonwebtoken');
const { createClient } = require('redis');

let redisClient;
const getRedis = async () => {
  if (redisClient) return redisClient;
  redisClient = createClient({ url: process.env.REDIS_URL || 'redis://127.0.0.1:6379' });
  redisClient.on('error', (err) => console.error('Redis error:', err));
  await redisClient.connect();
  return redisClient;
};

const auth = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev');

    // Enforce 24h session TTL via Redis
    const r = await getRedis();
    const exists = await r.get(`session:${token}`);
    if (!exists) {
      return res.status(401).json({ message: 'Session expired' });
    }

    req.user = { id: payload.id };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = auth;
