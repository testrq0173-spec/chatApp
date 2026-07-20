import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { SOCKET_EVENTS } from '../constants/events';
import { verifyAccessToken } from '../utils/jwt';
import { logger } from '../utils/logger';

export interface AuthenticatedSocket extends Socket {
  userId?: string;
  email?: string;
}

export class SocketManager {
  private io: Server;
  private onlineUsers: Map<string, string> = new Map(); // userId -> socketId

  constructor(server: HttpServer) {
    this.io = new Server(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
      },
    });

    this.initializeMiddlewares();
    this.initializeConnection();
  }

  private initializeMiddlewares() {
    this.io.use((socket: AuthenticatedSocket, next) => {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) {
        return next(new Error('Authentication token required'));
      }

      try {
        const decoded = verifyAccessToken(token as string);
        socket.userId = decoded.userId;
        socket.email = decoded.email;
        next();
      } catch (err) {
        next(new Error('Invalid token'));
      }
    });
  }

  private initializeConnection() {
    this.io.on(SOCKET_EVENTS.CONNECT, (socket: AuthenticatedSocket) => {
      const userId = socket.userId!;
      this.onlineUsers.set(userId, socket.id);
      logger.info(`User connected via Socket.IO: ${userId} (${socket.id})`);

      // Broadcast user_online
      this.io.emit(SOCKET_EVENTS.USER_ONLINE, { userId, online: true });

      // Join personal notification room
      socket.join(`user:${userId}`);

      // Setup Event Handlers
      this.setupChatEvents(socket);
      this.setupGroupEvents(socket);
      this.setupMessageEvents(socket);
      this.setupStatusEvents(socket);

      socket.on(SOCKET_EVENTS.DISCONNECT, () => {
        this.onlineUsers.delete(userId);
        logger.info(`User disconnected: ${userId}`);
        this.io.emit(SOCKET_EVENTS.USER_OFFLINE, { userId, online: false, lastSeen: new Date() });
      });
    });
  }

  private setupChatEvents(socket: AuthenticatedSocket) {
    socket.on(SOCKET_EVENTS.JOIN_CHAT, ({ chatId }: { chatId: string }) => {
      socket.join(`chat:${chatId}`);
      logger.debug(`User ${socket.userId} joined chat room: ${chatId}`);
    });

    socket.on(SOCKET_EVENTS.LEAVE_CHAT, ({ chatId }: { chatId: string }) => {
      socket.leave(`chat:${chatId}`);
      logger.debug(`User ${socket.userId} left chat room: ${chatId}`);
    });
  }

  private setupGroupEvents(socket: AuthenticatedSocket) {
    socket.on(SOCKET_EVENTS.JOIN_GROUP, ({ groupId }: { groupId: string }) => {
      socket.join(`group:${groupId}`);
    });

    socket.on(SOCKET_EVENTS.LEAVE_GROUP, ({ groupId }: { groupId: string }) => {
      socket.leave(`group:${groupId}`);
    });

    socket.on(SOCKET_EVENTS.CREATE_GROUP, (data) => {
      this.io.emit(SOCKET_EVENTS.CREATE_GROUP, data);
    });

    socket.on(SOCKET_EVENTS.UPDATE_GROUP, (data) => {
      this.io.to(`group:${data.groupId}`).emit(SOCKET_EVENTS.UPDATE_GROUP, data);
    });

    socket.on(SOCKET_EVENTS.DELETE_GROUP, (data) => {
      this.io.to(`group:${data.groupId}`).emit(SOCKET_EVENTS.DELETE_GROUP, data);
    });
  }

  private setupMessageEvents(socket: AuthenticatedSocket) {
    socket.on(SOCKET_EVENTS.SEND_MESSAGE, (message) => {
      // Broadcast to chat room
      this.io.to(`chat:${message.chatId}`).emit(SOCKET_EVENTS.RECEIVE_MESSAGE, message);
    });

    socket.on(SOCKET_EVENTS.MESSAGE_DELIVERED, (data) => {
      this.io.to(`chat:${data.chatId}`).emit(SOCKET_EVENTS.MESSAGE_DELIVERED, data);
    });

    socket.on(SOCKET_EVENTS.MESSAGE_SEEN, (data) => {
      this.io.to(`chat:${data.chatId}`).emit(SOCKET_EVENTS.MESSAGE_SEEN, data);
    });

    socket.on(SOCKET_EVENTS.MESSAGE_DELETED, (data) => {
      this.io.to(`chat:${data.chatId}`).emit(SOCKET_EVENTS.MESSAGE_DELETED, data);
    });

    socket.on(SOCKET_EVENTS.MESSAGE_EDITED, (data) => {
      this.io.to(`chat:${data.chatId}`).emit(SOCKET_EVENTS.MESSAGE_EDITED, data);
    });
  }

  private setupStatusEvents(socket: AuthenticatedSocket) {
    socket.on(SOCKET_EVENTS.TYPING, ({ chatId }: { chatId: string }) => {
      socket.to(`chat:${chatId}`).emit(SOCKET_EVENTS.TYPING, { chatId, userId: socket.userId });
    });

    socket.on(SOCKET_EVENTS.STOP_TYPING, ({ chatId }: { chatId: string }) => {
      socket.to(`chat:${chatId}`).emit(SOCKET_EVENTS.STOP_TYPING, { chatId, userId: socket.userId });
    });
  }

  public sendNotification(userId: string, payload: any) {
    this.io.to(`user:${userId}`).emit(SOCKET_EVENTS.NOTIFICATION, payload);
  }

  public getIO(): Server {
    return this.io;
  }
}
