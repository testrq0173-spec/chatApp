import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config';
import { logger } from '../utils/logger';

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
});

export interface UploadedMediaResponse {
  url: string;
  publicId: string;
  format: string;
  bytes: number;
}

export class MediaService {
  async uploadMedia(fileBuffer: Buffer, folder: string = 'pulse_chat_uploads'): Promise<UploadedMediaResponse> {
    return new Promise((resolve, reject) => {
      // Mock / fallback if Cloudinary credentials are mock
      if (config.cloudinary.cloudName === 'mock_cloud') {
        logger.info('[Cloudinary] Using fallback mock Cloudinary upload URL');
        return resolve({
          url: `https://res.cloudinary.com/pulse_demo/image/upload/v1700000000/media_${Date.now()}.png`,
          publicId: `media_${Date.now()}`,
          format: 'png',
          bytes: fileBuffer.length,
        });
      }

      const uploadStream = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'auto' },
        (error, result) => {
          if (error || !result) {
            logger.error('Cloudinary Upload Error: %o', error);
            return reject(error || new Error('Upload failed'));
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            format: result.format,
            bytes: result.bytes,
          });
        }
      );
      uploadStream.end(fileBuffer);
    });
  }
}

export const mediaService = new MediaService();
