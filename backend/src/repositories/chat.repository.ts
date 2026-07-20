import { prisma } from '../config/prisma';
import { Chat, Message, MessageStatus, MessageType } from '@prisma/client';

export class ChatRepository {
  async findDirectChat(userId1: string, userId2: string) {
    return prisma.chat.findFirst({
      where: {
        type: 'DIRECT',
        AND: [
          { participants: { some: { userId: userId1 } } },
          { participants: { some: { userId: userId2 } } },
        ],
      },
      include: {
        participants: { include: { user: true } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
  }

  async createDirectChat(userId1: string, userId2: string) {
    return prisma.chat.create({
      data: {
        type: 'DIRECT',
        participants: {
          create: [
            { userId: userId1 },
            { userId: userId2 },
          ],
        },
      },
      include: {
        participants: { include: { user: true } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
  }

  async getUserChats(userId: string) {
    return prisma.chat.findMany({
      where: {
        participants: { some: { userId } },
      },
      include: {
        group: true,
        participants: { include: { user: true } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async createMessage(data: {
    chatId: string;
    senderId: string;
    text?: string;
    type?: MessageType;
    mediaUrl?: string;
    replyToId?: string;
  }): Promise<Message> {
    const message = await prisma.message.create({
      data: {
        chatId: data.chatId,
        senderId: data.senderId,
        text: data.text,
        type: data.type || 'TEXT',
        mediaUrl: data.mediaUrl,
        replyToId: data.replyToId,
        status: 'SENT',
      },
      include: {
        sender: true,
        replyTo: true,
      },
    });

    await prisma.chat.update({
      where: { id: data.chatId },
      data: { updatedAt: new Date() },
    });

    return message;
  }

  async getChatMessages(chatId: string, limit: number = 50, cursor?: string) {
    return prisma.message.findMany({
      where: { chatId, isDeleted: false },
      take: limit,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
      orderBy: { createdAt: 'desc' },
      include: {
        sender: true,
        replyTo: true,
        attachments: true,
      },
    });
  }

  async updateMessageStatus(messageId: string, status: MessageStatus) {
    return prisma.message.update({
      where: { id: messageId },
      data: { status },
    });
  }
}

export const chatRepository = new ChatRepository();
