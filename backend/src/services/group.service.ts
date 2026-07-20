import { groupRepository, GroupRepository } from '../repositories/group.repository';
import { AppError } from '../middlewares/error.middleware';
import { GroupRole } from '@prisma/client';

export class GroupService {
  private repo: GroupRepository;

  constructor(repo = groupRepository) {
    this.repo = repo;
  }

  async createGroup(creatorId: string, name: string, description?: string, memberIds: string[] = []) {
    if (!name.trim()) throw new AppError('Group name is required', 400);
    return this.repo.createGroup(name, description, creatorId, memberIds);
  }

  async addMember(adminId: string, groupId: string, targetUserId: string) {
    await this.verifyAdminAccess(adminId, groupId);
    return this.repo.addMember(groupId, targetUserId, 'MEMBER');
  }

  async removeMember(adminId: string, groupId: string, targetUserId: string) {
    await this.verifyAdminAccess(adminId, groupId);
    return this.repo.removeMember(groupId, targetUserId);
  }

  async updateRole(adminId: string, groupId: string, targetUserId: string, role: GroupRole) {
    await this.verifyAdminAccess(adminId, groupId);
    return this.repo.updateRole(groupId, targetUserId, role);
  }

  async updateGroupDetails(adminId: string, groupId: string, data: { name?: string; description?: string; image?: string }) {
    await this.verifyAdminAccess(adminId, groupId);
    return this.repo.updateGroupDetails(groupId, data);
  }

  private async verifyAdminAccess(userId: string, groupId: string) {
    const group = await this.repo.findGroupById(groupId);
    if (!group) throw new AppError('Group not found', 404);

    const member = group.members.find((m) => m.userId === userId);
    if (!member || member.role !== 'ADMIN') {
      throw new AppError('Admin permission required for this action', 403);
    }
  }
}

export const groupService = new GroupService();
