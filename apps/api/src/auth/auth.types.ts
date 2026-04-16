import type { createBetterAuth } from "../lib/better-auth";
import type { createDb } from "../db/index";
import type { AuthSessionEnvelopeDto, AuthUserDto } from "./auth.dto";
import type { OtpService } from "./otp.types";

export interface AuthRepository {
  findUserById(userId: string): Promise<AuthUserDto | null>;
}

export interface AuthService {
  getCurrentSession(headers: Headers): Promise<AuthSessionEnvelopeDto | null>;
  requireCurrentSession(headers: Headers): Promise<AuthSessionEnvelopeDto>;
}

export interface AuthRouteDependencies {
  auth: ReturnType<typeof createBetterAuth>;
  db: ReturnType<typeof createDb>;
  repository: AuthRepository;
  service: AuthService;
  otpService: OtpService;
}
