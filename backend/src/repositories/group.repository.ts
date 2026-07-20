import { prisma } from '../config/prisma';
import { Group, GroupMember, GroupRole } from '@prisma/client';

export class GroupRepository {
  async createGroup(name: string, description: string | undefined, creatorId: string, memberIds: string[]): Promise<Group> {
    const allMembers = Array.from(new Set([creatorId, ...memberIds]));

    const chat = await prisma.chat.create({
      data: {
        type: 'GROUP',
        participants: {
          create: allMembers.map((userId) => ({ userId })),
        },
        group: {
          create: {
            name,
            description,
            members: {
              create: allMembers.map((userId) => ({
                userId,
                role: userId === creatorId ? 'ADMIN' : 'MEMBER',
              })),
            },
          },
        },
      },
      include: {
        group: {
          include: {
            members: { include: { user: true } },
          },
        },
      },
    });

    return chat.group!;
  }

  async findGroupById(groupId: string) {
    return prisma.group.findUnique({
      where: { id: groupId },
      include: {
        members: { include: { user: true } },
        chat: true,
      },
    });
  }

  async addMember(groupId: string, userId: string, role: GroupRole = 'MEMBER') {
    return prisma.groupMember.create({
      data: { groupId, userId, role },
    });
  }

  async removeMember(groupId: string, userId: string) {
    return prisma.groupMember.deleteMany({
      where: { groupId, userId },
    });
  }

  async updateRole(groupId: string, userId: string, role: GroupRole) {
    return prisma.groupMember.updateMany({
      where: { groupId, userId },
      data: { role },
    });
  }

  async updateGroupDetails(groupId: string, data: { name?: string; description?: string; image?: string }) {
    return prisma.group.update({
      where: { id: groupId },
      data,
    });
  }
}

export const groupRepository = new GroupRepository();
