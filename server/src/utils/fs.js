const fs = require('fs');
const path = require('path');

const ensureDir = async (dir) => {
  await fs.promises.mkdir(dir, { recursive: true });
};

const moveFile = async (src, dest) => {
  await ensureDir(path.dirname(dest));
  await fs.promises.rename(src, dest);
};

module.exports = { ensureDir, moveFile };
