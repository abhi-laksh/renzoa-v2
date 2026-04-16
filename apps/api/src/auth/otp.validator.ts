import { otpKvRecordSchema, otpRequestSchema, otpVerifySchema } from "./otp.schema";

export function parseOtpRequest(payload: unknown) {
  return otpRequestSchema.parse(payload);
}

export function parseOtpVerify(payload: unknown) {
  return otpVerifySchema.parse(payload);
}

export function parseOtpKvRecord(payload: unknown) {
  return otpKvRecordSchema.parse(payload);
}
