const fs = require('fs');
const path = require('path');
const multer = require('multer');
const AppError = require('../utils/AppError');

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safeBase = path
      .basename(file.originalname, path.extname(file.originalname))
      .replace(/[^a-zA-Z0-9_-]/g, '_');
    cb(null, `${Date.now()}-${safeBase}.csv`);
  },
});

const fileFilter = (req, file, cb) => {
  const isCsvExt = path.extname(file.originalname).toLowerCase() === '.csv';
  const allowedMime = [
    'text/csv',
    'application/csv',
    'application/vnd.ms-excel',
    'text/plain',
  ].includes(file.mimetype);

  if (!isCsvExt && !allowedMime) {
    return cb(new AppError('Only .csv files are supported', 400, 'INVALID_FILE_TYPE'));
  }
  return cb(null, true);
};

const uploadCsvMiddleware = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

module.exports = { uploadCsvMiddleware };
