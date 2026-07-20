import { prisma } from '../config/prisma';
import { User, Prisma } from '@prisma/client';

export class UserRepository {
  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  }

  async findByUsername(username: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { username } });
  }

  async findByEmailOrUsername(emailOrUsername: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: {
        OR: [
          { email: emailOrUsername },
          { username: emailOrUsername },
        ],
      },
    });
  }

  async create(data: Prisma.UserCreateInput): Promise<User> {
    return prisma.user.create({ data });
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return prisma.user.update({
      where: { id },
      data,
    });
  }

  async updateOnlineStatus(id: string, isOnline: boolean): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: {
        isOnline,
        lastSeen: new Date(),
      },
    });
  }

  async saveSession(userId: string, refreshToken: string, expiresAt: Date, deviceToken?: string, ipAddress?: string, userAgent?: string) {
    return prisma.session.create({
      data: {
        userId,
        refreshToken,
        expiresAt,
        deviceToken,
        ipAddress,
        userAgent,
      },
    });
  }

  async deleteSession(refreshToken: string) {
    return prisma.session.deleteMany({
      where: { refreshToken },
    });
  }

  async findSession(refreshToken: string) {
    return prisma.session.findUnique({
      where: { refreshToken },
      include: { user: true },
    });
  }
}

export const userRepository = new UserRepository();
