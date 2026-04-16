import type { AuthSessionDto, AuthSessionEnvelopeDto, AuthUserDto } from "./auth.dto";
import type { OtpKvRecord } from "./otp.dto";

export interface OtpConfig {
  length: number;
  ttlSeconds: number;
  resendCooldownSeconds: number;
  maxAttempts: number;
  sessionTtlSeconds: number;
}

export interface OtpSender {
  send(email: string, code: string): Promise<void>;
}

export interface CreateSessionInput {
  userId: string;
  ipAddress: string | null;
  userAgent: string | null;
  expiresAt: Date;
}

export interface OtpRepository {
  readKvRecord(email: string): Promise<OtpKvRecord | null>;
  writeKvRecord(email: string, record: OtpKvRecord, ttlSeconds: number): Promise<void>;
  deleteKvRecord(email: string): Promise<void>;
  upsertUserByEmail(email: string): Promise<AuthUserDto>;
  createSession(input: CreateSessionInput): Promise<AuthSessionDto & { token: string }>;
}

export interface VerifyOtpInput {
  email: string;
  code: string;
  ipAddress: string | null;
  userAgent: string | null;
}

export interface VerifyOtpResult {
  envelope: AuthSessionEnvelopeDto;
  cookie: string;
}

export interface OtpService {
  requestOtp(input: { email: string }): Promise<void>;
  verifyOtp(input: VerifyOtpInput): Promise<VerifyOtpResult>;
}
