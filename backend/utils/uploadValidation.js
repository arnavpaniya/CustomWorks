const fs = require('fs/promises');
const path = require('path');

const signatures = {
  '.png': (b) => b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  '.jpg': (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  '.jpeg': (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  '.pdf': (b) => b.subarray(0, 5).toString('ascii') === '%PDF-',
  '.zip': (b) => b.length >= 4 && b[0] === 0x50 && b[1] === 0x4b && [0x03, 0x05, 0x07].includes(b[2]),
  '.psd': (b) => b.subarray(0, 4).toString('ascii') === '8BPS',
};

async function validateUploadedFile(req, res, next) {
  if (!req.file) return next();
  if (req.file.size > 10 * 1024 * 1024) {
    await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ error: 'File exceeds the 10 MB limit.' });
  }
  const ext = path.extname(path.basename(req.file.originalname || '')).toLowerCase();
  const check = signatures[ext];
  try {
    const handle = await fs.open(req.file.path, 'r');
    const header = Buffer.alloc(16);
    const { bytesRead } = await handle.read(header, 0, header.length, 0);
    await handle.close();
    if (!check || !check(header.subarray(0, bytesRead))) {
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ error: 'Unsupported or invalid file format.' });
    }
    next();
  } catch {
    await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ error: 'Unsupported or invalid file format.' });
  }
}

module.exports = { validateUploadedFile, signatures };
