import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.routes';
import chatRoutes from './routes/chat.routes';
import groupRoutes from './routes/group.routes';
import { uploadSingleMedia } from './middlewares/upload.middleware';
import { mediaService } from './services/media.service';
import { errorHandler } from './middlewares/error.middleware';
import { config } from './config';

export const createApp = (): Application => {
  const app: Application = express();

  // Security Middlewares
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin, credentials: true }));

  // Rate Limiting
  // const limiter = rateLimit({
  //   windowMs: 15 * 60 * 1000,
  //   max: 200,
  //   message: { success: false, message: 'Too many requests, please try again later.' },
  // });
  // app.use(limiter);

  // Body Parsing & Logging
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  if (config.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  // Health check API
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'OK', uptime: process.uptime(), timestamp: new Date() });
  });

  // REST API Routes
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/chats', chatRoutes);
  app.use('/api/v1/groups', groupRoutes);

  // Media Upload Endpoint
  app.post('/api/v1/media/upload', uploadSingleMedia, async (req, res, next) => {
    try {
      if (!req.file) {
        res.status(400).json({ success: false, message: 'No file provided' });
        return;
      }
      const media = await mediaService.uploadMedia(req.file.buffer);
      res.status(200).json({ success: true, data: media });
    } catch (err) {
      next(err);
    }
  });

  // Global Error Handler
  app.use(errorHandler);

  return app;
};
