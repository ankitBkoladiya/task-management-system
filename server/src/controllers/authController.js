const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createClient } = require('redis');

let redisClient;
const getRedis = async () => {
  if (redisClient) return redisClient;
  redisClient = createClient({ url: process.env.REDIS_URL || 'redis://127.0.0.1:6379' });
  redisClient.on('error', (err) => console.error('Redis error:', err));
  await redisClient.connect();
  return redisClient;
};

const sign = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' });

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password });
    const token = sign(user);

    // Create 24h session in Redis
    try {
      const r = await getRedis();
      await r.set(`session:${token}`, String(user._id), { EX: 60 * 60 * 24 });
    } catch (_) {}

    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl } });
  } catch (e) {
    res.status(500).json({ message: 'Registration failed' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = sign(user);

    // Create/refresh 24h session in Redis
    try {
      const r = await getRedis();
      await r.set(`session:${token}`, String(user._id), { EX: 60 * 60 * 24 });
    } catch (_) {}

    res.json({ token, user: { id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl } });
  } catch (e) {
    res.status(500).json({ message: 'Login failed' });
  }
};

exports.me = async (req, res) => {
  try {
    // Sliding TTL: refresh session if token present
    try {
      const header = req.headers.authorization || '';
      const token = header.startsWith('Bearer ') ? header.slice(7) : null;
      if (token) {
        const r = await getRedis();
        await r.expire(`session:${token}`, 60 * 60 * 24);
      }
    } catch (_) {}

    const user = await User.findById(req.user.id);
    res.json({ user: { id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl } });
  } catch (e) {
    res.status(500).json({ message: 'Failed to fetch user' });
  }
};
