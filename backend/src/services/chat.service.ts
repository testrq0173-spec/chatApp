import { chatRepository, ChatRepository } from '../repositories/chat.repository';
import { AppError } from '../middlewares/error.middleware';
import { MessageType } from '@prisma/client';

export class ChatService {
  private repo: ChatRepository;

  constructor(repo = chatRepository) {
    this.repo = repo;
  }

  async getOrCreateDirectChat(currentUserId: string, targetUserId: string) {
    if (currentUserId === targetUserId) {
      throw new AppError('Cannot start a chat with yourself', 400);
    }

    let chat = await this.repo.findDirectChat(currentUserId, targetUserId);
    if (!chat) {
      chat = await this.repo.createDirectChat(currentUserId, targetUserId);
    }
    return chat;
  }

  async getUserChats(userId: string) {
    return this.repo.getUserChats(userId);
  }

  async sendMessage(userId: string, data: { chatId: string; text?: string; type?: MessageType; mediaUrl?: string; replyToId?: string }) {
    if (!data.text && !data.mediaUrl) {
      throw new AppError('Message content or media is required', 400);
    }
    return this.repo.createMessage({
      chatId: data.chatId,
      senderId: userId,
      text: data.text,
      type: data.type,
      mediaUrl: data.mediaUrl,
      replyToId: data.replyToId,
    });
  }

  async getMessages(chatId: string, limit?: number, cursor?: string) {
    return this.repo.getChatMessages(chatId, limit, cursor);
  }

  async updateStatus(messageId: string, status: 'DELIVERED' | 'SEEN') {
    return this.repo.updateMessageStatus(messageId, status);
  }
}

export const chatService = new ChatService();
