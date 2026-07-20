import http from 'http';
import { createApp } from './app';
import { config } from './config';
import { logger } from './utils/logger';
import { SocketManager } from './sockets/socket.manager';

const app = createApp();
const server = http.createServer(app);

// Initialize Socket.IO
export const socketManager = new SocketManager(server);

server.listen(config.port, () => {
  logger.info(`🚀 Pulse Chat Backend running on port ${config.port} in ${config.nodeEnv} mode`);
});

// Graceful Shutdown
const gracefulShutdown = () => {
  logger.info('Received shutdown signal. Closing HTTP server and Socket connections...');
  server.close(() => {
    logger.info('HTTP server closed.');
    process.exit(0);
  });
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
