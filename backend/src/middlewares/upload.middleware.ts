import multer from 'multer';
import { AppError } from './error.middleware';

const storage = multer.memoryStorage();

export const uploadSingleMedia = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max file size
  fileFilter: (_req, file, cb) => {
    // Accept images, videos, audio, pdf, docs
    if (file.mimetype.startsWith('image/') ||
        file.mimetype.startsWith('video/') ||
        file.mimetype.startsWith('audio/') ||
        file.mimetype === 'application/pdf' ||
        file.mimetype.includes('document')) {
      cb(null, true);
    } else {
      cb(new AppError('Invalid file type. Only images, videos, audio, and documents are allowed.', 400));
    }
  },
}).single('file');
