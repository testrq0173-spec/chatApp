import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { validateRequest } from '../middlewares/validation.middleware';
import { authenticateJwt } from '../middlewares/auth.middleware';
import {
  RegisterSchema,
  LoginSchema,
  RefreshTokenSchema,
  ChangePasswordSchema,
  UpdateProfileSchema,
} from '../dtos/auth.dto';

const router = Router();

router.post('/register', validateRequest(RegisterSchema), authController.register);
router.post('/login', validateRequest(LoginSchema), authController.login);
router.post('/refresh-token', validateRequest(RefreshTokenSchema), authController.refreshToken);
router.post('/logout', authenticateJwt, validateRequest(RefreshTokenSchema), authController.logout);
router.post('/change-password', authenticateJwt, validateRequest(ChangePasswordSchema), authController.changePassword);
router.get('/profile', authenticateJwt, authController.getProfile);
router.put('/profile', authenticateJwt, validateRequest(UpdateProfileSchema), authController.updateProfile);

export default router;
