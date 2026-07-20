import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { chatService } from '../services/chat.service';

export class ChatController {
  async getOrCreateDirectChat(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const currentUserId = req.user!.userId;
      const { targetUserId } = req.body;
      const chat = await chatService.getOrCreateDirectChat(currentUserId, targetUserId);
      res.status(200).json({ success: true, data: chat });
    } catch (error) {
      next(error);
    }
  }

  async getUserChats(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const chats = await chatService.getUserChats(userId);
      res.status(200).json({ success: true, data: chats });
    } catch (error) {
      next(error);
    }
  }

  async sendMessage(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const message = await chatService.sendMessage(userId, req.body);
      res.status(201).json({ success: true, data: message });
    } catch (error) {
      next(error);
    }
  }

  async getMessages(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const chatId = Array.isArray(req.params.chatId) ? req.params.chatId[0] : req.params.chatId;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
      const cursor = typeof req.query.cursor === 'string' ? req.query.cursor : undefined;
      const messages = await chatService.getMessages(chatId, limit, cursor);
      res.status(200).json({ success: true, data: messages });
    } catch (error) {
      next(error);
    }
  }
}

export const chatController = new ChatController();
