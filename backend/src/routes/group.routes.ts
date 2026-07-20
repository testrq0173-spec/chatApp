import { Router } from 'express';
import { groupController } from '../controllers/group.controller';
import { authenticateJwt } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticateJwt);

router.post('/create', groupController.createGroup);
router.post('/:groupId/add-member', groupController.addMember);
router.post('/:groupId/remove-member', groupController.removeMember);
router.put('/:groupId/role', groupController.updateRole);
router.put('/:groupId/details', groupController.updateGroupDetails);

export default router;
