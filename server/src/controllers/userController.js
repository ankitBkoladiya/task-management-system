const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const User = require('../models/User');
const { ensureDir } = require('../utils/fs');

exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const userDir = path.join(process.cwd(), 'server', 'uploads', userId);
    await ensureDir(userDir);
    const outPath = path.join(userDir, 'avatar.jpg');

    await sharp(req.file.path).resize(200, 200).toFormat('jpeg').jpeg({ quality: 85 }).toFile(outPath);
    // clean temp original
    await fs.promises.unlink(req.file.path).catch(() => {});

    const publicUrl = `${process.env.SERVER_URL || 'http://localhost:5000'}/uploads/${userId}/avatar.jpg`;
    user.avatarUrl = publicUrl;
    await user.save();

    return res.json({ avatarUrl: publicUrl });
  } catch (e) {
    return res.status(500).json({ message: 'Avatar upload failed' });
  }
};
