import { Router } from 'express';
import { chatController } from '../controllers/chat.controller';
import { authenticateJwt } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticateJwt);

router.post('/direct', chatController.getOrCreateDirectChat);
router.get('/', chatController.getUserChats);
router.post('/message', chatController.sendMessage);
router.get('/:chatId/messages', chatController.getMessages);

export default router;
