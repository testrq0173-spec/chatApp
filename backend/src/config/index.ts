import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT ? parseInt(process.env.PORT, 10) : 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'pulse_super_secret_access_key_2026',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'pulse_super_secret_refresh_key_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || 'mock_cloud',
    apiKey: process.env.CLOUDINARY_API_KEY || 'mock_api_key',
    apiSecret: process.env.CLOUDINARY_API_SECRET || 'mock_api_secret',
  },
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/pulse_chat?schema=public',
};
