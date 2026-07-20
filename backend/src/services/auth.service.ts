import bcrypt from 'bcryptjs';
import { userRepository, UserRepository } from '../repositories/user.repository';
import { RegisterInput, LoginInput, ChangePasswordInput, UpdateProfileInput } from '../dtos/auth.dto';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { AppError } from '../middlewares/error.middleware';

export class AuthService {
  private userRepo: UserRepository;

  constructor(repo = userRepository) {
    this.userRepo = repo;
  }

  async register(input: RegisterInput) {
    const existingUser = await this.userRepo.findByEmail(input.email);
    if (existingUser) {
      throw new AppError('Email is already registered', 400);
    }

    const existingUsername = await this.userRepo.findByUsername(input.username);
    if (existingUsername) {
      throw new AppError('Username is already taken', 400);
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const user = await this.userRepo.create({
      name: input.name,
      username: input.username,
      email: input.email,
      passwordHash,
      mobile: input.mobile,
      bio: input.bio || 'Hey there! I am using Pulse Chat.',
    });

    const accessToken = generateAccessToken({ userId: user.id, email: user.email, username: user.username });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email, username: user.username });

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.userRepo.saveSession(user.id, refreshToken, expiresAt);

    return {
      user: this.sanitizeUser(user),
      accessToken,
      refreshToken,
    };
  }

  async login(input: LoginInput, ipAddress?: string, userAgent?: string) {
    const user = await this.userRepo.findByEmailOrUsername(input.emailOrUsername);
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid credentials', 401);
    }

    const accessToken = generateAccessToken({ userId: user.id, email: user.email, username: user.username });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email, username: user.username });

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.userRepo.saveSession(user.id, refreshToken, expiresAt, input.deviceToken, ipAddress, userAgent);

    await this.userRepo.updateOnlineStatus(user.id, true);

    return {
      user: this.sanitizeUser(user),
      accessToken,
      refreshToken,
    };
  }

  async refreshTokens(refreshTokenStr: string) {
    const session = await this.userRepo.findSession(refreshTokenStr);
    if (!session || session.expiresAt < new Date()) {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    const decoded = verifyRefreshToken(refreshTokenStr);
    const accessToken = generateAccessToken({ userId: decoded.userId, email: decoded.email, username: decoded.username });
    const newRefreshToken = generateRefreshToken({ userId: decoded.userId, email: decoded.email, username: decoded.username });

    await this.userRepo.deleteSession(refreshTokenStr);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.userRepo.saveSession(decoded.userId, newRefreshToken, expiresAt);

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(refreshTokenStr: string, userId: string) {
    await this.userRepo.deleteSession(refreshTokenStr);
    await this.userRepo.updateOnlineStatus(userId, false);
  }

  async changePassword(userId: string, input: ChangePasswordInput) {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new AppError('User not found', 44);
    }

    const isMatch = await bcrypt.compare(input.currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Current password is incorrect', 400);
    }

    const newHash = await bcrypt.hash(input.newPassword, 10);
    await this.userRepo.update(userId, { passwordHash: newHash });
  }

  async updateProfile(userId: string, input: UpdateProfileInput) {
    const user = await this.userRepo.update(userId, input);
    return this.sanitizeUser(user);
  }

  async getProfile(userId: string) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new AppError('User not found', 404);
    return this.sanitizeUser(user);
  }

  private sanitizeUser(user: any) {
    const { passwordHash, ...sanitized } = user;
    return sanitized;
  }
}

export const authService = new AuthService();
