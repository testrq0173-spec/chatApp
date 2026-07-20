import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { groupService } from '../services/group.service';

export class GroupController {
  async createGroup(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const creatorId = req.user!.userId;
      const { name, description, memberIds } = req.body;
      const group = await groupService.createGroup(creatorId, name, description, memberIds);
      res.status(201).json({ success: true, message: 'Group created successfully', data: group });
    } catch (error) {
      next(error);
    }
  }

  async addMember(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const adminId = req.user!.userId;
      const groupId = Array.isArray(req.params.groupId) ? req.params.groupId[0] : req.params.groupId;
      const { userId } = req.body;
      await groupService.addMember(adminId, groupId, userId);
      res.status(200).json({ success: true, message: 'Member added to group' });
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const adminId = req.user!.userId;
      const groupId = Array.isArray(req.params.groupId) ? req.params.groupId[0] : req.params.groupId;
      const { userId } = req.body;
      await groupService.removeMember(adminId, groupId, userId);
      res.status(200).json({ success: true, message: 'Member removed from group' });
    } catch (error) {
      next(error);
    }
  }

  async updateRole(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const adminId = req.user!.userId;
      const groupId = Array.isArray(req.params.groupId) ? req.params.groupId[0] : req.params.groupId;
      const { userId, role } = req.body;
      await groupService.updateRole(adminId, groupId, userId, role);
      res.status(200).json({ success: true, message: 'Member role updated' });
    } catch (error) {
      next(error);
    }
  }

  async updateGroupDetails(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const adminId = req.user!.userId;
      const groupId = Array.isArray(req.params.groupId) ? req.params.groupId[0] : req.params.groupId;
      const group = await groupService.updateGroupDetails(adminId, groupId, req.body);
      res.status(200).json({ success: true, message: 'Group updated', data: group });
    } catch (error) {
      next(error);
    }
  }
}

export const groupController = new GroupController();
