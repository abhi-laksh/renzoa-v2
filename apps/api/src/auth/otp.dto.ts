import type { z } from "zod";
import type {
  otpKvRecordSchema,
  otpRequestSchema,
  otpVerifySchema,
} from "./otp.schema";

export type OtpRequestDto = z.infer<typeof otpRequestSchema>;
export type OtpVerifyDto = z.infer<typeof otpVerifySchema>;
export type OtpKvRecord = z.infer<typeof otpKvRecordSchema>;
